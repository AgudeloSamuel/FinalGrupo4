import { JwtPayload } from '../../compartido/autenticacion/interfaces/jwt-payload.interface.js';
import { FiltrarFacturasInDto } from './dto/filtrar-facturas-in-dto.js';
import { ObtenerFacturaOutDto } from './dto/obtener-factura-out-dto.js';
import { ObtenerFacturasOutDto } from './dto/obtener-facturas-out-dto.js';

export interface FacturasServiceInterface {
    obtenerFacturas(filtros: FiltrarFacturasInDto): Promise<ObtenerFacturasOutDto>;
    obtenerFactura(facturaId: number, usuarioSesion: JwtPayload): Promise<ObtenerFacturaOutDto>;
    obtenerFacturaDeReserva(reservaId: number, usuarioSesion: JwtPayload): Promise<ObtenerFacturaOutDto>;
}
