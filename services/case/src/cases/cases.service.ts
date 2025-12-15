import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCaseDto, UpdateCaseDto, QueryCasesDto, AssignCaseDto } from './dto';
import { Prisma, CaseStatus, ActivityType } from '@prisma/client';
import { ActivitiesService } from '../activities/activities.service';

@Injectable()
export class CasesService {
  private readonly logger = new Logger(CasesService.name);

  constructor(
    private prisma: PrismaService,
    private activitiesService: ActivitiesService,
  ) { }

  async create(createCaseDto: CreateCaseDto, userId: string) {
    // Verificar que el cliente existe
    const client = await this.prisma.client.findUnique({
      where: { id: createCaseDto.clientId, deletedAt: null },
    });

    if (!client) {
      throw new NotFoundException('Client not found');
    }

    // Verificar que el abogado asignado existe
    const assignedTo = await this.prisma.user.findUnique({
      where: { id: createCaseDto.assignedToId, deletedAt: null },
    });

    if (!assignedTo) {
      throw new NotFoundException('Assigned user not found');
    }

    // Generar número de caso único
    const caseNumber = await this.generateCaseNumber();

    // Crear caso
    const caseData = await this.prisma.case.create({
      data: {
        caseNumber,
        title: createCaseDto.title,
        description: createCaseDto.description,
        type: createCaseDto.type,
        status: CaseStatus.OPEN,
        priority: createCaseDto.priority || 'MEDIUM',
        clientId: createCaseDto.clientId,
        counterparty: createCaseDto.counterparty,
        jurisdiction: createCaseDto.jurisdiction || 'DO',
        court: createCaseDto.court,
        judge: createCaseDto.judge,
        filingDate: createCaseDto.filingDate ? new Date(createCaseDto.filingDate) : null,
        hearingDate: createCaseDto.hearingDate ? new Date(createCaseDto.hearingDate) : null,
        deadlineDate: createCaseDto.deadlineDate ? new Date(createCaseDto.deadlineDate) : null,
        amount: createCaseDto.amount,
        currency: createCaseDto.currency || 'DOP',
        assignedToId: createCaseDto.assignedToId,
        tags: createCaseDto.tags || [],
      },
      include: {
        client: true,
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
    });

    // Registrar actividad
    await this.activitiesService.create({
      type: ActivityType.CASE_CREATED,
      description: `Caso "${caseData.title}" creado`,
      caseId: caseData.id,
      userId,
    });

    this.logger.log(`Case created: ${caseData.caseNumber} (${caseData.id})`);

    return caseData;
  }

  async findAll(query: QueryCasesDto) {
    const { page = 1, limit = 20, search, type, status, priority, clientId, assignedToId, sortBy = 'createdAt', sortOrder = 'desc' } = query;

    // Construir filtros
    const where: Prisma.CaseWhereInput = {
      deletedAt: null,
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { caseNumber: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(type && { type }),
      ...(status && { status }),
      ...(priority && { priority }),
      ...(clientId && { clientId }),
      ...(assignedToId && { assignedToId }),
    };

    // Ejecutar queries en paralelo
    const [cases, total] = await Promise.all([
      this.prisma.case.findMany({
        where,
        include: {
          client: {
            select: {
              id: true,
              type: true,
              firstName: true,
              lastName: true,
              companyName: true,
              email: true,
            },
          },
          assignedTo: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              avatarUrl: true,
            },
          },
          _count: {
            select: {
              documents: true,
              activities: true,
              comments: true,
            },
          },
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.case.count({ where }),
    ]);

    return {
      data: cases,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const caseData = await this.prisma.case.findUnique({
      where: { id, deletedAt: null },
      include: {
        client: true,
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatarUrl: true,
            role: true,
          },
        },
        documents: {
          where: { deletedAt: null },
          select: {
            id: true,
            title: true,
            type: true,
            status: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        activities: {
          select: {
            id: true,
            type: true,
            description: true,
            createdAt: true,
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatarUrl: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        comments: {
          where: { deletedAt: null },
          select: {
            id: true,
            content: true,
            createdAt: true,
            author: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatarUrl: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: {
          select: {
            documents: true,
            activities: true,
            comments: true,
          },
        },
      },
    });

    if (!caseData) {
      throw new NotFoundException(`Case with ID ${id} not found`);
    }

    return caseData;
  }

  async update(id: string, updateCaseDto: UpdateCaseDto, userId: string) {
    // Verificar que el caso existe
    await this.findOne(id);

    // Si se cambia el estado a cerrado, establecer fecha de cierre
    if (updateCaseDto.status && ['CLOSED_WON', 'CLOSED_LOST', 'ARCHIVED'].includes(updateCaseDto.status)) {
      updateCaseDto.closedDate = new Date().toISOString();
    }

    // Actualizar caso
    const caseData = await this.prisma.case.update({
      where: { id },
      data: {
        ...updateCaseDto,
        filingDate: updateCaseDto.filingDate ? new Date(updateCaseDto.filingDate) : undefined,
        hearingDate: updateCaseDto.hearingDate ? new Date(updateCaseDto.hearingDate) : undefined,
        deadlineDate: updateCaseDto.deadlineDate ? new Date(updateCaseDto.deadlineDate) : undefined,
        closedDate: updateCaseDto.closedDate ? new Date(updateCaseDto.closedDate) : undefined,
      },
      include: {
        client: true,
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
    });

    // Registrar actividad
    await this.activitiesService.create({
      type: ActivityType.CASE_UPDATED,
      description: `Caso "${caseData.title}" actualizado`,
      caseId: caseData.id,
      userId,
      metadata: updateCaseDto,
    });

    this.logger.log(`Case updated: ${caseData.caseNumber} (${caseData.id})`);

    return caseData;
  }

  async assignCase(id: string, assignCaseDto: AssignCaseDto, userId: string) {
    // Verificar que el caso existe
    const caseData = await this.findOne(id);

    // Verificar que el nuevo abogado existe
    const newAssignee = await this.prisma.user.findUnique({
      where: { id: assignCaseDto.assignedToId, deletedAt: null },
    });

    if (!newAssignee) {
      throw new NotFoundException('Assigned user not found');
    }

    // Actualizar asignación
    const updatedCase = await this.prisma.case.update({
      where: { id },
      data: { assignedToId: assignCaseDto.assignedToId },
      include: {
        client: true,
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
    });

    // Registrar actividad
    await this.activitiesService.create({
      type: ActivityType.USER_ASSIGNED,
      description: `Caso asignado a ${newAssignee.firstName} ${newAssignee.lastName}`,
      caseId: updatedCase.id,
      userId,
    });

    this.logger.log(`Case ${updatedCase.caseNumber} assigned to ${newAssignee.email}`);

    return updatedCase;
  }

  async updateStatus(id: string, status: CaseStatus, userId: string) {
    const caseData = await this.prisma.case.update({
      where: { id, deletedAt: null },
      data: {
        status,
        ...((['CLOSED_WON', 'CLOSED_LOST', 'ARCHIVED'].includes(status)) && {
          closedDate: new Date(),
        }),
      },
      include: {
        client: true,
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
    });

    // Registrar actividad
    await this.activitiesService.create({
      type: status.startsWith('CLOSED') ? ActivityType.CASE_CLOSED : ActivityType.CASE_UPDATED,
      description: `Estado del caso cambiado a ${status}`,
      caseId: caseData.id,
      userId,
    });

    this.logger.log(`Case ${caseData.caseNumber} status updated to ${status}`);

    return caseData;
  }

  async remove(id: string, userId: string) {
    // Soft delete
    await this.prisma.case.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    // Registrar actividad
    await this.activitiesService.create({
      type: ActivityType.CASE_UPDATED,
      description: 'Caso eliminado',
      caseId: id,
      userId,
    });

    this.logger.log(`Case soft deleted: ${id}`);

    return { message: 'Case deleted successfully' };
  }

  async getStats(userId?: string) {
    const where: Prisma.CaseWhereInput = {
      deletedAt: null,
      ...(userId && { assignedToId: userId }),
    };

    const [total, open, inProgress, closed, byType, byPriority] = await Promise.all([
      this.prisma.case.count({ where }),
      this.prisma.case.count({ where: { ...where, status: CaseStatus.OPEN } }),
      this.prisma.case.count({ where: { ...where, status: CaseStatus.IN_PROGRESS } }),
      this.prisma.case.count({
        where: {
          ...where,
          status: { in: [CaseStatus.CLOSED_WON, CaseStatus.CLOSED_LOST] },
        },
      }),
      this.prisma.case.groupBy({
        by: ['type'],
        where,
        _count: true,
      }),
      this.prisma.case.groupBy({
        by: ['priority'],
        where,
        _count: true,
      }),
    ]);

    return {
      total,
      open,
      inProgress,
      closed,
      byType: byType.reduce((acc, item) => {
        acc[item.type] = item._count;
        return acc;
      }, {} as Record<string, number>),
      byPriority: byPriority.reduce((acc, item) => {
        acc[item.priority] = item._count;
        return acc;
      }, {} as Record<string, number>),
    };
  }

  async getUpcomingDeadlines(days: number = 7) {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    const cases = await this.prisma.case.findMany({
      where: {
        deletedAt: null,
        status: { notIn: [CaseStatus.CLOSED_WON, CaseStatus.CLOSED_LOST, CaseStatus.ARCHIVED] },
        deadlineDate: {
          gte: now,
          lte: futureDate,
        },
      },
      include: {
        client: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            companyName: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: { deadlineDate: 'asc' },
    });

    return cases;
  }

  private async generateCaseNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.prisma.case.count({
      where: {
        caseNumber: {
          startsWith: `CASE-${year}-`,
        },
      },
    });

    const sequence = (count + 1).toString().padStart(5, '0');
    return `CASE-${year}-${sequence}`;
  }
}
