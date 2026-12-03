import { ReservaEntity } from './reserva.entity.js';
import { NocheReservaEntity } from './noche-reserva.entity.js';
import { ObtenerReservaOutDto } from './dto/obtener-reserva-out-dto.js';

export function mapearReserva(reserva: ReservaEntity, noches: NocheReservaEntity[]): ObtenerReservaOutDto {
    return {
        id: reserva.id,
        huespedId: reserva.huespedId,
        habitacionId: reserva.habitacionId,
        sedeId: reserva.sedeId,
        fechaEntrada: reserva.fechaEntrada,
        fechaSalida: reserva.fechaSalida,
        numeroHuespedes: reserva.numeroHuespedes,
        estado: reserva.estado,
        valorTotal: reserva.valorTotal,
        valorPenalidad: reserva.valorPenalidad,
        fechaCreacion: reserva.fechaCreacion,
        fechaCancelacion: reserva.fechaCancelacion,
        fechaCheckIn: reserva.fechaCheckIn,
        fechaCheckOut: reserva.fechaCheckOut,
        noches: noches
            .filter((noche) => noche.reservaId === reserva.id)
            .sort((a, b) => a.fecha.localeCompare(b.fecha))
            .map((noche) => ({
                fecha: noche.fecha,
                precioBase: noche.precioBase,
                multiplicador: noche.multiplicador,
                valor: noche.valor,
            })),
    };
}
