import { Body, Controller, Get, Inject, Param, ParseIntPipe, Patch, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { USUARIOS_SERVICE } from './tokens.js';
import type { UsuariosServiceInterface } from './usuarios-service.interface.js';
import { CambiarRolInDto } from './dto/cambiar-rol-in-dto.js';
import { FiltrarUsuariosInDto } from './dto/filtrar-usuarios-in-dto.js';
import { ObtenerUsuarioOutDto } from './dto/obtener-usuario-out-dto.js';
import { ObtenerUsuariosOutDto } from './dto/obtener-usuarios-out-dto.js';
import { AutenticacionJwtGuard } from '../autenticacion/guards/autenticacion-jwt.guard.js';
import { RolesGuard } from '../autenticacion/guards/roles.guard.js';
import { NombreRol } from '../autenticacion/enums/nombre-rol.enum.js';
import type { PeticionAutenticada } from '../autenticacion/interfaces/jwt-payload.interface.js';

@ApiTags('Usuarios')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Falta el token o es inválido' })
@ApiResponse({ status: 403, description: 'El rol no tiene permiso' })
@Controller('usuarios')
@UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
export class UsuariosController {
    constructor(
        @Inject(USUARIOS_SERVICE)
        private readonly usuariosService: UsuariosServiceInterface,
    ) {}

    @Get('')
    @ApiOperation({ summary: 'Listar usuarios con filtros por rol y estado (ADMIN)' })
    obtenerUsuarios(@Query() filtros: FiltrarUsuariosInDto): Promise<ObtenerUsuariosOutDto> {
        return this.usuariosService.obtenerUsuarios(filtros);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Consultar un usuario (ADMIN)' })
    @ApiResponse({ status: 404, description: 'El usuario no existe' })
    obtenerUsuario(@Param('id', ParseIntPipe) id: number): Promise<ObtenerUsuarioOutDto> {
        return this.usuariosService.obtenerUsuario(id);
    }

    @Patch(':id/rol')
    @ApiOperation({ summary: 'Cambiar el rol de un usuario (ADMIN)' })
    @ApiResponse({ status: 400, description: 'El administrador intenta cambiar su propio rol' })
    cambiarRol(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: CambiarRolInDto,
        @Req() peticion: PeticionAutenticada,
    ): Promise<ObtenerUsuarioOutDto> {
        return this.usuariosService.cambiarRol(id, dto, peticion.user!.usuarioId);
    }

    @Patch(':id/activar')
    @ApiOperation({ summary: 'Activar un usuario (ADMIN)' })
    activar(@Param('id', ParseIntPipe) id: number, @Req() peticion: PeticionAutenticada): Promise<ObtenerUsuarioOutDto> {
        return this.usuariosService.cambiarEstado(id, true, peticion.user!.usuarioId);
    }

    @Patch(':id/desactivar')
    @ApiOperation({ summary: 'Desactivar un usuario (ADMIN)' })
    @ApiResponse({ status: 400, description: 'El administrador intenta desactivarse a sí mismo' })
    desactivar(@Param('id', ParseIntPipe) id: number, @Req() peticion: PeticionAutenticada): Promise<ObtenerUsuarioOutDto> {
        return this.usuariosService.cambiarEstado(id, false, peticion.user!.usuarioId);
    }
}
