import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Not, Repository } from 'typeorm';
import { HabitacionesServiceInterface } from './habitaciones-service.interface.js';
import { HabitacionEntity } from './habitacion.entity.js';
import { EstadoHabitacion } from './enums/estado-habitacion.enum.js';
import { SedeEntity } from '../sedes/sede.entity.js';
import { TipoHabitacionEntity } from '../tipos-habitacion/tipo-habitacion.entity.js';
import { CrearHabitacionInDto } from './dto/crear-habitacion-in-dto.js';
import { ActualizarHabitacionInDto } from './dto/actualizar-habitacion-in-dto.js';
import { CambiarEstadoHabitacionInDto } from './dto/cambiar-estado-habitacion-in-dto.js';
import { FiltrarHabitacionesInDto } from './dto/filtrar-habitaciones-in-dto.js';
import { ObtenerHabitacionOutDto } from './dto/obtener-habitacion-out-dto.js';
import { ObtenerHabitacionesOutDto } from './dto/obtener-habitaciones-out-dto.js';
import { CLIENTE_AUDITORIA } from '../../compartido/auditoria/tokens.js';
import type { ClienteAuditoriaInterface } from '../../compartido/auditoria/cliente-auditoria.interface.js';
import { ContextoAuditoria } from '../../compartido/auditoria/interfaces/contexto-auditoria.interface.js';
import { AccionAuditoria } from '../../compartido/auditoria/enums/accion-auditoria.enum.js';

@Injectable()
export class HabitacionesService implements HabitacionesServiceInterface {

    constructor(
        @InjectRepository(HabitacionEntity)
        private readonly habitacionRepository: Repository<HabitacionEntity>,
        @InjectRepository(SedeEntity)
        private readonly sedeRepository: Repository<SedeEntity>,
        @InjectRepository(TipoHabitacionEntity)
        private readonly tipoHabitacionRepository: Repository<TipoHabitacionEntity>,
        @Inject(CLIENTE_AUDITORIA)
        private readonly clienteAuditoria: ClienteAuditoriaInterface,
    ) {}

