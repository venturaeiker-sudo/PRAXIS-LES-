import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdatePasswordDto {
    @ApiProperty({ example: 'CurrentPassword123!' })
    @IsString()
    currentPassword: string;

    @ApiProperty({ example: 'NewSecurePassword456!' })
    @IsString()
    @MinLength(8)
    newPassword: string;
}
