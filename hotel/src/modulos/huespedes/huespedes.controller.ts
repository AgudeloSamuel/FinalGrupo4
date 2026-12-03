import { Body, Controller, Get, Inject, Param, ParseIntPipe, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { HUESPEDES_SERVICE } from './tokens.js';
import type { HuespedesServiceInterface } from './huespedes-service.interface.js';
import { CrearHuespedInDto } from './dto/crear-huesped-in-dto.js';
import { ActualizarHuespedInDto } from './dto/actualizar-huesped-in-dto.js';
import { FiltrarHuespedesInDto } from './dto/filtrar-huespedes-in-dto.js';
import { ObtenerHuespedOutDto } from './dto/obtener-huesped-out-dto.js';
import { ObtenerHuespedesOutDto } from './dto/obtener-huespedes-out-dto.js';
import { AutenticacionJwtGuard } from '../../compartido/autenticacion/guards/autenticacion-jwt.guard.js';
import { RolesGuard } from '../../compartido/autenticacion/guards/roles.guard.js';
import { NombreRol } from '../../compartido/autenticacion/enums/nombre-rol.enum.js';
import type { PeticionAutenticada } from '../../compartido/autenticacion/interfaces/jwt-payload.interface.js';
import { obtenerContextoAuditoria } from '../../compartido/auditoria/obtener-contexto-auditoria.js';

@ApiTags('Huéspedes')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Falta el token o es inválido' })
@ApiResponse({ status: 403, description: 'El rol no tiene permiso o el huésped no es el dueño del perfil' })
@Controller('huespedes')
export class HuespedesController {
    constructor(
        @Inject(HUESPEDES_SERVICE)
        private readonly huespedesService: HuespedesServiceInterface,
    ) {}

    @Post('')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA, NombreRol.HUESPED))
    @ApiOperation({ summary: 'Registrar un huésped; si lo hace un HUESPED queda ligado a su usuario (ADMIN, RECEPCIONISTA, HUESPED)' })
    @ApiResponse({ status: 409, description: 'Documento repetido o el usuario ya tiene perfil' })
    crearHuesped(@Body() dto: CrearHuespedInDto, @Req() peticion: PeticionAutenticada): Promise<ObtenerHuespedOutDto> {
        return this.huespedesService.crearHuesped(dto, obtenerContextoAuditoria(peticion));
    }

    @Get('')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA))
    @ApiOperation({ summary: 'Listar huéspedes, opcionalmente por documento (ADMIN, RECEPCIONISTA)' })
    obtenerHuespedes(@Query() filtros: FiltrarHuespedesInDto): Promise<ObtenerHuespedesOutDto> {
        return this.huespedesService.obtenerHuespedes(filtros);
    }

    @Get('mi-perfil')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.HUESPED))
    @ApiOperation({ summary: 'Consultar el perfil de huésped del usuario autenticado (HUESPED)' })
    @ApiResponse({ status: 404, description: 'El usuario aún no registra su perfil' })
    obtenerMiPerfil(@Req() peticion: PeticionAutenticada): Promise<ObtenerHuespedOutDto> {
        return this.huespedesService.obtenerMiPerfil(peticion.user!.usuarioId);
    }

    @Get(':id')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA, NombreRol.HUESPED))
    @ApiOperation({ summary: 'Consultar un huésped; un HUESPED solo el suyo (ADMIN, RECEPCIONISTA, HUESPED)' })
    @ApiResponse({ status: 404, description: 'El huésped no existe' })
    obtenerHuesped(@Param('id', ParseIntPipe) id: number, @Req() peticion: PeticionAutenticada): Promise<ObtenerHuespedOutDto> {
        return this.huespedesService.obtenerHuesped(id, peticion.user!);
    }

    @Put(':id')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA, NombreRol.HUESPED))
    @ApiOperation({ summary: 'Actualizar un huésped; un HUESPED solo el suyo (ADMIN, RECEPCIONISTA, HUESPED)' })
    actualizarHuesped(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: ActualizarHuespedInDto,
        @Req() peticion: PeticionAutenticada,
    ): Promise<ObtenerHuespedOutDto> {
        return this.huespedesService.actualizarHuesped(id, dto, obtenerContextoAuditoria(peticion));
    }
}
