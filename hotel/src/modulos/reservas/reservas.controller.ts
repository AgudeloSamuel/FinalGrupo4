import { Body, Controller, Get, Inject, Param, ParseIntPipe, Patch, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RESERVAS_SERVICE } from './tokens.js';
import type { ReservasServiceInterface } from './reservas-service.interface.js';
import { CrearReservaInDto } from './dto/crear-reserva-in-dto.js';
import { ModificarReservaInDto } from './dto/modificar-reserva-in-dto.js';
import { FiltrarReservasInDto } from './dto/filtrar-reservas-in-dto.js';
import { ObtenerReservaOutDto } from './dto/obtener-reserva-out-dto.js';
import { ObtenerReservasOutDto } from './dto/obtener-reservas-out-dto.js';
import { AutenticacionJwtGuard } from '../../compartido/autenticacion/guards/autenticacion-jwt.guard.js';
import { RolesGuard } from '../../compartido/autenticacion/guards/roles.guard.js';
import { NombreRol } from '../../compartido/autenticacion/enums/nombre-rol.enum.js';
import type { PeticionAutenticada } from '../../compartido/autenticacion/interfaces/jwt-payload.interface.js';
import { obtenerContextoAuditoria } from '../../compartido/auditoria/obtener-contexto-auditoria.js';

@ApiTags('Reservas')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Falta el token o es inválido' })
@ApiResponse({ status: 403, description: 'El rol no tiene permiso o la reserva no es del huésped' })
@Controller('reservas')
export class ReservasController {
    constructor(
        @Inject(RESERVAS_SERVICE)
        private readonly reservasService: ReservasServiceInterface,
    ) {}

    @Post('')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA, NombreRol.HUESPED))
    @ApiOperation({ summary: 'Crear una reserva; el valor se calcula noche a noche con las temporadas (ADMIN, RECEPCIONISTA, HUESPED)' })
    @ApiResponse({ status: 400, description: 'Fechas inválidas o más huéspedes de los que permite el tipo de habitación' })
    @ApiResponse({ status: 409, description: 'Habitación no disponible o con otra reserva activa en esas fechas' })
    crearReserva(@Body() dto: CrearReservaInDto, @Req() peticion: PeticionAutenticada): Promise<ObtenerReservaOutDto> {
        return this.reservasService.crearReserva(dto, obtenerContextoAuditoria(peticion));
    }

    @Get('')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA, NombreRol.HUESPED))
    @ApiOperation({ summary: 'Listar reservas; un HUESPED solo ve las suyas (ADMIN, RECEPCIONISTA, HUESPED)' })
    obtenerReservas(@Query() filtros: FiltrarReservasInDto, @Req() peticion: PeticionAutenticada): Promise<ObtenerReservasOutDto> {
        return this.reservasService.obtenerReservas(filtros, peticion.user!);
    }

    @Get(':id')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA, NombreRol.HUESPED))
    @ApiOperation({ summary: 'Consultar una reserva con el detalle de sus noches (ADMIN, RECEPCIONISTA, HUESPED)' })
    @ApiResponse({ status: 404, description: 'La reserva no existe' })
    obtenerReserva(@Param('id', ParseIntPipe) id: number, @Req() peticion: PeticionAutenticada): Promise<ObtenerReservaOutDto> {
        return this.reservasService.obtenerReserva(id, peticion.user!);
    }

    @Put(':id')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA))
    @ApiOperation({ summary: 'Modificar habitación, fechas o huéspedes de una reserva pendiente o confirmada (ADMIN, RECEPCIONISTA)' })
    modificarReserva(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: ModificarReservaInDto,
        @Req() peticion: PeticionAutenticada,
    ): Promise<ObtenerReservaOutDto> {
        return this.reservasService.modificarReserva(id, dto, obtenerContextoAuditoria(peticion));
    }

    @Patch(':id/confirmar')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA))
    @ApiOperation({ summary: 'Confirmar una reserva pendiente (ADMIN, RECEPCIONISTA)' })
    confirmarReserva(@Param('id', ParseIntPipe) id: number, @Req() peticion: PeticionAutenticada): Promise<ObtenerReservaOutDto> {
        return this.reservasService.confirmarReserva(id, obtenerContextoAuditoria(peticion));
    }

    @Patch(':id/cancelar')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA, NombreRol.HUESPED))
    @ApiOperation({ summary: 'Cancelar una reserva; con menos de 48 horas de anticipación cobra la primera noche (ADMIN, RECEPCIONISTA, HUESPED)' })
    cancelarReserva(@Param('id', ParseIntPipe) id: number, @Req() peticion: PeticionAutenticada): Promise<ObtenerReservaOutDto> {
        return this.reservasService.cancelarReserva(id, obtenerContextoAuditoria(peticion));
    }
}
