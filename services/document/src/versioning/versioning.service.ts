import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VersioningService {
    private readonly logger = new Logger(VersioningService.name);

    constructor(private prisma: PrismaService) { }

    async createVersion(documentId: string, userId: string): Promise<void> {
        this.logger.log(`Creating new version for document: ${documentId}`);

        const document = await this.prisma.document.findUnique({
            where: { id: documentId },
        });

        if (!document) return;

        const count = await this.prisma.documentVersion.count({
            where: { documentId },
        });

        await this.prisma.documentVersion.create({
            data: {
                documentId,
                version: count + 1,
                content: document.content,
                fileUrl: document.fileUrl,
                createdById: userId,
            },
        });
    }
}
