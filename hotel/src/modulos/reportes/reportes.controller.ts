import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { REPORTES_SERVICE } from './tokens.js';
import type { ReportesServiceInterface } from './reportes-service.interface.js';
import { RangoFechasInDto } from './dto/rango-fechas-in-dto.js';
import { ReporteOcupacionOutDto } from './dto/reporte-ocupacion-out-dto.js';
import { ReporteIngresosOutDto } from './dto/reporte-ingresos-out-dto.js';
import { ReporteHuespedesEnCursoOutDto } from './dto/reporte-huespedes-en-curso-out-dto.js';
import { ReporteTasaCancelacionOutDto } from './dto/reporte-tasa-cancelacion-out-dto.js';
import { AutenticacionJwtGuard } from '../../compartido/autenticacion/guards/autenticacion-jwt.guard.js';
import { RolesGuard } from '../../compartido/autenticacion/guards/roles.guard.js';
import { NombreRol } from '../../compartido/autenticacion/enums/nombre-rol.enum.js';

@ApiTags('Reportes')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Falta el token o es inválido' })
@ApiResponse({ status: 403, description: 'El rol no tiene permiso' })
@Controller('reportes')
export class ReportesController {
    constructor(
        @Inject(REPORTES_SERVICE)
        private readonly reportesService: ReportesServiceInterface,
    ) {}

    @Get('ocupacion')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
    @ApiOperation({ summary: 'Ocupación por sede en un rango de fechas: % de noches ocupadas (ADMIN)' })
    obtenerOcupacion(@Query() rango: RangoFechasInDto): Promise<ReporteOcupacionOutDto> {
        return this.reportesService.obtenerOcupacion(rango);
    }

    @Get('ingresos')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
    @ApiOperation({ summary: 'Ingresos por sede separando habitaciones, consumos y penalidades (ADMIN)' })
    obtenerIngresos(@Query() rango: RangoFechasInDto): Promise<ReporteIngresosOutDto> {
        return this.reportesService.obtenerIngresos(rango);
    }

    @Get('huespedes-en-curso')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN, NombreRol.RECEPCIONISTA))
    @ApiOperation({ summary: 'Huéspedes con estadía en curso (ADMIN, RECEPCIONISTA)' })
    obtenerHuespedesEnCurso(): Promise<ReporteHuespedesEnCursoOutDto> {
        return this.reportesService.obtenerHuespedesEnCurso();
    }

    @Get('tasa-cancelacion')
    @UseGuards(AutenticacionJwtGuard, new RolesGuard(NombreRol.ADMIN))
    @ApiOperation({ summary: 'Tasa de cancelación por sede de las reservas con entrada en el rango (ADMIN)' })
    obtenerTasaCancelacion(@Query() rango: RangoFechasInDto): Promise<ReporteTasaCancelacionOutDto> {
        return this.reportesService.obtenerTasaCancelacion(rango);
    }
}
