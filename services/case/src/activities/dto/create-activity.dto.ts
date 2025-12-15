import { IsEnum, IsString, IsOptional, IsUUID, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ActivityType } from '@prisma/client';

export class CreateActivityDto {
    @ApiProperty({ enum: ActivityType })
    @IsEnum(ActivityType)
    type: ActivityType;

    @ApiProperty({ example: 'Case created' })
    @IsString()
    description: string;

    @ApiPropertyOptional({ example: 'uuid-case' })
    @IsOptional()
    @IsUUID()
    caseId?: string;

    @ApiProperty({ example: 'uuid-user' })
    @IsUUID()
    userId: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsObject()
    metadata?: any;
}
