import { ConsumoEntity } from './consumo.entity.js';
import { ObtenerConsumoOutDto } from './dto/obtener-consumo-out-dto.js';

export function mapearConsumo(consumo: ConsumoEntity): ObtenerConsumoOutDto {
    return {
        id: consumo.id,
        reservaId: consumo.reservaId,
        tipo: consumo.tipo,
        descripcion: consumo.descripcion,
        cantidad: consumo.cantidad,
        valorUnitario: consumo.valorUnitario,
        valorTotal: consumo.valorTotal,
        fecha: consumo.fecha,
    };
}
