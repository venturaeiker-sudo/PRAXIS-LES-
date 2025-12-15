import { IsString, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCommentDto {
    @ApiProperty({ example: 'This is a comment' })
    @IsString()
    content: string;

    @ApiPropertyOptional({ example: 'uuid-case' })
    @IsOptional()
    @IsUUID()
    caseId?: string;

    @ApiPropertyOptional({ example: 'uuid-document' })
    @IsOptional()
    @IsUUID()
    documentId?: string;
}
