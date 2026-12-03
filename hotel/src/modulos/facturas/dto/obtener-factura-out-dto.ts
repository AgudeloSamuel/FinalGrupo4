import { ObtenerConsumoOutDto } from '../../estadias/dto/obtener-consumo-out-dto.js';

export class ObtenerFacturaOutDto {
    id: number;
    reservaId: number;
    sedeId: number;
    valorHabitacion: number;
    valorConsumos: number;
    subtotal: number;
    porcentajeIva: number;
    iva: number;
    total: number;
    fechaEmision: Date;
    consumos: ObtenerConsumoOutDto[];
}
