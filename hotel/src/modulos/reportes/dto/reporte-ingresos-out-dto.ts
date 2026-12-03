export class IngresosSedeOutDto {
    sedeId: number;
    sede: string;
    facturas: number;
    ingresosHabitaciones: number;
    ingresosConsumos: number;
    ingresosPenalidades: number;
    totalIngresos: number;
    ivaFacturado: number;
}

export class ReporteIngresosOutDto {
    desde: string;
    hasta: string;
    sedes: IngresosSedeOutDto[];
}
