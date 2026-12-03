import { ContextoAuditoria } from '../../compartido/auditoria/interfaces/contexto-auditoria.interface.js';
import { ActualizarTemporadaInDto } from './dto/actualizar-temporada-in-dto.js';
import { CrearTemporadaInDto } from './dto/crear-temporada-in-dto.js';
import { FiltrarTemporadasInDto } from './dto/filtrar-temporadas-in-dto.js';
import { ObtenerTemporadaOutDto } from './dto/obtener-temporada-out-dto.js';
import { ObtenerTemporadasOutDto } from './dto/obtener-temporadas-out-dto.js';

export interface TemporadasServiceInterface {
    crearTemporada(crearTemporadaInDto: CrearTemporadaInDto, contexto: ContextoAuditoria): Promise<ObtenerTemporadaOutDto>;
    obtenerTemporadas(filtros: FiltrarTemporadasInDto): Promise<ObtenerTemporadasOutDto>;
    obtenerTemporada(temporadaId: number): Promise<ObtenerTemporadaOutDto>;
    actualizarTemporada(temporadaId: number, actualizarTemporadaInDto: ActualizarTemporadaInDto, contexto: ContextoAuditoria): Promise<ObtenerTemporadaOutDto>;
    eliminarTemporada(temporadaId: number, contexto: ContextoAuditoria): Promise<void>;
}
