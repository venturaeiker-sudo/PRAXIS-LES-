import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Query,
    UseGuards,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiBearerAuth,
    ApiParam,
} from '@nestjs/swagger';
import { ClientsService } from './clients.service';
import { CreateClientDto, UpdateClientDto, QueryClientsDto } from './dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('clients')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('clients')
export class ClientsController {
    constructor(private readonly clientsService: ClientsService) { }

    @Post()
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ABOGADO_SENIOR)
    @ApiOperation({ summary: 'Crear nuevo cliente' })
    @ApiResponse({ status: 201, description: 'Cliente creado exitosamente' })
    create(@Body() createClientDto: CreateClientDto) {
        return this.clientsService.create(createClientDto);
    }

    @Get()
    @ApiOperation({ summary: 'Listar clientes con filtros' })
    @ApiResponse({ status: 200, description: 'Lista de clientes' })
    findAll(@Query() query: QueryClientsDto) {
        return this.clientsService.findAll(query);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Obtener cliente por ID' })
    @ApiParam({ name: 'id', description: 'ID del cliente' })
    @ApiResponse({ status: 200, description: 'Cliente encontrado' })
    findOne(@Param('id') id: string) {
        return this.clientsService.findOne(id);
    }

    @Patch(':id')
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ABOGADO_SENIOR)
    @ApiOperation({ summary: 'Actualizar cliente' })
    @ApiParam({ name: 'id', description: 'ID del cliente' })
    @ApiResponse({ status: 200, description: 'Cliente actualizado' })
    update(
        @Param('id') id: string,
        @Body() updateClientDto: UpdateClientDto,
    ) {
        return this.clientsService.update(id, updateClientDto);
    }

    @Delete(':id')
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Eliminar cliente (soft delete)' })
    @ApiParam({ name: 'id', description: 'ID del cliente' })
    @ApiResponse({ status: 204, description: 'Cliente eliminado' })
    remove(@Param('id') id: string) {
        return this.clientsService.remove(id);
    }
}
