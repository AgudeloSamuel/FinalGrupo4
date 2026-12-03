import { Module } from '@nestjs/common';
import { MysqlModule } from './compartido/infraestructura/mysql/mysql.module.js';
import { AutenticacionModule } from './compartido/autenticacion/autenticacion.module.js';
import { AuditoriaModule } from './compartido/auditoria/auditoria.module.js';

@Module({
    imports: [
        MysqlModule,
        AutenticacionModule,
        AuditoriaModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule {}
