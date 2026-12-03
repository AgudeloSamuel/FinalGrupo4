import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { TiposHabitacionServiceInterface } from './tipos-habitacion-service.interface.js';
import { TipoHabitacionEntity } from './tipo-habitacion.entity.js';
import { HabitacionEntity } from '../habitaciones/habitacion.entity.js';
import { CrearTipoHabitacionInDto } from './dto/crear-tipo-habitacion-in-dto.js';
import { ActualizarTipoHabitacionInDto } from './dto/actualizar-tipo-habitacion-in-dto.js';
import { ObtenerTipoHabitacionOutDto } from './dto/obtener-tipo-habitacion-out-dto.js';
import { ObtenerTiposHabitacionOutDto } from './dto/obtener-tipos-habitacion-out-dto.js';
import { CLIENTE_AUDITORIA } from '../../compartido/auditoria/tokens.js';
import type { ClienteAuditoriaInterface } from '../../compartido/auditoria/cliente-auditoria.interface.js';
import { ContextoAuditoria } from '../../compartido/auditoria/interfaces/contexto-auditoria.interface.js';
import { AccionAuditoria } from '../../compartido/auditoria/enums/accion-auditoria.enum.js';

@Injectable()
export class TiposHabitacionService implements TiposHabitacionServiceInterface {

    constructor(
        @InjectRepository(TipoHabitacionEntity)
        private readonly tipoHabitacionRepository: Repository<TipoHabitacionEntity>,
        @InjectRepository(HabitacionEntity)
        private readonly habitacionRepository: Repository<HabitacionEntity>,
        @Inject(CLIENTE_AUDITORIA)
        private readonly clienteAuditoria: ClienteAuditoriaInterface,
    ) {}

    async crearTipoHabitacion(crearTipoHabitacionInDto: CrearTipoHabitacionInDto, contexto: ContextoAuditoria): Promise<ObtenerTipoHabitacionOutDto> {
        await this.validarNombreDisponible(crearTipoHabitacionInDto.nombre);
        const tipoHabitacion = this.tipoHabitacionRepository.create(crearTipoHabitacionInDto);
        const tipoGuardado = await this.tipoHabitacionRepository.save(tipoHabitacion);
        const estadoNuevo = this.mapearTipoHabitacion(tipoGuardado);

        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.CREAR,
            entidad: 'TipoHabitacion',
            registroId: tipoGuardado.id,
            estadoAnterior: null,
            estadoNuevo,
        });
        return estadoNuevo;
    }

    async obtenerTiposHabitacion(): Promise<ObtenerTiposHabitacionOutDto> {
        const tipos = await this.tipoHabitacionRepository.find({ order: { id: 'ASC' } });
        const tiposMapeados: ObtenerTipoHabitacionOutDto[] = [];
        for (const tipo of tipos) {
            tiposMapeados.push(this.mapearTipoHabitacion(tipo));
        }
        return { tiposHabitacion: tiposMapeados };
    }

    async obtenerTipoHabitacion(tipoHabitacionId: number): Promise<ObtenerTipoHabitacionOutDto> {
        const tipo = await this.buscarTipoHabitacion(tipoHabitacionId);
        return this.mapearTipoHabitacion(tipo);
    }

    async actualizarTipoHabitacion(tipoHabitacionId: number, actualizarTipoHabitacionInDto: ActualizarTipoHabitacionInDto, contexto: ContextoAuditoria): Promise<ObtenerTipoHabitacionOutDto> {
        const tipo = await this.buscarTipoHabitacion(tipoHabitacionId);
        await this.validarNombreDisponible(actualizarTipoHabitacionInDto.nombre, tipoHabitacionId);
        const estadoAnterior = this.mapearTipoHabitacion(tipo);

        tipo.nombre = actualizarTipoHabitacionInDto.nombre;
        tipo.capacidad = actualizarTipoHabitacionInDto.capacidad;
        tipo.precioBase = actualizarTipoHabitacionInDto.precioBase;
        const tipoGuardado = await this.tipoHabitacionRepository.save(tipo);
        const estadoNuevo = this.mapearTipoHabitacion(tipoGuardado);

        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.ACTUALIZAR,
            entidad: 'TipoHabitacion',
            registroId: tipoHabitacionId,
            estadoAnterior,
            estadoNuevo,
        });
        return estadoNuevo;
    }

    async eliminarTipoHabitacion(tipoHabitacionId: number, contexto: ContextoAuditoria): Promise<void> {
        const tipo = await this.buscarTipoHabitacion(tipoHabitacionId);
        const habitacionesConTipo = await this.habitacionRepository.countBy({ tipoHabitacionId });
        if (habitacionesConTipo > 0) {
            throw new ConflictException('No se puede eliminar el tipo de habitación porque hay habitaciones que lo usan');
        }
        const estadoAnterior = this.mapearTipoHabitacion(tipo);
        await this.tipoHabitacionRepository.delete({ id: tipoHabitacionId });

        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.ELIMINAR,
            entidad: 'TipoHabitacion',
            registroId: tipoHabitacionId,
            estadoAnterior,
            estadoNuevo: null,
        });
    }

    private async validarNombreDisponible(nombre: string, idActual?: number): Promise<void> {
        const existente = await this.tipoHabitacionRepository.findOneBy(
            idActual ? { nombre, id: Not(idActual) } : { nombre },
        );
        if (existente) {
            throw new ConflictException(`Ya existe un tipo de habitación llamado ${nombre}`);
        }
    }

    private async buscarTipoHabitacion(tipoHabitacionId: number): Promise<TipoHabitacionEntity> {
        const tipo = await this.tipoHabitacionRepository.findOneBy({ id: tipoHabitacionId });
        if (!tipo) {
            throw new NotFoundException(`No existe el tipo de habitación con id ${tipoHabitacionId}`);
        }
        return tipo;
    }

    private mapearTipoHabitacion(tipo: TipoHabitacionEntity): ObtenerTipoHabitacionOutDto {
        return {
            id: tipo.id,
            nombre: tipo.nombre,
            capacidad: tipo.capacidad,
            precioBase: tipo.precioBase,
        };
    }
}
