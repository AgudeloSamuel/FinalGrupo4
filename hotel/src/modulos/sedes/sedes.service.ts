import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SedesServiceInterface } from './sedes-service.interface.js';
import { SedeEntity } from './sede.entity.js';
import { CrearSedeInDto } from './dto/crear-sede-in-dto.js';
import { ActualizarSedeInDto } from './dto/actualizar-sede-in-dto.js';
import { ObtenerSedeOutDto } from './dto/obtener-sede-out-dto.js';
import { ObtenerSedesOutDto } from './dto/obtener-sedes-out-dto.js';
import { CLIENTE_AUDITORIA } from '../../compartido/auditoria/tokens.js';
import type { ClienteAuditoriaInterface } from '../../compartido/auditoria/cliente-auditoria.interface.js';
import { ContextoAuditoria } from '../../compartido/auditoria/interfaces/contexto-auditoria.interface.js';
import { AccionAuditoria } from '../../compartido/auditoria/enums/accion-auditoria.enum.js';

@Injectable()
export class SedesService implements SedesServiceInterface {

    constructor(
        @InjectRepository(SedeEntity)
        private readonly sedeRepository: Repository<SedeEntity>,
        @Inject(CLIENTE_AUDITORIA)
        private readonly clienteAuditoria: ClienteAuditoriaInterface,
    ) {}

    async crearSede(crearSedeInDto: CrearSedeInDto, contexto: ContextoAuditoria): Promise<ObtenerSedeOutDto> {
        const sede = this.sedeRepository.create({ ...crearSedeInDto, activa: true });
        const sedeGuardada = await this.sedeRepository.save(sede);
        const estadoNuevo = this.mapearSede(sedeGuardada);

        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.CREAR,
            entidad: 'Sede',
            registroId: sedeGuardada.id,
            estadoAnterior: null,
            estadoNuevo,
        });
        return estadoNuevo;
    }

    async obtenerSedes(): Promise<ObtenerSedesOutDto> {
        const sedes = await this.sedeRepository.find({ order: { id: 'ASC' } });
        const sedesMapeadas: ObtenerSedeOutDto[] = [];
        for (const sede of sedes) {
            sedesMapeadas.push(this.mapearSede(sede));
        }
        return { sedes: sedesMapeadas };
    }

    async obtenerSede(sedeId: number): Promise<ObtenerSedeOutDto> {
        const sede = await this.buscarSede(sedeId);
        return this.mapearSede(sede);
    }

    async actualizarSede(sedeId: number, actualizarSedeInDto: ActualizarSedeInDto, contexto: ContextoAuditoria): Promise<ObtenerSedeOutDto> {
        const sede = await this.buscarSede(sedeId);
        const estadoAnterior = this.mapearSede(sede);

        sede.nombre = actualizarSedeInDto.nombre;
        sede.ciudad = actualizarSedeInDto.ciudad;
        sede.direccion = actualizarSedeInDto.direccion;
        const sedeGuardada = await this.sedeRepository.save(sede);
        const estadoNuevo = this.mapearSede(sedeGuardada);

        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.ACTUALIZAR,
            entidad: 'Sede',
            registroId: sedeId,
            estadoAnterior,
            estadoNuevo,
        });
        return estadoNuevo;
    }

    async cambiarEstadoSede(sedeId: number, activa: boolean, contexto: ContextoAuditoria): Promise<ObtenerSedeOutDto> {
        const sede = await this.buscarSede(sedeId);
        const estadoAnterior = this.mapearSede(sede);

        sede.activa = activa;
        const sedeGuardada = await this.sedeRepository.save(sede);
        const estadoNuevo = this.mapearSede(sedeGuardada);

        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.ACTUALIZAR,
            entidad: 'Sede',
            registroId: sedeId,
            estadoAnterior,
            estadoNuevo,
        });
        return estadoNuevo;
    }

    private async buscarSede(sedeId: number): Promise<SedeEntity> {
        const sede = await this.sedeRepository.findOneBy({ id: sedeId });
        if (!sede) {
            throw new NotFoundException(`No existe la sede con id ${sedeId}`);
        }
        return sede;
    }

    private mapearSede(sede: SedeEntity): ObtenerSedeOutDto {
        return {
            id: sede.id,
            nombre: sede.nombre,
            ciudad: sede.ciudad,
            direccion: sede.direccion,
            activa: sede.activa,
        };
    }
}
