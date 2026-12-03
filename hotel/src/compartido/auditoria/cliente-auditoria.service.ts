import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClienteAuditoriaInterface } from './cliente-auditoria.interface.js';
import { CambioAuditoria } from './interfaces/cambio-auditoria.interface.js';

@Injectable()
export class ClienteAuditoriaService implements ClienteAuditoriaInterface {

    private readonly logger = new Logger(ClienteAuditoriaService.name);

    constructor(private readonly configService: ConfigService) {}

    registrarCambio(cambio: CambioAuditoria): void {
        const url = `${this.configService.getOrThrow<string>('AUDITORIA_URL')}/api/audit/eventos`;
        const evento = {
            servicioOrigen: 'HOTEL',
            tipoEvento: 'CAMBIO',
            accion: cambio.accion,
            usuarioId: cambio.contexto.usuarioId,
            usuario: cambio.contexto.usuario,
            rol: cambio.contexto.rol,
            ip: cambio.contexto.ip,
            entidad: cambio.entidad,
            registroId: String(cambio.registroId),
            estadoAnterior: cambio.estadoAnterior,
            estadoNuevo: cambio.estadoNuevo,
            fecha: new Date().toISOString(),
        };

        void fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-clave-interna': this.configService.getOrThrow<string>('AUDITORIA_CLAVE_INTERNA'),
            },
            body: JSON.stringify(evento),
            signal: AbortSignal.timeout(3000),
        })
            .then((respuesta) => {
                if (!respuesta.ok) {
                    this.logger.warn(`Auditoría rechazó el evento con código ${respuesta.status}`);
                }
            })
            .catch((error: Error) => {
                this.logger.warn(`No se pudo registrar el evento en Auditoría: ${error.message}`);
            });
    }
}
