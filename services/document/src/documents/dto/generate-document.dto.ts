import { IsString, IsEnum, IsOptional, IsUUID, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DocumentType } from '@prisma/client';

export class GenerateDocumentDto {
    @ApiProperty({ example: 'Escrito de Réplica - Caso DGII' })
    @IsString()
    title: string;

    @ApiProperty({ enum: DocumentType, example: DocumentType.REPLICA })
    @IsEnum(DocumentType)
    type: DocumentType;

    @ApiProperty({ example: 'uuid-del-caso' })
    @IsUUID()
    caseId: string;

    @ApiPropertyOptional({
        example: {
            demandante: 'Ismael Matías',
            demandado: 'DGII',
            argumentos: ['Argumento 1', 'Argumento 2'],
        },
    })
    @IsOptional()
    @IsObject()
    context?: Record<string, any>;

    @ApiPropertyOptional({
        example: 'Genera una réplica refutando los 7 argumentos de la DGII...',
    })
    @IsOptional()
    @IsString()
    customInstructions?: string;

    @ApiPropertyOptional({ example: 'gpt-4' })
    @IsOptional()
    @IsString()
    model?: string;
}
