export class EstadiaEnCursoOutDto {
    reservaId: number;
    huespedId: number;
    huesped: string;
    documento: string;
    sedeId: number;
    sede: string;
    habitacionId: number;
    habitacion: string;
    fechaEntrada: string;
    fechaSalida: string;
    fechaCheckIn: Date | null;
}

export class ReporteHuespedesEnCursoOutDto {
    total: number;
    estadias: EstadiaEnCursoOutDto[];
}
