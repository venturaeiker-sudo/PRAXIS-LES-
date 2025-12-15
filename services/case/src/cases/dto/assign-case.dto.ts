import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignCaseDto {
    @ApiProperty({ example: 'uuid-del-abogado' })
    @IsUUID()
    assignedToId: string;
}
