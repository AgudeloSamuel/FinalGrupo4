import { Global, Module } from '@nestjs/common';
import { ClienteAuditoriaService } from './cliente-auditoria.service.js';
import { CLIENTE_AUDITORIA } from './tokens.js';

@Global()
@Module({
    providers: [
        {
            provide: CLIENTE_AUDITORIA,
            useClass: ClienteAuditoriaService,
        },
    ],
    exports: [CLIENTE_AUDITORIA],
})
export class AuditoriaModule {}
