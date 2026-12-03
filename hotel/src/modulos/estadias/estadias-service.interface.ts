import { ContextoAuditoria } from '../../compartido/auditoria/interfaces/contexto-auditoria.interface.js';
import { JwtPayload } from '../../compartido/autenticacion/interfaces/jwt-payload.interface.js';
import { ObtenerReservaOutDto } from '../reservas/dto/obtener-reserva-out-dto.js';
import { ObtenerFacturaOutDto } from '../facturas/dto/obtener-factura-out-dto.js';
import { RegistrarConsumoInDto } from './dto/registrar-consumo-in-dto.js';
import { ObtenerConsumoOutDto } from './dto/obtener-consumo-out-dto.js';
import { ObtenerConsumosOutDto } from './dto/obtener-consumos-out-dto.js';

export interface EstadiasServiceInterface {
    realizarCheckIn(reservaId: number, contexto: ContextoAuditoria): Promise<ObtenerReservaOutDto>;
    registrarConsumo(reservaId: number, registrarConsumoInDto: RegistrarConsumoInDto, contexto: ContextoAuditoria): Promise<ObtenerConsumoOutDto>;
    obtenerConsumos(reservaId: number, usuarioSesion: JwtPayload): Promise<ObtenerConsumosOutDto>;
    realizarCheckOut(reservaId: number, contexto: ContextoAuditoria): Promise<ObtenerFacturaOutDto>;
}
