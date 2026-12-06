import { RangoFechasInDto } from './dto/rango-fechas-in-dto.js';
import { ReporteHuespedesEnCursoOutDto } from './dto/reporte-huespedes-en-curso-out-dto.js';
import { ReporteIngresosOutDto } from './dto/reporte-ingresos-out-dto.js';
import { ReporteOcupacionOutDto } from './dto/reporte-ocupacion-out-dto.js';
import { ReporteTasaCancelacionOutDto } from './dto/reporte-tasa-cancelacion-out-dto.js';

export interface ReportesServiceInterface {
    obtenerOcupacion(rango: RangoFechasInDto): Promise<ReporteOcupacionOutDto>;
    obtenerIngresos(rango: RangoFechasInDto): Promise<ReporteIngresosOutDto>;
    obtenerHuespedesEnCurso(): Promise<ReporteHuespedesEnCursoOutDto>;
    obtenerTasaCancelacion(rango: RangoFechasInDto): Promise<ReporteTasaCancelacionOutDto>;
}
