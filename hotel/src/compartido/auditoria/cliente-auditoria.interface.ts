import { CambioAuditoria } from './interfaces/cambio-auditoria.interface.js';

export interface ClienteAuditoriaInterface {
    registrarCambio(cambio: CambioAuditoria): void;
}
