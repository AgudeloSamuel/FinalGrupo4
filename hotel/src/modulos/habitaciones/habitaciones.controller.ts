import { Body, Controller, Get, Inject, Param, ParseIntPipe, Patch, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { HABITACIONES_SERVICE } from './tokens.js';
import type { HabitacionesServiceInterface } from './habitaciones-service.interface.js';
import { CrearHabitacionInDto } from './dto/crear-habitacion-in-dto.js';
import { ActualizarHabitacionInDto } from './dto/actualizar-habitacion-in-dto.js';
import { CambiarEstadoHabitacionInDto } from './dto/cambiar-estado-habitacion-in-dto.js';
import { FiltrarHabitacionesInDto } from './dto/filtrar-habitaciones-in-dto.js';
import { ObtenerHabitacionOutDto } from './dto/obtener-habitacion-out-dto.js';
import { ObtenerHabitacionesOutDto } from './dto/obtener-habitaciones-out-dto.js';
import { AutenticacionJwtGuard } from '../../compartido/autenticacion/guards/autenticacion-jwt.guard.js';
import { RolesGuard } from '../../compartido/autenticacion/guards/roles.guard.js';
import { NombreRol } from '../../compartido/autenticacion/enums/nombre-rol.enum.js';
import type { PeticionAutenticada } from '../../compartido/autenticacion/interfaces/jwt-payload.interface.js';
import { obtenerContextoAuditoria } from '../../compartido/auditoria/obtener-contexto-auditoria.js';

@ApiTags('Habitaciones')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Falta el token o es inválido' })
@ApiResponse({ status: 403, description: 'El rol no tiene permiso' })
@Controller('habitaciones')
export class HabitacionesController {
    constructor(
        @Inject(HABITACIONES_SERVICE)
        private readonly habitacionesService: HabitacionesServiceInterface,
    ) {}

    @Post('')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
    @ApiOperation({ summary: 'Crear una habitación en una sede activa (ADMIN)' })
    @ApiResponse({ status: 409, description: 'Sede inactiva o número de habitación repetido en la sede' })
    crearHabitacion(@Body() dto: CrearHabitacionInDto, @Req() peticion: PeticionAutenticada): Promise<ObtenerHabitacionOutDto> {
        return this.habitacionesService.crearHabitacion(dto, obtenerContextoAuditoria(peticion));
    }

    @Get('')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA, NombreRol.HUESPED))
    @ApiOperation({ summary: 'Listar habitaciones por sede, tipo y estado (ADMIN, RECEPCIONISTA, HUESPED)' })
    obtenerHabitaciones(@Query() filtros: FiltrarHabitacionesInDto): Promise<ObtenerHabitacionesOutDto> {
        return this.habitacionesService.obtenerHabitaciones(filtros);
    }

    @Get(':id')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA, NombreRol.HUESPED))
    @ApiOperation({ summary: 'Consultar una habitación (ADMIN, RECEPCIONISTA, HUESPED)' })
    @ApiResponse({ status: 404, description: 'La habitación no existe' })
    obtenerHabitacion(@Param('id', ParseIntPipe) id: number): Promise<ObtenerHabitacionOutDto> {
        return this.habitacionesService.obtenerHabitacion(id);
    }

    @Put(':id')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
    @ApiOperation({ summary: 'Actualizar el número o el tipo de una habitación (ADMIN)' })
    actualizarHabitacion(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: ActualizarHabitacionInDto,
        @Req() peticion: PeticionAutenticada,
    ): Promise<ObtenerHabitacionOutDto> {
        return this.habitacionesService.actualizarHabitacion(id, dto, obtenerContextoAuditoria(peticion));
    }

    @Patch(':id/estado')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA))
    @ApiOperation({ summary: 'Cambiar el estado operativo de una habitación (ADMIN, RECEPCIONISTA)' })
    cambiarEstadoHabitacion(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: CambiarEstadoHabitacionInDto,
        @Req() peticion: PeticionAutenticada,
    ): Promise<ObtenerHabitacionOutDto> {
        return this.habitacionesService.cambiarEstadoHabitacion(id, dto, obtenerContextoAuditoria(peticion));
    }
}
