import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@Injectable()
export class CommentsService {
    private readonly logger = new Logger(CommentsService.name);

    constructor(private prisma: PrismaService) { }

    async create(createCommentDto: CreateCommentDto, userId: string) {
        const comment = await this.prisma.comment.create({
            data: {
                ...createCommentDto,
                authorId: userId,
            },
            include: {
                author: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        avatarUrl: true,
                    },
                },
            },
        });
        return comment;
    }

    async findAll(caseId?: string, documentId?: string) {
        return this.prisma.comment.findMany({
            where: {
                caseId,
                documentId,
                deletedAt: null,
            },
            include: {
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
        });
    }

    async remove(id: string) {
        return this.prisma.comment.update({
            where: { id },
            data: { deletedAt: new Date() },
        });
    }
}
