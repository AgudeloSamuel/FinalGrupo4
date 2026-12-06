import { ObtenerNocheReservaOutDto } from './obtener-noche-reserva-out-dto.js';

export class ObtenerReservaOutDto {
    id: number;
    huespedId: number;
    habitacionId: number;
    sedeId: number;
    fechaEntrada: string;
    fechaSalida: string;
    numeroHuespedes: number;
    estado: string;
    valorTotal: number;
    valorPenalidad: number;
    fechaCreacion: Date;
    fechaCancelacion: Date | null;
    fechaCheckIn: Date | null;
    fechaCheckOut: Date | null;
    noches: ObtenerNocheReservaOutDto[];
}
