import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { UsuariosServiceInterface } from './usuarios-service.interface.js';
import { UsuarioEntity } from '../autenticacion/entidades/usuario.entity.js';
import { RolEntity } from '../autenticacion/entidades/rol.entity.js';
import { CambiarRolInDto } from './dto/cambiar-rol-in-dto.js';
import { FiltrarUsuariosInDto } from './dto/filtrar-usuarios-in-dto.js';
import { ObtenerUsuarioOutDto } from './dto/obtener-usuario-out-dto.js';
import { ObtenerUsuariosOutDto } from './dto/obtener-usuarios-out-dto.js';

@Injectable()
export class UsuariosService implements UsuariosServiceInterface {

    constructor(
        @InjectRepository(UsuarioEntity)
        private readonly usuarioRepository: Repository<UsuarioEntity>,
        @InjectRepository(RolEntity)
        private readonly rolRepository: Repository<RolEntity>,
    ) {}

    async obtenerUsuarios(filtros: FiltrarUsuariosInDto): Promise<ObtenerUsuariosOutDto> {
        const condiciones: FindOptionsWhere<UsuarioEntity> = {};
        if (filtros.activo !== undefined) {
            condiciones.activo = filtros.activo;
        }
        if (filtros.rol) {
            condiciones.rol = { nombre: filtros.rol };
        }

        const usuarios = await this.usuarioRepository.find({
            where: condiciones,
            relations: { rol: true },
            order: { id: 'ASC' },
        });

        const usuariosMapeados: ObtenerUsuarioOutDto[] = [];
        for (const usuario of usuarios) {
            usuariosMapeados.push(this.mapearUsuario(usuario));
        }
        return { usuarios: usuariosMapeados };
    }

    async obtenerUsuario(usuarioId: number): Promise<ObtenerUsuarioOutDto> {
        const usuario = await this.buscarUsuario(usuarioId);
        return this.mapearUsuario(usuario);
    }

    async cambiarRol(usuarioId: number, cambiarRolInDto: CambiarRolInDto, adminId: number): Promise<ObtenerUsuarioOutDto> {
        if (usuarioId === adminId) {
            throw new BadRequestException('Un administrador no puede cambiar su propio rol');
        }
        const usuario = await this.buscarUsuario(usuarioId);
        const rol = await this.rolRepository.findOneBy({ nombre: cambiarRolInDto.rol });
        if (!rol) {
            throw new NotFoundException(`El rol ${cambiarRolInDto.rol} no existe`);
        }
        usuario.rol = rol;
        const usuarioGuardado = await this.usuarioRepository.save(usuario);
        return this.mapearUsuario(usuarioGuardado);
    }

    async cambiarEstado(usuarioId: number, activo: boolean, adminId: number): Promise<ObtenerUsuarioOutDto> {
        if (usuarioId === adminId && !activo) {
            throw new BadRequestException('Un administrador no puede desactivarse a sí mismo');
        }
        const usuario = await this.buscarUsuario(usuarioId);
        usuario.activo = activo;
        const usuarioGuardado = await this.usuarioRepository.save(usuario);
        return this.mapearUsuario(usuarioGuardado);
    }

    private async buscarUsuario(usuarioId: number): Promise<UsuarioEntity> {
        const usuario = await this.usuarioRepository.findOne({
            where: { id: usuarioId },
            relations: { rol: true },
        });
        if (!usuario) {
            throw new NotFoundException(`No existe el usuario con id ${usuarioId}`);
        }
        return usuario;
    }

    private mapearUsuario(usuario: UsuarioEntity): ObtenerUsuarioOutDto {
        return {
            id: usuario.id,
            nombre: usuario.nombre,
            correo: usuario.correo,
            rol: usuario.rol.nombre,
            activo: usuario.activo,
            fechaCreacion: usuario.fechaCreacion,
        };
    }
}
