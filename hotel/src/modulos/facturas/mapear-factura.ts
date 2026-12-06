import { FacturaEntity } from './factura.entity.js';
import { ConsumoEntity } from '../estadias/consumo.entity.js';
import { ObtenerFacturaOutDto } from './dto/obtener-factura-out-dto.js';
import { mapearConsumo } from '../estadias/mapear-consumo.js';
import { PORCENTAJE_IVA } from '../reservas/reglas-reserva.js';

export function mapearFactura(factura: FacturaEntity, consumos: ConsumoEntity[]): ObtenerFacturaOutDto {
    return {
        id: factura.id,
        reservaId: factura.reservaId,
        sedeId: factura.sedeId,
        valorHabitacion: factura.valorHabitacion,
        valorConsumos: factura.valorConsumos,
        subtotal: factura.subtotal,
        porcentajeIva: PORCENTAJE_IVA * 100,
        iva: factura.iva,
        total: factura.total,
        fechaEmision: factura.fechaEmision,
        consumos: consumos
            .filter((consumo) => consumo.reservaId === factura.reservaId)
            .map((consumo) => mapearConsumo(consumo)),
    };
}
