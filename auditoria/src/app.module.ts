import { Module } from '@nestjs/common';
import { MysqlModule } from './compartido/infraestructura/mysql/mysql.module.js';
import { AutenticacionModule } from './compartido/autenticacion/autenticacion.module.js';
import { EventosModule } from './modulos/eventos/eventos.module.js';

@Module({
    imports: [MysqlModule, AutenticacionModule, EventosModule],
    controllers: [],
    providers: [],
})
export class AppModule {}
