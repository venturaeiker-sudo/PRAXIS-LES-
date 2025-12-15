import { Module } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { DocumentsController } from './documents.controller';
import { AIModule } from '../ai/ai.module';
import { StorageModule } from '../storage/storage.module';
import { GenerationModule } from '../generation/generation.module';
import { ExtractionModule } from '../extraction/extraction.module';
import { VersioningModule } from '../versioning/versioning.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports: [
        PrismaModule,
        AIModule,
        StorageModule,
        GenerationModule,
        ExtractionModule,
        VersioningModule,
    ],
    controllers: [DocumentsController],
    providers: [DocumentsService],
})
export class DocumentsModule { }
