export class CancelacionSedeOutDto {
    sedeId: number;
    sede: string;
    totalReservas: number;
    reservasCanceladas: number;
    tasaCancelacion: number;
}

export class ReporteTasaCancelacionOutDto {
    desde: string;
    hasta: string;
    sedes: CancelacionSedeOutDto[];
}
