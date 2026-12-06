import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, LessThanOrEqual, MoreThanOrEqual, Not, Repository } from 'typeorm';
import { TemporadasServiceInterface } from './temporadas-service.interface.js';
import { TemporadaEntity } from './temporada.entity.js';
import { SedeEntity } from '../sedes/sede.entity.js';
import { CrearTemporadaInDto } from './dto/crear-temporada-in-dto.js';
import { ActualizarTemporadaInDto } from './dto/actualizar-temporada-in-dto.js';
import { FiltrarTemporadasInDto } from './dto/filtrar-temporadas-in-dto.js';
import { ObtenerTemporadaOutDto } from './dto/obtener-temporada-out-dto.js';
import { ObtenerTemporadasOutDto } from './dto/obtener-temporadas-out-dto.js';
import { CLIENTE_AUDITORIA } from '../../compartido/auditoria/tokens.js';
import type { ClienteAuditoriaInterface } from '../../compartido/auditoria/cliente-auditoria.interface.js';
import { ContextoAuditoria } from '../../compartido/auditoria/interfaces/contexto-auditoria.interface.js';
import { AccionAuditoria } from '../../compartido/auditoria/enums/accion-auditoria.enum.js';

@Injectable()
export class TemporadasService implements TemporadasServiceInterface {

    constructor(
        @InjectRepository(TemporadaEntity)
        private readonly temporadaRepository: Repository<TemporadaEntity>,
        @InjectRepository(SedeEntity)
        private readonly sedeRepository: Repository<SedeEntity>,
        @Inject(CLIENTE_AUDITORIA)
        private readonly clienteAuditoria: ClienteAuditoriaInterface,
    ) {}

    async crearTemporada(crearTemporadaInDto: CrearTemporadaInDto, contexto: ContextoAuditoria): Promise<ObtenerTemporadaOutDto> {
        const sedeExiste = await this.sedeRepository.existsBy({ id: crearTemporadaInDto.sedeId });
        if (!sedeExiste) {
            throw new NotFoundException(`No existe la sede con id ${crearTemporadaInDto.sedeId}`);
        }
        await this.validarFechas(crearTemporadaInDto.sedeId, crearTemporadaInDto.fechaInicio, crearTemporadaInDto.fechaFin);

        const temporada = this.temporadaRepository.create(crearTemporadaInDto);
        const temporadaGuardada = await this.temporadaRepository.save(temporada);
        const estadoNuevo = this.mapearTemporada(temporadaGuardada);

        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.CREAR,
            entidad: 'Temporada',
            registroId: temporadaGuardada.id,
            estadoAnterior: null,
            estadoNuevo,
        });
        return estadoNuevo;
    }

    async obtenerTemporadas(filtros: FiltrarTemporadasInDto): Promise<ObtenerTemporadasOutDto> {
        const temporadas = await this.temporadaRepository.find({
            where: filtros.sedeId ? { sedeId: filtros.sedeId } : {},
            order: { sedeId: 'ASC', fechaInicio: 'ASC' },
        });
        const temporadasMapeadas: ObtenerTemporadaOutDto[] = [];
        for (const temporada of temporadas) {
            temporadasMapeadas.push(this.mapearTemporada(temporada));
        }
        return { temporadas: temporadasMapeadas };
    }

    async obtenerTemporada(temporadaId: number): Promise<ObtenerTemporadaOutDto> {
        const temporada = await this.buscarTemporada(temporadaId);
        return this.mapearTemporada(temporada);
    }

    async actualizarTemporada(temporadaId: number, actualizarTemporadaInDto: ActualizarTemporadaInDto, contexto: ContextoAuditoria): Promise<ObtenerTemporadaOutDto> {
        const temporada = await this.buscarTemporada(temporadaId);
        await this.validarFechas(temporada.sedeId, actualizarTemporadaInDto.fechaInicio, actualizarTemporadaInDto.fechaFin, temporadaId);
        const estadoAnterior = this.mapearTemporada(temporada);

        temporada.nombre = actualizarTemporadaInDto.nombre;
        temporada.fechaInicio = actualizarTemporadaInDto.fechaInicio;
        temporada.fechaFin = actualizarTemporadaInDto.fechaFin;
        temporada.multiplicador = actualizarTemporadaInDto.multiplicador;
        const temporadaGuardada = await this.temporadaRepository.save(temporada);
        const estadoNuevo = this.mapearTemporada(temporadaGuardada);

        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.ACTUALIZAR,
            entidad: 'Temporada',
            registroId: temporadaId,
            estadoAnterior,
            estadoNuevo,
        });
        return estadoNuevo;
    }

    async eliminarTemporada(temporadaId: number, contexto: ContextoAuditoria): Promise<void> {
        const temporada = await this.buscarTemporada(temporadaId);
        const estadoAnterior = this.mapearTemporada(temporada);
        await this.temporadaRepository.delete({ id: temporadaId });

        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.ELIMINAR,
            entidad: 'Temporada',
            registroId: temporadaId,
            estadoAnterior,
            estadoNuevo: null,
        });
    }

    private async validarFechas(sedeId: number, fechaInicio: string, fechaFin: string, idActual?: number): Promise<void> {
        if (fechaFin < fechaInicio) {
            throw new BadRequestException('La fecha de fin no puede ser anterior a la fecha de inicio');
        }

        const condiciones: FindOptionsWhere<TemporadaEntity> = {
            sedeId,
            fechaInicio: LessThanOrEqual(fechaFin),
            fechaFin: MoreThanOrEqual(fechaInicio),
        };
        if (idActual) {
            condiciones.id = Not(idActual);
        }
        const temporadaCruzada = await this.temporadaRepository.findOneBy(condiciones);
        if (temporadaCruzada) {
            throw new ConflictException(`Las fechas se cruzan con la temporada "${temporadaCruzada.nombre}" de la misma sede`);
        }
    }

    private async buscarTemporada(temporadaId: number): Promise<TemporadaEntity> {
        const temporada = await this.temporadaRepository.findOneBy({ id: temporadaId });
        if (!temporada) {
            throw new NotFoundException(`No existe la temporada con id ${temporadaId}`);
        }
        return temporada;
    }

    private mapearTemporada(temporada: TemporadaEntity): ObtenerTemporadaOutDto {
        return {
            id: temporada.id,
            sedeId: temporada.sedeId,
            nombre: temporada.nombre,
            fechaInicio: temporada.fechaInicio,
            fechaFin: temporada.fechaFin,
            multiplicador: temporada.multiplicador,
        };
    }
}
