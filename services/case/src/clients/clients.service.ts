import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateClientDto, UpdateClientDto, QueryClientsDto } from './dto';
import { Prisma, ClientType } from '@prisma/client';

@Injectable()
export class ClientsService {
  private readonly logger = new Logger(ClientsService.name);

  constructor(private prisma: PrismaService) { }

  async create(createClientDto: CreateClientDto) {
    // Verificar duplicados
    if (createClientDto.cedula) {
      const existing = await this.prisma.client.findUnique({
        where: { cedula: createClientDto.cedula },
      });
      if (existing) {
        throw new ConflictException('Cédula already registered');
      }
    }

    if (createClientDto.rnc) {
      const existing = await this.prisma.client.findUnique({
        where: { rnc: createClientDto.rnc },
      });
      if (existing) {
        throw new ConflictException('RNC already registered');
      }
    }

    const client = await this.prisma.client.create({
      data: createClientDto,
    });

    this.logger.log(`Client created: ${client.id}`);

    return client;
  }

  async findAll(query: QueryClientsDto) {
    const { page = 1, limit = 20, search, type, sortBy = 'createdAt', sortOrder = 'desc' } = query;

    const where: Prisma.ClientWhereInput = {
      deletedAt: null,
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { companyName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { cedula: { contains: search } },
          { rnc: { contains: search } },
        ],
      }),
      ...(type && { type }),
    };

    const [clients, total] = await Promise.all([
      this.prisma.client.findMany({
        where,
        include: {
          _count: {
            select: {
              cases: true,
              documents: true,
            },
          },
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.client.count({ where }),
    ]);

    return {
      data: clients,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const client = await this.prisma.client.findUnique({
      where: { id, deletedAt: null },
      include: {
        cases: {
          where: { deletedAt: null },
          select: {
            id: true,
            caseNumber: true,
            title: true,
            type: true,
            status: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: {
          select: {
            cases: true,
            documents: true,
          },
        },
      },
    });

    if (!client) {
      throw new NotFoundException(`Client with ID ${id} not found`);
    }

    return client;
  }

  async update(id: string, updateClientDto: UpdateClientDto) {
    await this.findOne(id);

    const client = await this.prisma.client.update({
      where: { id },
      data: updateClientDto,
    });

    this.logger.log(`Client updated: ${client.id}`);

    return client;
  }

  async remove(id: string) {
    await this.prisma.client.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    this.logger.log(`Client soft deleted: ${id}`);

    return { message: 'Client deleted successfully' };
  }
}
