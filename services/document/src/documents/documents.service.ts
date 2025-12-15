import {
    Injectable,
    NotFoundException,
    BadRequestException,
    Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AIService } from '../ai/ai.service';
import { StorageService } from '../storage/storage.service';
import { GenerationService } from '../generation/generation.service';
import { ExtractionService } from '../extraction/extraction.service';
import { VersioningService } from '../versioning/versioning.service';
import {
    CreateDocumentDto,
    UpdateDocumentDto,
    GenerateDocumentDto,
    QueryDocumentsDto,
} from './dto';
import { Prisma, DocumentStatus, ActivityType } from '@prisma/client';

@Injectable()
export class DocumentsService {
    private readonly logger = new Logger(DocumentsService.name);

    constructor(
        private prisma: PrismaService,
        private aiService: AIService,
        private storageService: StorageService,
        private generationService: GenerationService,
        private extractionService: ExtractionService,
        private versioningService: VersioningService,
    ) { }

    async generateWithAI(generateDto: GenerateDocumentDto, userId: string) {
        this.logger.log(`Generating document with AI: ${generateDto.type}`);

        // Obtener contexto del caso si se proporciona
        let caseContext = generateDto.context || {};

        if (generateDto.caseId) {
            const caseData = await this.prisma.case.findUnique({
                where: { id: generateDto.caseId },
                include: {
                    client: true,
                    documents: {
                        where: { deletedAt: null },
                        select: {
                            id: true,
                            title: true,
                            type: true,
                            content: true,
                        },
                    },
                },
            });

            if (!caseData) {
                throw new NotFoundException('Case not found');
            }

            // Analizar documentos del caso
            if (caseData.documents.length > 0) {
                const analysis = await this.aiService.analyzeDocuments(
                    caseData.documents.map((d) => d.id),
                );
                caseContext = { ...caseContext, ...analysis, case: caseData };
            } else {
                caseContext = { ...caseContext, case: caseData };
            }
        }

        // Generar documento con IA
        const { content, htmlContent, qualityScore } = await this.aiService.generateDocument(
            generateDto.type,
            caseContext,
            generateDto.customInstructions,
        );

        // Generar archivos (Word y PDF)
        const wordBuffer = await this.generationService.generateWord(content);
        const pdfBuffer = await this.generationService.generatePDF(htmlContent);

        // Subir a S3
        const wordUrl = await this.storageService.uploadFile(
            wordBuffer,
            `documents/${generateDto.caseId}/${Date.now()}.docx`,
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        );

        const pdfUrl = await this.storageService.uploadFile(
            pdfBuffer,
            `documents/${generateDto.caseId}/${Date.now()}.pdf`,
            'application/pdf',
        );

        // Crear documento en la base de datos
        const document = await this.prisma.document.create({
            data: {
                title: generateDto.title,
                type: generateDto.type,
                content,
                htmlContent,
                fileUrl: pdfUrl,
                fileName: `${generateDto.title}.pdf`,
                fileSize: pdfBuffer.length,
                mimeType: 'application/pdf',
                caseId: generateDto.caseId,
                createdById: userId,
                generatedByAI: true,
                aiModel: generateDto.model || 'gpt-4-turbo-preview',
                qualityScore,
                status: qualityScore >= 70 ? DocumentStatus.PENDING_REVIEW : DocumentStatus.DRAFT,
            },
            include: {
                case: {
                    select: {
                        id: true,
                        caseNumber: true,
                        title: true,
                    },
                },
                createdBy: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });

        // Registrar actividad
        await this.prisma.activity.create({
            data: {
                type: ActivityType.DOCUMENT_CREATED,
                description: `Documento "${document.title}" generado con IA`,
                caseId: generateDto.caseId,
                userId,
                metadata: {
                    documentId: document.id,
                    qualityScore,
                    model: generateDto.model || 'gpt-4-turbo-preview',
                },
            },
        });

        this.logger.log(`Document generated: ${document.id} (Score: ${qualityScore})`);

        return {
            ...document,
            wordUrl,
            pdfUrl,
        };
    }

    async create(createDto: CreateDocumentDto, userId: string) {
        const document = await this.prisma.document.create({
            data: {
                ...createDto,
                createdById: userId,
                status: DocumentStatus.DRAFT,
            },
            include: {
                case: true,
                client: true,
                createdBy: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });

        this.logger.log(`Document created: ${document.id}`);

        return document;
    }

    async uploadFile(file: Express.Multer.File, createDto: CreateDocumentDto, userId: string) {
        this.logger.log(`Uploading file: ${file.originalname}`);

        // Extraer texto del archivo
        let extractedText = '';
        if (file.mimetype === 'application/pdf') {
            extractedText = await this.extractionService.extractFromPDF(file.buffer);
        } else if (
            file.mimetype ===
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ) {
            extractedText = await this.extractionService.extractFromWord(file.buffer);
        }

        // Subir archivo a S3
        const fileUrl = await this.storageService.uploadFile(
            file.buffer,
            `documents/${createDto.caseId}/${Date.now()}_${file.originalname}`,
            file.mimetype,
        );

        // Crear documento
        const document = await this.prisma.document.create({
            data: {
                ...createDto,
                content: extractedText,
                fileUrl,
                fileName: file.originalname,
                fileSize: file.size,
                mimeType: file.mimetype,
                createdById: userId,
                status: DocumentStatus.DRAFT,
            },
            include: {
                case: true,
                client: true,
                createdBy: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });

        // Extraer entidades
        if (extractedText) {
            const entities = await this.aiService.extractEntities(extractedText);
            this.logger.log(`Entities extracted: ${JSON.stringify(entities)}`);
        }

        this.logger.log(`File uploaded: ${document.id}`);

        return document;
    }

    async findAll(query: QueryDocumentsDto) {
        const { page = 1, limit = 20, search, type, status, caseId, clientId, generatedByAI, sortBy = 'createdAt', sortOrder = 'desc' } = query;

        const where: Prisma.DocumentWhereInput = {
            deletedAt: null,
            ...(search && {
                OR: [
                    { title: { contains: search, mode: 'insensitive' } },
                    { content: { contains: search, mode: 'insensitive' } },
                ],
            }),
            ...(type && { type }),
            ...(status && { status }),
            ...(caseId && { caseId }),
            ...(clientId && { clientId }),
            ...(generatedByAI !== undefined && { generatedByAI }),
        };

        const orderBy = {};
        if (sortBy) {
            orderBy[sortBy] = sortOrder;
        }

        const [documents, total] = await Promise.all([
            this.prisma.document.findMany({
                where,
                include: {
                    case: {
                        select: {
                            id: true,
                            caseNumber: true,
                            title: true,
                        },
                    },
                    client: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            companyName: true,
                        },
                    },
                    createdBy: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            avatarUrl: true,
                        },
                    },
                },
                orderBy,
                skip: (page - 1) * limit,
                take: limit,
            }),
            this.prisma.document.count({ where }),
        ]);

