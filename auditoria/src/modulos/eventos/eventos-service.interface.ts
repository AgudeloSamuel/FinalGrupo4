import { FiltrarEventosInDto } from './dto/filtrar-eventos-in-dto.js';
import { HistorialRegistroOutDto } from './dto/historial-registro-out-dto.js';
import { ObtenerEventosOutDto } from './dto/obtener-eventos-out-dto.js';
import { RegistrarEventoInDto } from './dto/registrar-evento-in-dto.js';
import { RegistrarEventoOutDto } from './dto/registrar-evento-out-dto.js';

export interface EventosServiceInterface {
    registrarEvento(registrarEventoInDto: RegistrarEventoInDto): Promise<RegistrarEventoOutDto>;
    obtenerEventos(filtros: FiltrarEventosInDto): Promise<ObtenerEventosOutDto>;
    obtenerHistorialRegistro(entidad: string, registroId: string): Promise<HistorialRegistroOutDto>;
}
