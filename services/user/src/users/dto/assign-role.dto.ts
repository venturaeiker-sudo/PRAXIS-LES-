import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

export class AssignRoleDto {
    @ApiProperty({ enum: UserRole, example: UserRole.ABOGADO_SENIOR })
    @IsEnum(UserRole)
    role: UserRole;
}
