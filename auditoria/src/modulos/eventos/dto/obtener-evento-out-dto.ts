export class ObtenerEventoOutDto {
    id: number;
    servicioOrigen: string;
    tipoEvento: string;
    accion: string;
    usuarioId: number | null;
    usuario: string | null;
    rol: string | null;
    metodo: string | null;
    ruta: string | null;
    codigoRespuesta: number | null;
    ip: string | null;
    entidad: string | null;
    registroId: string | null;
    estadoAnterior: Record<string, unknown> | null;
    estadoNuevo: Record<string, unknown> | null;
    fecha: Date;
}
