import { Controller, Get, Post, Body, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('comments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('comments')
export class CommentsController {
    constructor(private readonly commentsService: CommentsService) { }

    @Post()
    @ApiOperation({ summary: 'Crear comentario' })
    create(@Body() createCommentDto: CreateCommentDto, @CurrentUser('id') userId: string) {
        return this.commentsService.create(createCommentDto, userId);
    }

    @Get()
    @ApiOperation({ summary: 'Listar comentarios' })
    findAll(@Query('caseId') caseId?: string, @Query('documentId') documentId?: string) {
        return this.commentsService.findAll(caseId, documentId);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Eliminar comentario' })
    remove(@Param('id') id: string) {
        return this.commentsService.remove(id);
    }
}
