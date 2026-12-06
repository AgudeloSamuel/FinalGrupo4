import { ConflictException, Injectable, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import bcrypt from 'bcryptjs';
import { AutenticacionServiceInterface } from './autenticacion-service.interface.js';
import { UsuarioEntity } from './entidades/usuario.entity.js';
import { RolEntity } from './entidades/rol.entity.js';
import { NombreRol } from './enums/nombre-rol.enum.js';
import { RegistroInDto } from './dto/registro-in-dto.js';
import { RegistroOutDto } from './dto/registro-out-dto.js';
import { LoginInDto } from './dto/login-in-dto.js';
import { LoginOutDto } from './dto/login-out-dto.js';
import { JwtPayload } from './interfaces/jwt-payload.interface.js';

@Injectable()
export class AutenticacionService implements AutenticacionServiceInterface {

    constructor(
        @InjectRepository(UsuarioEntity)
        private readonly usuarioRepository: Repository<UsuarioEntity>,
        @InjectRepository(RolEntity)
        private readonly rolRepository: Repository<RolEntity>,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
    ) {}

    async registrar(registroInDto: RegistroInDto): Promise<RegistroOutDto> {
        const correo = registroInDto.correo.toLowerCase();
        const existe = await this.usuarioRepository.findOneBy({ correo });
        if (existe) {
            throw new ConflictException(`Ya existe un usuario con el correo ${correo}`);
        }

        const rolHuesped = await this.rolRepository.findOneBy({ nombre: NombreRol.HUESPED });
        if (!rolHuesped) {
            throw new InternalServerErrorException('No existe el rol HUESPED en la base de datos');
        }

        const contrasenaCifrada = await bcrypt.hash(registroInDto.contrasena, 10);
        const usuario = this.usuarioRepository.create({
            nombre: registroInDto.nombre,
            correo,
            contrasena: contrasenaCifrada,
            activo: true,
            rol: rolHuesped,
        });
        const usuarioGuardado = await this.usuarioRepository.save(usuario);

        const outDTO: RegistroOutDto = {
            id: usuarioGuardado.id,
            nombre: usuarioGuardado.nombre,
            correo: usuarioGuardado.correo,
            rol: usuarioGuardado.rol.nombre,
        };
        return outDTO;
    }

    async iniciarSesion(loginInDto: LoginInDto): Promise<LoginOutDto> {
        const usuario = await this.usuarioRepository.findOne({
            where: { correo: loginInDto.correo.toLowerCase() },
            relations: { rol: true },
        });

        if (!usuario || !usuario.activo) {
            throw new UnauthorizedException('Credenciales inválidas');
        }
        const contrasenaValida = await bcrypt.compare(loginInDto.contrasena, usuario.contrasena);
        if (!contrasenaValida) {
            throw new UnauthorizedException('Credenciales inválidas');
        }

        const payload: JwtPayload = {
            sub: String(usuario.id),
            usuarioId: usuario.id,
            correo: usuario.correo,
            rol: usuario.rol.nombre,
        };

        const outDTO: LoginOutDto = {
            tokenAcceso: await this.jwtService.signAsync(payload),
            tipoToken: 'Bearer',
            expiraEn: Number(this.configService.getOrThrow<string>('JWT_EXPIRES_IN')),
            rol: usuario.rol.nombre,
        };
        return outDTO;
    }
}
