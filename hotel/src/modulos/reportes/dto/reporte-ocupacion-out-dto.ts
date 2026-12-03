export class OcupacionSedeOutDto {
    sedeId: number;
    sede: string;
    habitaciones: number;
    nochesDisponibles: number;
    nochesOcupadas: number;
    porcentajeOcupacion: number;
}

export class ReporteOcupacionOutDto {
    desde: string;
    hasta: string;
    nochesDelRango: number;
    sedes: OcupacionSedeOutDto[];
}
