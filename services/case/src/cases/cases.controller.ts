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
import { CasesService } from './cases.service';
import { CreateCaseDto, UpdateCaseDto, QueryCasesDto, AssignCaseDto } from './dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole, CaseStatus } from '@prisma/client';

@ApiTags('cases')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('cases')
export class CasesController {
    constructor(private readonly casesService: CasesService) { }

    @Post()
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ABOGADO_SENIOR, UserRole.ABOGADO_JUNIOR)
    @ApiOperation({ summary: 'Crear nuevo caso' })
    @ApiResponse({ status: 201, description: 'Caso creado exitosamente' })
    create(@Body() createCaseDto: CreateCaseDto, @CurrentUser('id') userId: string) {
        return this.casesService.create(createCaseDto, userId);
    }

    @Get()
    @ApiOperation({ summary: 'Listar todos los casos con paginación y filtros' })
    @ApiResponse({ status: 200, description: 'Lista de casos' })
    findAll(@Query() query: QueryCasesDto) {
        return this.casesService.findAll(query);
    }

    @Get('stats')
    @ApiOperation({ summary: 'Obtener estadísticas de casos' })
    @ApiResponse({ status: 200, description: 'Estadísticas de casos' })
    getStats(@CurrentUser('id') userId?: string) {
        return this.casesService.getStats(userId);
    }

    @Get('deadlines')
    @ApiOperation({ summary: 'Obtener casos con plazos próximos' })
    @ApiResponse({ status: 200, description: 'Casos con plazos próximos' })
    getUpcomingDeadlines(@Query('days') days: number = 7) {
        return this.casesService.getUpcomingDeadlines(days);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Obtener caso por ID' })
    @ApiParam({ name: 'id', description: 'ID del caso' })
    @ApiResponse({ status: 200, description: 'Caso encontrado' })
    @ApiResponse({ status: 404, description: 'Caso no encontrado' })
    findOne(@Param('id') id: string) {
        return this.casesService.findOne(id);
    }

    @Patch(':id')
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ABOGADO_SENIOR, UserRole.ABOGADO_JUNIOR)
    @ApiOperation({ summary: 'Actualizar caso' })
    @ApiParam({ name: 'id', description: 'ID del caso' })
    @ApiResponse({ status: 200, description: 'Caso actualizado' })
    update(
        @Param('id') id: string,
        @Body() updateCaseDto: UpdateCaseDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.casesService.update(id, updateCaseDto, userId);
    }

    @Patch(':id/assign')
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ABOGADO_SENIOR)
    @ApiOperation({ summary: 'Asignar caso a abogado' })
    @ApiParam({ name: 'id', description: 'ID del caso' })
    @ApiResponse({ status: 200, description: 'Caso asignado' })
    assignCase(
        @Param('id') id: string,
        @Body() assignCaseDto: AssignCaseDto,
        @CurrentUser('id') userId: string,
    ) {
        return this.casesService.assignCase(id, assignCaseDto, userId);
    }

    @Patch(':id/status/:status')
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ABOGADO_SENIOR, UserRole.ABOGADO_JUNIOR)
    @ApiOperation({ summary: 'Cambiar estado del caso' })
    @ApiParam({ name: 'id', description: 'ID del caso' })
    @ApiParam({ name: 'status', enum: CaseStatus })
    @ApiResponse({ status: 200, description: 'Estado actualizado' })
    updateStatus(
        @Param('id') id: string,
        @Param('status') status: CaseStatus,
        @CurrentUser('id') userId: string,
    ) {
        return this.casesService.updateStatus(id, status, userId);
    }

    @Delete(':id')
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Eliminar caso (soft delete)' })
    @ApiParam({ name: 'id', description: 'ID del caso' })
    @ApiResponse({ status: 204, description: 'Caso eliminado' })
    remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
        return this.casesService.remove(id, userId);
    }
}
