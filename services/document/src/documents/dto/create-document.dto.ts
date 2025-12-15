import { IsString, IsEnum, IsOptional, IsUUID, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DocumentType } from '@prisma/client';

export class CreateDocumentDto {
    @ApiProperty({ example: 'Contrato de Arrendamiento' })
    @IsString()
    title: string;

    @ApiProperty({ enum: DocumentType, example: DocumentType.CONTRATO })
    @IsEnum(DocumentType)
    type: DocumentType;

    @ApiPropertyOptional({ example: 'Contratos' })
    @IsOptional()
    @IsString()
    category?: string;

    @ApiPropertyOptional({ example: 'Contenido del documento...' })
    @IsOptional()
    @IsString()
    content?: string;

    @ApiPropertyOptional({ example: '<html>...</html>' })
    @IsOptional()
    @IsString()
    htmlContent?: string;

    @ApiPropertyOptional({ example: 'uuid-del-caso' })
    @IsOptional()
    @IsUUID()
    caseId?: string;

    @ApiPropertyOptional({ example: 'uuid-del-cliente' })
    @IsOptional()
    @IsUUID()
    clientId?: string;

    @ApiPropertyOptional({ example: false })
    @IsOptional()
    @IsBoolean()
    generatedByAI?: boolean;

    @ApiPropertyOptional({ example: ['contrato', 'arrendamiento'] })
    @IsOptional()
    tags?: string[];
}
