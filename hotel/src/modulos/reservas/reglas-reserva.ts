import { EstadoReserva } from './enums/estado-reserva.enum.js';

export const ESTADOS_RESERVA_ACTIVOS = [EstadoReserva.PENDIENTE, EstadoReserva.CONFIRMADA, EstadoReserva.EN_CURSO];
export const ESTADOS_RESERVA_MODIFICABLES = [EstadoReserva.PENDIENTE, EstadoReserva.CONFIRMADA];
export const ESTADOS_RESERVA_OCUPAN_HABITACION = [EstadoReserva.CONFIRMADA, EstadoReserva.EN_CURSO, EstadoReserva.FINALIZADA];
export const HORA_CHECK_IN = '15:00:00';
export const HORAS_MINIMAS_CANCELACION_SIN_PENALIDAD = 48;
export const PORCENTAJE_IVA = 0.19;
