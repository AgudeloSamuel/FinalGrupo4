import { Body, Controller, Get, Inject, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ESTADIAS_SERVICE } from './tokens.js';
import type { EstadiasServiceInterface } from './estadias-service.interface.js';
import { RegistrarConsumoInDto } from './dto/registrar-consumo-in-dto.js';
import { ObtenerConsumoOutDto } from './dto/obtener-consumo-out-dto.js';
import { ObtenerConsumosOutDto } from './dto/obtener-consumos-out-dto.js';
import { ObtenerReservaOutDto } from '../reservas/dto/obtener-reserva-out-dto.js';
import { ObtenerFacturaOutDto } from '../facturas/dto/obtener-factura-out-dto.js';
import { AutenticacionJwtGuard } from '../../compartido/autenticacion/guards/autenticacion-jwt.guard.js';
import { RolesGuard } from '../../compartido/autenticacion/guards/roles.guard.js';
import { NombreRol } from '../../compartido/autenticacion/enums/nombre-rol.enum.js';
import type { PeticionAutenticada } from '../../compartido/autenticacion/interfaces/jwt-payload.interface.js';
import { obtenerContextoAuditoria } from '../../compartido/auditoria/obtener-contexto-auditoria.js';

@ApiTags('Estadías')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Falta el token o es inválido' })
@ApiResponse({ status: 403, description: 'El rol no tiene permiso' })
@ApiResponse({ status: 404, description: 'La reserva no existe' })
@Controller('reservas')
export class EstadiasController {
    constructor(
        @Inject(ESTADIAS_SERVICE)
        private readonly estadiasService: EstadiasServiceInterface,
    ) {}

    @Patch(':id/check-in')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA))
    @ApiOperation({ summary: 'Registrar el check-in: solo reservas confirmadas y el día de entrada (ADMIN, RECEPCIONISTA)' })
    @ApiResponse({ status: 409, description: 'La reserva no está confirmada o hoy no es el día de entrada' })
    realizarCheckIn(@Param('id', ParseIntPipe) id: number, @Req() peticion: PeticionAutenticada): Promise<ObtenerReservaOutDto> {
        return this.estadiasService.realizarCheckIn(id, obtenerContextoAuditoria(peticion));
    }

    @Post(':id/consumos')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA))
    @ApiOperation({ summary: 'Registrar un consumo durante la estadía (ADMIN, RECEPCIONISTA)' })
    @ApiResponse({ status: 409, description: 'La reserva no está en curso' })
    registrarConsumo(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: RegistrarConsumoInDto,
        @Req() peticion: PeticionAutenticada,
    ): Promise<ObtenerConsumoOutDto> {
        return this.estadiasService.registrarConsumo(id, dto, obtenerContextoAuditoria(peticion));
    }

    @Get(':id/consumos')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA, NombreRol.HUESPED))
    @ApiOperation({ summary: 'Listar los consumos de una reserva (ADMIN, RECEPCIONISTA, HUESPED)' })
    obtenerConsumos(@Param('id', ParseIntPipe) id: number, @Req() peticion: PeticionAutenticada): Promise<ObtenerConsumosOutDto> {
        return this.estadiasService.obtenerConsumos(id, peticion.user!);
    }

    @Patch(':id/check-out')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA))
    @ApiOperation({ summary: 'Registrar el check-out y generar la factura: habitación + consumos + 19% de IVA (ADMIN, RECEPCIONISTA)' })
    @ApiResponse({ status: 409, description: 'La reserva no está en curso' })
    realizarCheckOut(@Param('id', ParseIntPipe) id: number, @Req() peticion: PeticionAutenticada): Promise<ObtenerFacturaOutDto> {
        return this.estadiasService.realizarCheckOut(id, obtenerContextoAuditoria(peticion));
    }
}
