import { Body, Controller, Delete, Get, HttpCode, Inject, Param, ParseIntPipe, Post, Put, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { TIPOS_HABITACION_SERVICE } from './tokens.js';
import type { TiposHabitacionServiceInterface } from './tipos-habitacion-service.interface.js';
import { CrearTipoHabitacionInDto } from './dto/crear-tipo-habitacion-in-dto.js';
import { ActualizarTipoHabitacionInDto } from './dto/actualizar-tipo-habitacion-in-dto.js';
import { ObtenerTipoHabitacionOutDto } from './dto/obtener-tipo-habitacion-out-dto.js';
import { ObtenerTiposHabitacionOutDto } from './dto/obtener-tipos-habitacion-out-dto.js';
import { AutenticacionJwtGuard } from '../../compartido/autenticacion/guards/autenticacion-jwt.guard.js';
import { RolesGuard } from '../../compartido/autenticacion/guards/roles.guard.js';
import { NombreRol } from '../../compartido/autenticacion/enums/nombre-rol.enum.js';
import type { PeticionAutenticada } from '../../compartido/autenticacion/interfaces/jwt-payload.interface.js';
import { obtenerContextoAuditoria } from '../../compartido/auditoria/obtener-contexto-auditoria.js';

@ApiTags('Tipos de habitación')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Falta el token o es inválido' })
@ApiResponse({ status: 403, description: 'El rol no tiene permiso' })
@Controller('tipos-habitacion')
export class TiposHabitacionController {
    constructor(
        @Inject(TIPOS_HABITACION_SERVICE)
        private readonly tiposHabitacionService: TiposHabitacionServiceInterface,
    ) {}

    @Post('')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
    @ApiOperation({ summary: 'Crear un tipo de habitación con capacidad y precio base (ADMIN)' })
    @ApiResponse({ status: 409, description: 'Ya existe un tipo con ese nombre' })
    crearTipoHabitacion(@Body() dto: CrearTipoHabitacionInDto, @Req() peticion: PeticionAutenticada): Promise<ObtenerTipoHabitacionOutDto> {
        return this.tiposHabitacionService.crearTipoHabitacion(dto, obtenerContextoAuditoria(peticion));
    }

    @Get('')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA, NombreRol.HUESPED))
    @ApiOperation({ summary: 'Listar los tipos de habitación (ADMIN, RECEPCIONISTA, HUESPED)' })
    obtenerTiposHabitacion(): Promise<ObtenerTiposHabitacionOutDto> {
        return this.tiposHabitacionService.obtenerTiposHabitacion();
    }

    @Get(':id')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA, NombreRol.HUESPED))
    @ApiOperation({ summary: 'Consultar un tipo de habitación (ADMIN, RECEPCIONISTA, HUESPED)' })
    @ApiResponse({ status: 404, description: 'El tipo de habitación no existe' })
    obtenerTipoHabitacion(@Param('id', ParseIntPipe) id: number): Promise<ObtenerTipoHabitacionOutDto> {
        return this.tiposHabitacionService.obtenerTipoHabitacion(id);
    }

    @Put(':id')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
    @ApiOperation({ summary: 'Actualizar un tipo de habitación (ADMIN)' })
    actualizarTipoHabitacion(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: ActualizarTipoHabitacionInDto,
        @Req() peticion: PeticionAutenticada,
    ): Promise<ObtenerTipoHabitacionOutDto> {
        return this.tiposHabitacionService.actualizarTipoHabitacion(id, dto, obtenerContextoAuditoria(peticion));
    }

    @Delete(':id')
    @HttpCode(204)
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
    @ApiOperation({ summary: 'Eliminar un tipo de habitación que ninguna habitación usa (ADMIN)' })
    @ApiResponse({ status: 409, description: 'Hay habitaciones que usan este tipo' })
    async eliminarTipoHabitacion(@Param('id', ParseIntPipe) id: number, @Req() peticion: PeticionAutenticada): Promise<void> {
        await this.tiposHabitacionService.eliminarTipoHabitacion(id, obtenerContextoAuditoria(peticion));
    }
}
