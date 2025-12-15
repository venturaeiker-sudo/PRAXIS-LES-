import { PartialType } from '@nestjs/swagger';
import { CreateCaseDto } from './create-case.dto';
import { IsEnum, IsOptional, IsDateString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CaseStatus } from '@prisma/client';

export class UpdateCaseDto extends PartialType(CreateCaseDto) {
    @ApiPropertyOptional({ enum: CaseStatus })
    @IsOptional()
    @IsEnum(CaseStatus)
    status?: CaseStatus;

    @ApiPropertyOptional({ example: '2024-06-30' })
    @IsOptional()
    @IsDateString()
    closedDate?: string;
}
