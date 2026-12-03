import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AutenticacionController } from './autenticacion.controller.js';
import { AutenticacionService } from './autenticacion.service.js';
import { AUTENTICACION_SERVICE } from './tokens.js';
import { UsuarioEntity } from './entidades/usuario.entity.js';
import { RolEntity } from './entidades/rol.entity.js';

@Module({
    imports: [
        TypeOrmModule.forFeature([UsuarioEntity, RolEntity]),
        JwtModule.registerAsync({
            global: true,
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                secret: config.getOrThrow<string>('JWT_SECRET'),
                signOptions: {
                    expiresIn: Number(config.getOrThrow<string>('JWT_EXPIRES_IN')),
                },
            }),
        }),
    ],
    providers: [
        {
            provide: AUTENTICACION_SERVICE,
            useClass: AutenticacionService,
        },
    ],
    controllers: [AutenticacionController],
})
export class AutenticacionModule {}
