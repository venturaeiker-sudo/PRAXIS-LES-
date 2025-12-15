import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateActivityDto } from './dto/create-activity.dto';
import { QueryActivitiesDto } from './dto/query-activities.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ActivitiesService {
    private readonly logger = new Logger(ActivitiesService.name);

    constructor(private prisma: PrismaService) { }

    async create(createActivityDto: CreateActivityDto) {
        const activity = await this.prisma.activity.create({
            data: createActivityDto,
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        avatarUrl: true,
                    },
                },
                case: {
                    select: {
                        id: true,
                        caseNumber: true,
                        title: true,
                    },
                },
            },
        });

        return activity;
    }

    async findAll(query: QueryActivitiesDto) {
        const { page = 1, limit = 10, caseId, userId, type, sortOrder = 'desc' } = query;

        const where: Prisma.ActivityWhereInput = {
            ...(caseId && { caseId }),
            ...(userId && { userId }),
            ...(type && { type }),
        };

        const [activities, total] = await Promise.all([
            this.prisma.activity.findMany({
                where,
                include: {
                    user: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            avatarUrl: true,
                        },
                    },
                    case: {
                        select: {
                            id: true,
                            caseNumber: true,
                            title: true,
                        },
                    },
                },
                orderBy: { createdAt: sortOrder },
                skip: (page - 1) * limit,
                take: limit,
            }),
            this.prisma.activity.count({ where }),
        ]);

        return {
            data: activities,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
}
