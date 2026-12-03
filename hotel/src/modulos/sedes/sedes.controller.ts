import { Body, Controller, Get, Inject, Param, ParseIntPipe, Patch, Post, Put, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SEDES_SERVICE } from './tokens.js';
import type { SedesServiceInterface } from './sedes-service.interface.js';
import { CrearSedeInDto } from './dto/crear-sede-in-dto.js';
import { ActualizarSedeInDto } from './dto/actualizar-sede-in-dto.js';
import { ObtenerSedeOutDto } from './dto/obtener-sede-out-dto.js';
import { ObtenerSedesOutDto } from './dto/obtener-sedes-out-dto.js';
import { AutenticacionJwtGuard } from '../../compartido/autenticacion/guards/autenticacion-jwt.guard.js';
import { RolesGuard } from '../../compartido/autenticacion/guards/roles.guard.js';
import { NombreRol } from '../../compartido/autenticacion/enums/nombre-rol.enum.js';
import type { PeticionAutenticada } from '../../compartido/autenticacion/interfaces/jwt-payload.interface.js';
import { obtenerContextoAuditoria } from '../../compartido/auditoria/obtener-contexto-auditoria.js';

@ApiTags('Sedes')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Falta el token o es inválido' })
@ApiResponse({ status: 403, description: 'El rol no tiene permiso' })
@Controller('sedes')
export class SedesController {
    constructor(
        @Inject(SEDES_SERVICE)
        private readonly sedesService: SedesServiceInterface,
    ) {}

    @Post('')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
    @ApiOperation({ summary: 'Crear una sede (ADMIN)' })
    crearSede(@Body() dto: CrearSedeInDto, @Req() peticion: PeticionAutenticada): Promise<ObtenerSedeOutDto> {
        return this.sedesService.crearSede(dto, obtenerContextoAuditoria(peticion));
    }

    @Get('')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA, NombreRol.HUESPED))
    @ApiOperation({ summary: 'Listar las sedes (ADMIN, RECEPCIONISTA, HUESPED)' })
    obtenerSedes(): Promise<ObtenerSedesOutDto> {
        return this.sedesService.obtenerSedes();
    }

    @Get(':id')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA, NombreRol.HUESPED))
    @ApiOperation({ summary: 'Consultar una sede (ADMIN, RECEPCIONISTA, HUESPED)' })
    @ApiResponse({ status: 404, description: 'La sede no existe' })
    obtenerSede(@Param('id', ParseIntPipe) id: number): Promise<ObtenerSedeOutDto> {
        return this.sedesService.obtenerSede(id);
    }

    @Put(':id')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
    @ApiOperation({ summary: 'Actualizar los datos de una sede (ADMIN)' })
    @ApiResponse({ status: 404, description: 'La sede no existe' })
    actualizarSede(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: ActualizarSedeInDto,
        @Req() peticion: PeticionAutenticada,
    ): Promise<ObtenerSedeOutDto> {
        return this.sedesService.actualizarSede(id, dto, obtenerContextoAuditoria(peticion));
    }

    @Patch(':id/activar')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
    @ApiOperation({ summary: 'Activar una sede (ADMIN)' })
    activarSede(@Param('id', ParseIntPipe) id: number, @Req() peticion: PeticionAutenticada): Promise<ObtenerSedeOutDto> {
        return this.sedesService.cambiarEstadoSede(id, true, obtenerContextoAuditoria(peticion));
    }

    @Patch(':id/desactivar')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
    @ApiOperation({ summary: 'Desactivar una sede: no recibe nuevas habitaciones ni reservas (ADMIN)' })
    desactivarSede(@Param('id', ParseIntPipe) id: number, @Req() peticion: PeticionAutenticada): Promise<ObtenerSedeOutDto> {
        return this.sedesService.cambiarEstadoSede(id, false, obtenerContextoAuditoria(peticion));
    }
}
