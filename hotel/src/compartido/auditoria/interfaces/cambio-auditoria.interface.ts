import { AccionAuditoria } from '../enums/accion-auditoria.enum.js';
import { ContextoAuditoria } from './contexto-auditoria.interface.js';

export interface CambioAuditoria {
    contexto: ContextoAuditoria;
    accion: AccionAuditoria;
    entidad: string;
    registroId: number;
    estadoAnterior: object | null;
    estadoNuevo: object | null;
}
