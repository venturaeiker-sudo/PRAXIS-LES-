import { IsOptional, IsEnum, IsString, IsInt, Min, Max, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { ActivityType } from '@prisma/client';

export class QueryActivitiesDto {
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

    @ApiPropertyOptional({ example: 'uuid-case' })
    @IsOptional()
    @IsUUID()
    caseId?: string;

    @ApiPropertyOptional({ example: 'uuid-user' })
    @IsOptional()
    @IsUUID()
    userId?: string;

    @ApiPropertyOptional({ enum: ActivityType })
    @IsOptional()
    @IsEnum(ActivityType)
    type?: ActivityType;

    @ApiPropertyOptional({ example: 'desc', enum: ['asc', 'desc'] })
    @IsOptional()
    @IsEnum(['asc', 'desc'])
    sortOrder?: 'asc' | 'desc' = 'desc';
}
