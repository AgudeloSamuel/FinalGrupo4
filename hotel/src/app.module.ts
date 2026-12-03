import { Module } from '@nestjs/common';
import { MysqlModule } from './compartido/infraestructura/mysql/mysql.module.js';
import { AutenticacionModule } from './compartido/autenticacion/autenticacion.module.js';
import { AuditoriaModule } from './compartido/auditoria/auditoria.module.js';
import { SedesModule } from './modulos/sedes/sedes.module.js';
import { TemporadasModule } from './modulos/temporadas/temporadas.module.js';

@Module({
    imports: [
        MysqlModule,
        AutenticacionModule,
        AuditoriaModule,
        SedesModule,
        TemporadasModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule {}
