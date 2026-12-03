import { ContextoAuditoria } from '../../compartido/auditoria/interfaces/contexto-auditoria.interface.js';
import { JwtPayload } from '../../compartido/autenticacion/interfaces/jwt-payload.interface.js';
import { ActualizarHuespedInDto } from './dto/actualizar-huesped-in-dto.js';
import { CrearHuespedInDto } from './dto/crear-huesped-in-dto.js';
import { FiltrarHuespedesInDto } from './dto/filtrar-huespedes-in-dto.js';
import { ObtenerHuespedOutDto } from './dto/obtener-huesped-out-dto.js';
import { ObtenerHuespedesOutDto } from './dto/obtener-huespedes-out-dto.js';

export interface HuespedesServiceInterface {
    crearHuesped(crearHuespedInDto: CrearHuespedInDto, contexto: ContextoAuditoria): Promise<ObtenerHuespedOutDto>;
    obtenerHuespedes(filtros: FiltrarHuespedesInDto): Promise<ObtenerHuespedesOutDto>;
    obtenerMiPerfil(usuarioId: number): Promise<ObtenerHuespedOutDto>;
    obtenerHuesped(huespedId: number, usuarioSesion: JwtPayload): Promise<ObtenerHuespedOutDto>;
    actualizarHuesped(huespedId: number, actualizarHuespedInDto: ActualizarHuespedInDto, contexto: ContextoAuditoria): Promise<ObtenerHuespedOutDto>;
}
