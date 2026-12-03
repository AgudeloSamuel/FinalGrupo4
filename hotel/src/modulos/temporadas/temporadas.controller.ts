import { Body, Controller, Delete, Get, HttpCode, Inject, Param, ParseIntPipe, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { TEMPORADAS_SERVICE } from './tokens.js';
import type { TemporadasServiceInterface } from './temporadas-service.interface.js';
import { CrearTemporadaInDto } from './dto/crear-temporada-in-dto.js';
import { ActualizarTemporadaInDto } from './dto/actualizar-temporada-in-dto.js';
import { FiltrarTemporadasInDto } from './dto/filtrar-temporadas-in-dto.js';
import { ObtenerTemporadaOutDto } from './dto/obtener-temporada-out-dto.js';
import { ObtenerTemporadasOutDto } from './dto/obtener-temporadas-out-dto.js';
import { AutenticacionJwtGuard } from '../../compartido/autenticacion/guards/autenticacion-jwt.guard.js';
import { RolesGuard } from '../../compartido/autenticacion/guards/roles.guard.js';
import { NombreRol } from '../../compartido/autenticacion/enums/nombre-rol.enum.js';
import type { PeticionAutenticada } from '../../compartido/autenticacion/interfaces/jwt-payload.interface.js';
import { obtenerContextoAuditoria } from '../../compartido/auditoria/obtener-contexto-auditoria.js';

@ApiTags('Temporadas')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Falta el token o es inválido' })
@ApiResponse({ status: 403, description: 'El rol no tiene permiso' })
@Controller('temporadas')
export class TemporadasController {
    constructor(
        @Inject(TEMPORADAS_SERVICE)
        private readonly temporadasService: TemporadasServiceInterface,
    ) {}

    @Post('')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
    @ApiOperation({ summary: 'Crear una temporada con multiplicador de precio para una sede (ADMIN)' })
    @ApiResponse({ status: 409, description: 'Las fechas se cruzan con otra temporada de la sede' })
    crearTemporada(@Body() dto: CrearTemporadaInDto, @Req() peticion: PeticionAutenticada): Promise<ObtenerTemporadaOutDto> {
        return this.temporadasService.crearTemporada(dto, obtenerContextoAuditoria(peticion));
    }

    @Get('')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA))
    @ApiOperation({ summary: 'Listar temporadas, opcionalmente por sede (ADMIN, RECEPCIONISTA)' })
    obtenerTemporadas(@Query() filtros: FiltrarTemporadasInDto): Promise<ObtenerTemporadasOutDto> {
        return this.temporadasService.obtenerTemporadas(filtros);
    }

    @Get(':id')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA))
    @ApiOperation({ summary: 'Consultar una temporada (ADMIN, RECEPCIONISTA)' })
    @ApiResponse({ status: 404, description: 'La temporada no existe' })
    obtenerTemporada(@Param('id', ParseIntPipe) id: number): Promise<ObtenerTemporadaOutDto> {
        return this.temporadasService.obtenerTemporada(id);
    }

    @Put(':id')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
    @ApiOperation({ summary: 'Actualizar una temporada (ADMIN)' })
    actualizarTemporada(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: ActualizarTemporadaInDto,
        @Req() peticion: PeticionAutenticada,
    ): Promise<ObtenerTemporadaOutDto> {
        return this.temporadasService.actualizarTemporada(id, dto, obtenerContextoAuditoria(peticion));
    }

    @Delete(':id')
    @HttpCode(204)
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
    @ApiOperation({ summary: 'Eliminar una temporada (ADMIN)' })
    async eliminarTemporada(@Param('id', ParseIntPipe) id: number, @Req() peticion: PeticionAutenticada): Promise<void> {
        await this.temporadasService.eliminarTemporada(id, obtenerContextoAuditoria(peticion));
    }
}
