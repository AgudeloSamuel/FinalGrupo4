import { Body, Controller, Get, Inject, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { EVENTOS_SERVICE } from './tokens.js';
import type { EventosServiceInterface } from './eventos-service.interface.js';
import { RegistrarEventoInDto } from './dto/registrar-evento-in-dto.js';
import { RegistrarEventoOutDto } from './dto/registrar-evento-out-dto.js';
import { FiltrarEventosInDto } from './dto/filtrar-eventos-in-dto.js';
import { ObtenerEventosOutDto } from './dto/obtener-eventos-out-dto.js';
import { HistorialRegistroOutDto } from './dto/historial-registro-out-dto.js';
import { ClaveInternaGuard } from './guards/clave-interna.guard.js';
import { AutenticacionJwtGuard } from '../../compartido/autenticacion/guards/autenticacion-jwt.guard.js';
import { RolesGuard } from '../../compartido/autenticacion/guards/roles.guard.js';
import { NombreRol } from '../../compartido/autenticacion/enums/nombre-rol.enum.js';

@ApiTags('Eventos de auditoría')
@Controller('eventos')
export class EventosController {
    constructor(
        @Inject(EVENTOS_SERVICE)
        private readonly eventosService: EventosServiceInterface,
    ) {}

    @Post('')
    @UseGuards(ClaveInternaGuard)
    @ApiSecurity('clave-interna')
    @ApiOperation({ summary: 'Registrar un evento (solo Gateway y Negocio con la clave interna)' })
    @ApiResponse({ status: 401, description: 'Falta la clave interna o es incorrecta' })
    registrarEvento(@Body() dto: RegistrarEventoInDto): Promise<RegistrarEventoOutDto> {
        return this.eventosService.registrarEvento(dto);
    }

    @Get('')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Listar eventos con filtros por usuario, servicio, acción, entidad y fechas (ADMIN)' })
    @ApiResponse({ status: 401, description: 'Falta el token o es inválido' })
    @ApiResponse({ status: 403, description: 'El rol no tiene permiso' })
    obtenerEventos(@Query() filtros: FiltrarEventosInDto): Promise<ObtenerEventosOutDto> {
        return this.eventosService.obtenerEventos(filtros);
    }

    @Get('historial/:entidad/:registroId')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Consultar el historial completo de cambios de un registro (ADMIN)' })
    @ApiResponse({ status: 401, description: 'Falta el token o es inválido' })
    @ApiResponse({ status: 403, description: 'El rol no tiene permiso' })
    obtenerHistorialRegistro(
        @Param('entidad') entidad: string,
        @Param('registroId') registroId: string,
    ): Promise<HistorialRegistroOutDto> {
        return this.eventosService.obtenerHistorialRegistro(entidad, registroId);
    }
}
