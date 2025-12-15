import { IsString, IsOptional, IsEmail, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ClientType } from '@prisma/client';

export class CreateClientDto {
    @ApiProperty({ example: 'Juan' })
    @IsString()
    firstName: string;

    @ApiProperty({ example: 'Pérez' })
    @IsString()
    lastName: string;

    @ApiPropertyOptional({ example: 'Empresa S.A.' })
    @IsOptional()
    @IsString()
    companyName?: string;

    @ApiPropertyOptional({ example: 'juan@example.com' })
    @IsOptional()
    @IsEmail()
    email?: string;

    @ApiPropertyOptional({ example: '001-0000000-1' })
    @IsOptional()
    @IsString()
    cedula?: string;

    @ApiPropertyOptional({ example: '101-00000-1' })
    @IsOptional()
    @IsString()
    rnc?: string;

    @ApiPropertyOptional({ enum: ClientType, default: ClientType.PERSONA_FISICA })
    @IsOptional()
    @IsEnum(ClientType)
    type?: ClientType;
}