        return {
            data: documents,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findOne(id: string) {
        const document = await this.prisma.document.findUnique({
            where: { id, deletedAt: null },
            include: {
                case: true,
                client: true,
                createdBy: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                        avatarUrl: true,
                    },
                },
                versions: {
                    select: {
                        id: true,
                        version: true,
                        createdAt: true,
                    },
                    orderBy: { version: 'desc' },
                },
                comments: {
                    where: { deletedAt: null },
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
                },
            },
        });

        if (!document) {
            throw new NotFoundException(`Document with ID ${id} not found`);
        }

        return document;
    }

    async update(id: string, updateDto: UpdateDocumentDto, userId: string) {
        const document = await this.findOne(id);

        // Crear nueva versión si el contenido cambió
        if (updateDto.content && updateDto.content !== document.content) {
            await this.versioningService.createVersion(id, userId);
        }

        const updated = await this.prisma.document.update({
            where: { id },
            data: updateDto,
            include: {
                case: true,
                createdBy: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });

        this.logger.log(`Document updated: ${id}`);

        return updated;
    }

    async remove(id: string) {
        await this.prisma.document.update({
            where: { id },
            data: { deletedAt: new Date() },
        });

        this.logger.log(`Document soft deleted: ${id}`);

        return { message: 'Document deleted successfully' };
    }

    async getStats(userId?: string) {
        const where: Prisma.DocumentWhereInput = {
            deletedAt: null,
            ...(userId && { createdById: userId }),
        };

        const [total, generatedByAI, byType, byStatus] = await Promise.all([
            this.prisma.document.count({ where }),
            this.prisma.document.count({ where: { ...where, generatedByAI: true } }),
            this.prisma.document.groupBy({
                by: ['type'],
                where,
                _count: true,
            }),
            this.prisma.document.groupBy({
                by: ['status'],
                where,
                _count: true,
            }),
        ]);

        return {
            total,
            generatedByAI,
            manual: total - generatedByAI,
            byType: byType.reduce((acc, item) => {
                acc[item.type] = item._count;
                return acc;
            }, {} as Record<string, number>),
            byStatus: byStatus.reduce((acc, item) => {
                acc[item.status] = item._count;
                return acc;
            }, {} as Record<string, number>),
        };
    }
}
