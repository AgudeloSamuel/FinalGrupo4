import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsuariosController } from './usuarios.controller.js';
import { UsuariosService } from './usuarios.service.js';
import { USUARIOS_SERVICE } from './tokens.js';
import { UsuarioEntity } from '../autenticacion/entidades/usuario.entity.js';
import { RolEntity } from '../autenticacion/entidades/rol.entity.js';

@Module({
    imports: [TypeOrmModule.forFeature([UsuarioEntity, RolEntity])],
    providers: [
        {
            provide: USUARIOS_SERVICE,
            useClass: UsuariosService,
        },
    ],
    controllers: [UsuariosController],
})
export class UsuariosModule {}
