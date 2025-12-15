import {
    Injectable,
    NotFoundException,
    ConflictException,
    BadRequestException,
    Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto, UpdateUserDto, UpdatePasswordDto, AssignRoleDto, QueryUsersDto } from './dto';
import * as bcrypt from 'bcrypt';
import { UserRole, UserStatus, Prisma } from '@prisma/client';

@Injectable()
export class UsersService {
    private readonly logger = new Logger(UsersService.name);

    constructor(private prisma: PrismaService) { }

    async create(createUserDto: CreateUserDto) {
        // Verificar si el email ya existe
        const existingUser = await this.prisma.user.findUnique({
            where: { email: createUserDto.email },
        });

        if (existingUser) {
            throw new ConflictException('Email already registered');
        }

        // Hash de la contraseña
        const hashedPassword = await bcrypt.hash(createUserDto.password, 12);

        // Crear usuario
        const user = await this.prisma.user.create({
            data: {
                email: createUserDto.email,
                password: hashedPassword,
                firstName: createUserDto.firstName,
                lastName: createUserDto.lastName,
                phone: createUserDto.phone,
                avatarUrl: createUserDto.avatarUrl,
                role: createUserDto.role || UserRole.USER,
                language: createUserDto.language || 'es',
                timezone: createUserDto.timezone || 'America/Santo_Domingo',
                status: UserStatus.ACTIVE,
            },
            select: this.getUserSelectFields(),
        });

        this.logger.log(`User created: ${user.email} (${user.id})`);

        return user;
    }

    async findAll(query: QueryUsersDto) {
        const { page = 1, limit = 20, search, role, status, sortBy = 'createdAt', sortOrder = 'desc' } = query;

        // Construir filtros
        const where: Prisma.UserWhereInput = {
            deletedAt: null,
            ...(search && {
                OR: [
                    { firstName: { contains: search, mode: 'insensitive' } },
                    { lastName: { contains: search, mode: 'insensitive' } },
                    { email: { contains: search, mode: 'insensitive' } },
                ],
            }),
            ...(role && { role }),
            ...(status && { status }),
        };

        // Ejecutar queries en paralelo
        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                select: this.getUserSelectFields(),
                orderBy: { [sortBy]: sortOrder },
                skip: (page - 1) * limit,
                take: limit,
            }),
            this.prisma.user.count({ where }),
        ]);

        return {
            data: users,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findOne(id: string) {
        const user = await this.prisma.user.findUnique({
            where: { id, deletedAt: null },
            select: {
                ...this.getUserSelectFields(),
                createdAt: true,
                updatedAt: true,
                lastLoginAt: true,
                lastLoginIp: true,
                biometricsEnabled: true,
                _count: {
                    select: {
                        cases: true,
                        documents: true,
                        comments: true,
                    },
                },
            },
        });

        if (!user) {
            throw new NotFoundException(`User with ID ${id} not found`);
        }

        return user;
    }

    async findByEmail(email: string) {
        const user = await this.prisma.user.findUnique({
            where: { email, deletedAt: null },
            select: this.getUserSelectFields(),
        });

        if (!user) {
            throw new NotFoundException(`User with email ${email} not found`);
        }

        return user;
    }

    async update(id: string, updateUserDto: UpdateUserDto) {
        // Verificar que el usuario existe
        await this.findOne(id);

        const user = await this.prisma.user.update({
            where: { id },
            data: updateUserDto,
            select: this.getUserSelectFields(),
        });

        this.logger.log(`User updated: ${user.email} (${user.id})`);

        return user;
    }

    async updatePassword(id: string, updatePasswordDto: UpdatePasswordDto) {
        // Buscar usuario con password
        const user = await this.prisma.user.findUnique({
            where: { id, deletedAt: null },
            select: { id: true, email: true, password: true },
        });

        if (!user) {
            throw new NotFoundException(`User with ID ${id} not found`);
        }

        // Verificar contraseña actual
        const passwordValid = await bcrypt.compare(
            updatePasswordDto.currentPassword,
            user.password,
        );

        if (!passwordValid) {
            throw new BadRequestException('Current password is incorrect');
        }

        // Hash de la nueva contraseña
        const hashedPassword = await bcrypt.hash(updatePasswordDto.newPassword, 12);

        // Actualizar contraseña
        await this.prisma.user.update({
            where: { id },
            data: { password: hashedPassword },
        });

        this.logger.log(`Password updated for user: ${user.email} (${user.id})`);

        return { message: 'Password updated successfully' };
    }

    async assignRole(id: string, assignRoleDto: AssignRoleDto) {
        const user = await this.prisma.user.update({
            where: { id, deletedAt: null },
            data: { role: assignRoleDto.role },
            select: this.getUserSelectFields(),
        });

        this.logger.log(`Role assigned to user: ${user.email} - ${assignRoleDto.role}`);

        return user;
    }

    async updateStatus(id: string, status: UserStatus) {
        const user = await this.prisma.user.update({
            where: { id, deletedAt: null },
            data: { status },
            select: this.getUserSelectFields(),
        });

        this.logger.log(`Status updated for user: ${user.email} - ${status}`);

        return user;
    }

    async remove(id: string) {
        // Soft delete
        await this.prisma.user.update({
            where: { id },
            data: { deletedAt: new Date() },
        });

        this.logger.log(`User soft deleted: ${id}`);

        return { message: 'User deleted successfully' };
    }

    async restore(id: string) {
        const user = await this.prisma.user.update({
            where: { id },
            data: { deletedAt: null },
            select: this.getUserSelectFields(),
        });

        this.logger.log(`User restored: ${user.email} (${user.id})`);

        return user;
    }

    async getStats() {
        const [total, active, suspended, byRole] = await Promise.all([
            this.prisma.user.count({ where: { deletedAt: null } }),
            this.prisma.user.count({
                where: { deletedAt: null, status: UserStatus.ACTIVE },
            }),
            this.prisma.user.count({
                where: { deletedAt: null, status: UserStatus.SUSPENDED },
            }),
            this.prisma.user.groupBy({
                by: ['role'],
                where: { deletedAt: null },
                _count: true,
            }),
        ]);

        return {
            total,
            active,
            suspended,
            byRole: byRole.reduce((acc, item) => {
                acc[item.role] = item._count;
                return acc;
            }, {} as Record<string, number>),
        };
    }

    private getUserSelectFields(): Prisma.UserSelect {
        return {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            phone: true,
            role: true,
            status: true,
            language: true,
            timezone: true,
            theme: true,
        };
    }
}
