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
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto, UpdatePasswordDto, AssignRoleDto, QueryUsersDto } from './dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../permissions/guards/roles.guard';
import { Roles } from '../permissions/decorators/roles.decorator';
import { UserRole, UserStatus } from '@prisma/client';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Post()
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
    @ApiOperation({ summary: 'Crear nuevo usuario' })
    @ApiResponse({ status: 201, description: 'Usuario creado exitosamente' })
    @ApiResponse({ status: 409, description: 'Email ya registrado' })
    create(@Body() createUserDto: CreateUserDto) {
        return this.usersService.create(createUserDto);
    }

    @Get()
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
    @ApiOperation({ summary: 'Listar todos los usuarios con paginación y filtros' })
    @ApiResponse({ status: 200, description: 'Lista de usuarios' })
    findAll(@Query() query: QueryUsersDto) {
        return this.usersService.findAll(query);
    }

    @Get('stats')
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
    @ApiOperation({ summary: 'Obtener estadísticas de usuarios' })
    @ApiResponse({ status: 200, description: 'Estadísticas de usuarios' })
    getStats() {
        return this.usersService.getStats();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Obtener usuario por ID' })
    @ApiParam({ name: 'id', description: 'ID del usuario' })
    @ApiResponse({ status: 200, description: 'Usuario encontrado' })
    @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
    findOne(@Param('id') id: string) {
        return this.usersService.findOne(id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Actualizar usuario' })
    @ApiParam({ name: 'id', description: 'ID del usuario' })
    @ApiResponse({ status: 200, description: 'Usuario actualizado' })
    @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
    update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
        return this.usersService.update(id, updateUserDto);
    }

    @Patch(':id/password')
    @ApiOperation({ summary: 'Cambiar contraseña del usuario' })
    @ApiParam({ name: 'id', description: 'ID del usuario' })
    @ApiResponse({ status: 200, description: 'Contraseña actualizada' })
    @ApiResponse({ status: 400, description: 'Contraseña actual incorrecta' })
    updatePassword(@Param('id') id: string, @Body() updatePasswordDto: UpdatePasswordDto) {
        return this.usersService.updatePassword(id, updatePasswordDto);
    }

    @Patch(':id/role')
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
    @ApiOperation({ summary: 'Asignar rol a usuario' })
    @ApiParam({ name: 'id', description: 'ID del usuario' })
    @ApiResponse({ status: 200, description: 'Rol asignado' })
    assignRole(@Param('id') id: string, @Body() assignRoleDto: AssignRoleDto) {
        return this.usersService.assignRole(id, assignRoleDto);
    }

    @Patch(':id/status/:status')
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
    @ApiOperation({ summary: 'Cambiar estado del usuario' })
    @ApiParam({ name: 'id', description: 'ID del usuario' })
    @ApiParam({ name: 'status', enum: UserStatus })
    @ApiResponse({ status: 200, description: 'Estado actualizado' })
    updateStatus(@Param('id') id: string, @Param('status') status: UserStatus) {
        return this.usersService.updateStatus(id, status);
    }

    @Delete(':id')
    @Roles(UserRole.SUPER_ADMIN)
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Eliminar usuario (soft delete)' })
    @ApiParam({ name: 'id', description: 'ID del usuario' })
    @ApiResponse({ status: 204, description: 'Usuario eliminado' })
    remove(@Param('id') id: string) {
        return this.usersService.remove(id);
    }

    @Post(':id/restore')
    @Roles(UserRole.SUPER_ADMIN)
    @ApiOperation({ summary: 'Restaurar usuario eliminado' })
    @ApiParam({ name: 'id', description: 'ID del usuario' })
    @ApiResponse({ status: 200, description: 'Usuario restaurado' })
    restore(@Param('id') id: string) {
        return this.usersService.restore(id);
    }
}
