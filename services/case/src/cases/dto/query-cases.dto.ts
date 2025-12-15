import { IsOptional, IsEnum, IsString, IsInt, Min, Max, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CaseType, CaseStatus, Priority } from '@prisma/client';

export class QueryCasesDto {
    @ApiPropertyOptional({ example: 1, minimum: 1 })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page?: number = 1;

    @ApiPropertyOptional({ example: 20, minimum: 1, maximum: 100 })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit?: number = 20;

    @ApiPropertyOptional({ example: 'desalojo' })
    @IsOptional()
    @IsString()
    search?: string;

    @ApiPropertyOptional({ enum: CaseType })
    @IsOptional()
    @IsEnum(CaseType)
    type?: CaseType;

    @ApiPropertyOptional({ enum: CaseStatus })
    @IsOptional()
    @IsEnum(CaseStatus)
    status?: CaseStatus;

    @ApiPropertyOptional({ enum: Priority })
    @IsOptional()
    @IsEnum(Priority)
    priority?: Priority;

    @ApiPropertyOptional({ example: 'uuid-del-cliente' })
    @IsOptional()
    @IsUUID()
    clientId?: string;

    @ApiPropertyOptional({ example: 'uuid-del-abogado' })
    @IsOptional()
    @IsUUID()
    assignedToId?: string;

    @ApiPropertyOptional({ example: 'createdAt' })
    @IsOptional()
    @IsString()
    sortBy?: string = 'createdAt';

    @ApiPropertyOptional({ example: 'desc', enum: ['asc', 'desc'] })
    @IsOptional()
    @IsEnum(['asc', 'desc'])
    sortOrder?: 'asc' | 'desc' = 'desc';
}
