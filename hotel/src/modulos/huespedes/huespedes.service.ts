import { ConflictException, ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Not, Repository } from 'typeorm';
import { HuespedesServiceInterface } from './huespedes-service.interface.js';
import { HuespedEntity } from './huesped.entity.js';
import { CrearHuespedInDto } from './dto/crear-huesped-in-dto.js';
import { ActualizarHuespedInDto } from './dto/actualizar-huesped-in-dto.js';
import { FiltrarHuespedesInDto } from './dto/filtrar-huespedes-in-dto.js';
import { ObtenerHuespedOutDto } from './dto/obtener-huesped-out-dto.js';
import { ObtenerHuespedesOutDto } from './dto/obtener-huespedes-out-dto.js';
import { NombreRol } from '../../compartido/autenticacion/enums/nombre-rol.enum.js';
import { JwtPayload } from '../../compartido/autenticacion/interfaces/jwt-payload.interface.js';
import { CLIENTE_AUDITORIA } from '../../compartido/auditoria/tokens.js';
import type { ClienteAuditoriaInterface } from '../../compartido/auditoria/cliente-auditoria.interface.js';
import { ContextoAuditoria } from '../../compartido/auditoria/interfaces/contexto-auditoria.interface.js';
import { AccionAuditoria } from '../../compartido/auditoria/enums/accion-auditoria.enum.js';

@Injectable()
export class HuespedesService implements HuespedesServiceInterface {

    constructor(
        @InjectRepository(HuespedEntity)
        private readonly huespedRepository: Repository<HuespedEntity>,
        @Inject(CLIENTE_AUDITORIA)
        private readonly clienteAuditoria: ClienteAuditoriaInterface,
    ) {}

    async crearHuesped(crearHuespedInDto: CrearHuespedInDto, contexto: ContextoAuditoria): Promise<ObtenerHuespedOutDto> {
        const usuarioId = contexto.rol === NombreRol.HUESPED
            ? contexto.usuarioId
            : crearHuespedInDto.usuarioId ?? null;

        if (usuarioId !== null) {
            const perfilExistente = await this.huespedRepository.existsBy({ usuarioId });
            if (perfilExistente) {
                throw new ConflictException(`El usuario ${usuarioId} ya tiene un perfil de huésped`);
            }
        }
        await this.validarDocumentoDisponible(crearHuespedInDto.documento);

        const huesped = this.huespedRepository.create({
            usuarioId,
            documento: crearHuespedInDto.documento,
            nombre: crearHuespedInDto.nombre,
            correo: crearHuespedInDto.correo.toLowerCase(),
            telefono: crearHuespedInDto.telefono,
        });
        const huespedGuardado = await this.huespedRepository.save(huesped);
        const estadoNuevo = this.mapearHuesped(huespedGuardado);

        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.CREAR,
            entidad: 'Huesped',
            registroId: huespedGuardado.id,
            estadoAnterior: null,
            estadoNuevo,
        });
        return estadoNuevo;
    }

    async obtenerHuespedes(filtros: FiltrarHuespedesInDto): Promise<ObtenerHuespedesOutDto> {
        const huespedes = await this.huespedRepository.find({
            where: filtros.documento ? { documento: filtros.documento } : {},
            order: { id: 'ASC' },
        });
        const huespedesMapeados: ObtenerHuespedOutDto[] = [];
        for (const huesped of huespedes) {
            huespedesMapeados.push(this.mapearHuesped(huesped));
        }
        return { huespedes: huespedesMapeados };
    }

    async obtenerMiPerfil(usuarioId: number): Promise<ObtenerHuespedOutDto> {
        const huesped = await this.huespedRepository.findOneBy({ usuarioId });
        if (!huesped) {
            throw new NotFoundException('Todavía no has registrado tu perfil de huésped');
        }
        return this.mapearHuesped(huesped);
    }

    async obtenerHuesped(huespedId: number, usuarioSesion: JwtPayload): Promise<ObtenerHuespedOutDto> {
        const huesped = await this.buscarHuesped(huespedId);
        this.validarPropietario(huesped, usuarioSesion.usuarioId, usuarioSesion.rol);
        return this.mapearHuesped(huesped);
    }

    async actualizarHuesped(huespedId: number, actualizarHuespedInDto: ActualizarHuespedInDto, contexto: ContextoAuditoria): Promise<ObtenerHuespedOutDto> {
        const huesped = await this.buscarHuesped(huespedId);
        this.validarPropietario(huesped, contexto.usuarioId, contexto.rol);
        await this.validarDocumentoDisponible(actualizarHuespedInDto.documento, huespedId);
        const estadoAnterior = this.mapearHuesped(huesped);

        huesped.documento = actualizarHuespedInDto.documento;
        huesped.nombre = actualizarHuespedInDto.nombre;
        huesped.correo = actualizarHuespedInDto.correo.toLowerCase();
        huesped.telefono = actualizarHuespedInDto.telefono;
        const huespedGuardado = await this.huespedRepository.save(huesped);
        const estadoNuevo = this.mapearHuesped(huespedGuardado);

        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.ACTUALIZAR,
            entidad: 'Huesped',
            registroId: huespedId,
            estadoAnterior,
            estadoNuevo,
        });
        return estadoNuevo;
    }

    private validarPropietario(huesped: HuespedEntity, usuarioId: number, rol: string): void {
        if (rol === NombreRol.HUESPED && huesped.usuarioId !== usuarioId) {
            throw new ForbiddenException('Un huésped solo puede consultar o modificar su propio perfil');
        }
    }

    private async validarDocumentoDisponible(documento: string, idActual?: number): Promise<void> {
        const condiciones: FindOptionsWhere<HuespedEntity> = { documento };
        if (idActual) {
            condiciones.id = Not(idActual);
        }
        const existente = await this.huespedRepository.findOneBy(condiciones);
        if (existente) {
            throw new ConflictException(`Ya existe un huésped con el documento ${documento}`);
        }
    }

    private async buscarHuesped(huespedId: number): Promise<HuespedEntity> {
        const huesped = await this.huespedRepository.findOneBy({ id: huespedId });
        if (!huesped) {
            throw new NotFoundException(`No existe el huésped con id ${huespedId}`);
        }
        return huesped;
    }

    private mapearHuesped(huesped: HuespedEntity): ObtenerHuespedOutDto {
        return {
            id: huesped.id,
            usuarioId: huesped.usuarioId,
            documento: huesped.documento,
            nombre: huesped.nombre,
            correo: huesped.correo,
            telefono: huesped.telefono,
        };
    }
}