    async crearHabitacion(crearHabitacionInDto: CrearHabitacionInDto, contexto: ContextoAuditoria): Promise<ObtenerHabitacionOutDto> {
        const sede = await this.sedeRepository.findOneBy({ id: crearHabitacionInDto.sedeId });
        if (!sede) {
            throw new NotFoundException(`No existe la sede con id ${crearHabitacionInDto.sedeId}`);
        }
        if (!sede.activa) {
            throw new ConflictException('No se pueden crear habitaciones en una sede inactiva');
        }
        await this.validarTipoHabitacion(crearHabitacionInDto.tipoHabitacionId);
        await this.validarNumeroDisponible(crearHabitacionInDto.sedeId, crearHabitacionInDto.numero);

        const habitacion = this.habitacionRepository.create({
            ...crearHabitacionInDto,
            estado: EstadoHabitacion.DISPONIBLE,
        });
        const habitacionGuardada = await this.habitacionRepository.save(habitacion);
        const estadoNuevo = this.mapearHabitacion(habitacionGuardada);

        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.CREAR,
            entidad: 'Habitacion',
            registroId: habitacionGuardada.id,
            estadoAnterior: null,
            estadoNuevo,
        });
        return estadoNuevo;
    }

    async obtenerHabitaciones(filtros: FiltrarHabitacionesInDto): Promise<ObtenerHabitacionesOutDto> {
        const condiciones: FindOptionsWhere<HabitacionEntity> = {};
        if (filtros.sedeId) {
            condiciones.sedeId = filtros.sedeId;
        }
        if (filtros.tipoHabitacionId) {
            condiciones.tipoHabitacionId = filtros.tipoHabitacionId;
        }
        if (filtros.estado) {
            condiciones.estado = filtros.estado;
        }

        const habitaciones = await this.habitacionRepository.find({
            where: condiciones,
            order: { sedeId: 'ASC', numero: 'ASC' },
        });
        const habitacionesMapeadas: ObtenerHabitacionOutDto[] = [];
        for (const habitacion of habitaciones) {
            habitacionesMapeadas.push(this.mapearHabitacion(habitacion));
        }
        return { habitaciones: habitacionesMapeadas };
    }

    async obtenerHabitacion(habitacionId: number): Promise<ObtenerHabitacionOutDto> {
        const habitacion = await this.buscarHabitacion(habitacionId);
        return this.mapearHabitacion(habitacion);
    }

    async actualizarHabitacion(habitacionId: number, actualizarHabitacionInDto: ActualizarHabitacionInDto, contexto: ContextoAuditoria): Promise<ObtenerHabitacionOutDto> {
        const habitacion = await this.buscarHabitacion(habitacionId);
        await this.validarTipoHabitacion(actualizarHabitacionInDto.tipoHabitacionId);
        await this.validarNumeroDisponible(habitacion.sedeId, actualizarHabitacionInDto.numero, habitacionId);
        const estadoAnterior = this.mapearHabitacion(habitacion);

        habitacion.tipoHabitacionId = actualizarHabitacionInDto.tipoHabitacionId;
        habitacion.numero = actualizarHabitacionInDto.numero;
        const habitacionGuardada = await this.habitacionRepository.save(habitacion);
        const estadoNuevo = this.mapearHabitacion(habitacionGuardada);

        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.ACTUALIZAR,
            entidad: 'Habitacion',
            registroId: habitacionId,
            estadoAnterior,
            estadoNuevo,
        });
        return estadoNuevo;
    }

    async cambiarEstadoHabitacion(habitacionId: number, cambiarEstadoHabitacionInDto: CambiarEstadoHabitacionInDto, contexto: ContextoAuditoria): Promise<ObtenerHabitacionOutDto> {
        const habitacion = await this.buscarHabitacion(habitacionId);
        const estadoAnterior = this.mapearHabitacion(habitacion);

        habitacion.estado = cambiarEstadoHabitacionInDto.estado;
        const habitacionGuardada = await this.habitacionRepository.save(habitacion);
        const estadoNuevo = this.mapearHabitacion(habitacionGuardada);

        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.ACTUALIZAR,
            entidad: 'Habitacion',
            registroId: habitacionId,
            estadoAnterior,
            estadoNuevo,
        });
        return estadoNuevo;
    }

    private async validarTipoHabitacion(tipoHabitacionId: number): Promise<void> {
        const existe = await this.tipoHabitacionRepository.existsBy({ id: tipoHabitacionId });
        if (!existe) {
            throw new NotFoundException(`No existe el tipo de habitación con id ${tipoHabitacionId}`);
        }
    }

    private async validarNumeroDisponible(sedeId: number, numero: string, idActual?: number): Promise<void> {
        const condiciones: FindOptionsWhere<HabitacionEntity> = { sedeId, numero };
        if (idActual) {
            condiciones.id = Not(idActual);
        }
        const existente = await this.habitacionRepository.findOneBy(condiciones);
        if (existente) {
            throw new ConflictException(`La sede ya tiene una habitación con el número ${numero}`);
        }
    }

    private async buscarHabitacion(habitacionId: number): Promise<HabitacionEntity> {
        const habitacion = await this.habitacionRepository.findOneBy({ id: habitacionId });
        if (!habitacion) {
            throw new NotFoundException(`No existe la habitación con id ${habitacionId}`);
        }
        return habitacion;
    }

    private mapearHabitacion(habitacion: HabitacionEntity): ObtenerHabitacionOutDto {
        return {
            id: habitacion.id,
            sedeId: habitacion.sedeId,
            tipoHabitacionId: habitacion.tipoHabitacionId,
            numero: habitacion.numero,
            estado: habitacion.estado,
        };
    }
}
