const ZONA_HORARIA = 'America/Bogota';
const DESFASE_HORARIO = '-05:00';

export function obtenerFechaHoy(): string {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: ZONA_HORARIA,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(new Date());
}

export function sumarDias(fecha: string, dias: number): string {
    const resultado = new Date(`${fecha}T00:00:00.000Z`);
    resultado.setUTCDate(resultado.getUTCDate() + dias);
    return resultado.toISOString().slice(0, 10);
}

export function listarFechas(desde: string, hastaExclusivo: string): string[] {
    const fechas: string[] = [];
    for (let fecha = desde; fecha < hastaExclusivo; fecha = sumarDias(fecha, 1)) {
        fechas.push(fecha);
    }
    return fechas;
}

export function crearMomento(fecha: string, hora: string): Date {
    return new Date(`${fecha}T${hora}${DESFASE_HORARIO}`);
}
