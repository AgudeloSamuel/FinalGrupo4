import { Module } from '@nestjs/common';
import { MysqlModule } from './compartido/infraestructura/mysql/mysql.module.js';
import { AutenticacionModule } from './modulos/autenticacion/autenticacion.module.js';
import { UsuariosModule } from './modulos/usuarios/usuarios.module.js';

@Module({
    imports: [MysqlModule, AutenticacionModule, UsuariosModule],
    controllers: [],
    providers: [],
})
export class AppModule {}
