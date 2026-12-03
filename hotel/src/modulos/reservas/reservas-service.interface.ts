import { ContextoAuditoria } from '../../compartido/auditoria/interfaces/contexto-auditoria.interface.js';
import { JwtPayload } from '../../compartido/autenticacion/interfaces/jwt-payload.interface.js';
import { CrearReservaInDto } from './dto/crear-reserva-in-dto.js';
import { FiltrarReservasInDto } from './dto/filtrar-reservas-in-dto.js';
import { ModificarReservaInDto } from './dto/modificar-reserva-in-dto.js';
import { ObtenerReservaOutDto } from './dto/obtener-reserva-out-dto.js';
import { ObtenerReservasOutDto } from './dto/obtener-reservas-out-dto.js';

export interface ReservasServiceInterface {
    crearReserva(crearReservaInDto: CrearReservaInDto, contexto: ContextoAuditoria): Promise<ObtenerReservaOutDto>;
    obtenerReservas(filtros: FiltrarReservasInDto, usuarioSesion: JwtPayload): Promise<ObtenerReservasOutDto>;
    obtenerReserva(reservaId: number, usuarioSesion: JwtPayload): Promise<ObtenerReservaOutDto>;
    modificarReserva(reservaId: number, modificarReservaInDto: ModificarReservaInDto, contexto: ContextoAuditoria): Promise<ObtenerReservaOutDto>;
    confirmarReserva(reservaId: number, contexto: ContextoAuditoria): Promise<ObtenerReservaOutDto>;
    cancelarReserva(reservaId: number, contexto: ContextoAuditoria): Promise<ObtenerReservaOutDto>;
}
