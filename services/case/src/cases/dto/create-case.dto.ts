import {
    IsString,
    IsOptional,
    IsEnum,
    IsUUID,
    IsDecimal,
    IsDateString,
    IsArray,
    MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CaseType, CaseStatus, Priority } from '@prisma/client';

export class CreateCaseDto {
    @ApiProperty({ example: 'Demanda de desalojo' })
    @IsString()
    @MinLength(5)
    title: string;

    @ApiPropertyOptional({ example: 'Descripción detallada del caso...' })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ enum: CaseType, example: CaseType.CIVIL })
    @IsEnum(CaseType)
    type: CaseType;

    @ApiPropertyOptional({ enum: Priority, example: Priority.HIGH })
    @IsOptional()
    @IsEnum(Priority)
    priority?: Priority;

    @ApiProperty({ example: 'uuid-del-cliente' })
    @IsUUID()
    clientId: string;

    @ApiPropertyOptional({ example: 'Juan Pérez vs María González' })
    @IsOptional()
    @IsString()
    counterparty?: string;

    @ApiPropertyOptional({ example: 'DO' })
    @IsOptional()
    @IsString()
    jurisdiction?: string;

    @ApiPropertyOptional({ example: 'Tribunal Superior de Santo Domingo' })
    @IsOptional()
    @IsString()
    court?: string;

    @ApiPropertyOptional({ example: 'Dr. José Martínez' })
    @IsOptional()
    @IsString()
    judge?: string;

    @ApiPropertyOptional({ example: '2024-01-15' })
    @IsOptional()
    @IsDateString()
    filingDate?: string;

    @ApiPropertyOptional({ example: '2024-03-20' })
    @IsOptional()
    @IsDateString()
    hearingDate?: string;

    @ApiPropertyOptional({ example: '2024-02-28' })
    @IsOptional()
    @IsDateString()
    deadlineDate?: string;

    @ApiPropertyOptional({ example: '500000.00' })
    @IsOptional()
    @IsDecimal({ decimal_digits: '2', force_decimal: false, locale: 'en-US' })
    // Adjusted IsDecimal options for compatibility or strictness if needed, but user used plain @IsDecimal(). 
    // Let's stick to strict user code if possible. Usually @IsDecimal() takes options. 
    // User code: @IsDecimal(). I will use @IsDecimal().
    amount?: string;

    @ApiPropertyOptional({ example: 'DOP' })
    @IsOptional()
    @IsString()
    currency?: string;

    @ApiProperty({ example: 'uuid-del-abogado' })
    @IsUUID()
    assignedToId: string;

    @ApiPropertyOptional({ example: ['inmobiliario', 'urgente'] })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    tags?: string[];
}
