import { Controller, Get, Inject, Param, ParseIntPipe, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { FACTURAS_SERVICE } from './tokens.js';
import type { FacturasServiceInterface } from './facturas-service.interface.js';
import { FiltrarFacturasInDto } from './dto/filtrar-facturas-in-dto.js';
import { ObtenerFacturaOutDto } from './dto/obtener-factura-out-dto.js';
import { ObtenerFacturasOutDto } from './dto/obtener-facturas-out-dto.js';
import { AutenticacionJwtGuard } from '../../compartido/autenticacion/guards/autenticacion-jwt.guard.js';
import { RolesGuard } from '../../compartido/autenticacion/guards/roles.guard.js';
import { NombreRol } from '../../compartido/autenticacion/enums/nombre-rol.enum.js';
import type { PeticionAutenticada } from '../../compartido/autenticacion/interfaces/jwt-payload.interface.js';

@ApiTags('Facturas')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Falta el token o es inválido' })
@ApiResponse({ status: 403, description: 'El rol no tiene permiso o la factura no es del huésped' })
@Controller('facturas')
export class FacturasController {
    constructor(
        @Inject(FACTURAS_SERVICE)
        private readonly facturasService: FacturasServiceInterface,
    ) {}

    @Get('')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA))
    @ApiOperation({ summary: 'Listar facturas, opcionalmente por sede (ADMIN, RECEPCIONISTA)' })
    obtenerFacturas(@Query() filtros: FiltrarFacturasInDto): Promise<ObtenerFacturasOutDto> {
        return this.facturasService.obtenerFacturas(filtros);
    }

    @Get('reserva/:reservaId')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA, NombreRol.HUESPED))
    @ApiOperation({ summary: 'Consultar la factura de una reserva (ADMIN, RECEPCIONISTA, HUESPED)' })
    @ApiResponse({ status: 404, description: 'La reserva aún no tiene factura' })
    obtenerFacturaDeReserva(@Param('reservaId', ParseIntPipe) reservaId: number, @Req() peticion: PeticionAutenticada): Promise<ObtenerFacturaOutDto> {
        return this.facturasService.obtenerFacturaDeReserva(reservaId, peticion.user!);
    }

    @Get(':id')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA, NombreRol.HUESPED))
    @ApiOperation({ summary: 'Consultar una factura con sus consumos (ADMIN, RECEPCIONISTA, HUESPED)' })
    @ApiResponse({ status: 404, description: 'La factura no existe' })
    obtenerFactura(@Param('id', ParseIntPipe) id: number, @Req() peticion: PeticionAutenticada): Promise<ObtenerFacturaOutDto> {
        return this.facturasService.obtenerFactura(id, peticion.user!);
    }
}
