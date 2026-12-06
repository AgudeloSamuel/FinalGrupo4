import { PeticionAutenticada } from '../autenticacion/interfaces/jwt-payload.interface.js';
import { ContextoAuditoria } from './interfaces/contexto-auditoria.interface.js';

export function obtenerContextoAuditoria(peticion: PeticionAutenticada): ContextoAuditoria {
    const ipReenviada = peticion.headers['x-forwarded-for'];
    const ip = typeof ipReenviada === 'string' && ipReenviada.length > 0
        ? ipReenviada.split(',')[0].trim()
        : peticion.ip ?? 'desconocida';

    return {
        usuarioId: peticion.user!.usuarioId,
        usuario: peticion.user!.correo,
        rol: peticion.user!.rol,
        ip,
    };
}
