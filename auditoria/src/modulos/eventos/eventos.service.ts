import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, FindOptionsWhere, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { EventosServiceInterface } from './eventos-service.interface.js';
import { EventoAuditoriaEntity } from './entidades/evento-auditoria.entity.js';
import { TipoEvento } from './enums/tipo-evento.enum.js';
import { FiltrarEventosInDto } from './dto/filtrar-eventos-in-dto.js';
import { HistorialRegistroOutDto } from './dto/historial-registro-out-dto.js';
import { ObtenerEventoOutDto } from './dto/obtener-evento-out-dto.js';
import { ObtenerEventosOutDto } from './dto/obtener-eventos-out-dto.js';
import { RegistrarEventoInDto } from './dto/registrar-evento-in-dto.js';
import { RegistrarEventoOutDto } from './dto/registrar-evento-out-dto.js';

@Injectable()
export class EventosService implements EventosServiceInterface {

    constructor(
        @InjectRepository(EventoAuditoriaEntity)
        private readonly eventoRepository: Repository<EventoAuditoriaEntity>,
    ) {}

    async registrarEvento(registrarEventoInDto: RegistrarEventoInDto): Promise<RegistrarEventoOutDto> {
        const evento = this.eventoRepository.create({
            servicioOrigen: registrarEventoInDto.servicioOrigen.toUpperCase(),
            tipoEvento: registrarEventoInDto.tipoEvento,
            accion: registrarEventoInDto.accion.toUpperCase(),
            usuarioId: registrarEventoInDto.usuarioId ?? null,
            usuario: registrarEventoInDto.usuario ?? null,
            rol: registrarEventoInDto.rol ?? null,
            metodo: registrarEventoInDto.metodo ?? null,
            ruta: registrarEventoInDto.ruta ?? null,
            codigoRespuesta: registrarEventoInDto.codigoRespuesta ?? null,
            ip: registrarEventoInDto.ip ?? null,
            entidad: registrarEventoInDto.entidad ?? null,
            registroId: registrarEventoInDto.registroId ?? null,
            estadoAnterior: registrarEventoInDto.estadoAnterior ?? null,
            estadoNuevo: registrarEventoInDto.estadoNuevo ?? null,
            fecha: registrarEventoInDto.fecha ? new Date(registrarEventoInDto.fecha) : new Date(),
        });
        const eventoGuardado = await this.eventoRepository.save(evento);
        return { id: eventoGuardado.id, fecha: eventoGuardado.fecha };
    }

    async obtenerEventos(filtros: FiltrarEventosInDto): Promise<ObtenerEventosOutDto> {
        const condiciones: FindOptionsWhere<EventoAuditoriaEntity> = {};
        if (filtros.usuario) {
            condiciones.usuario = filtros.usuario;
        }
        if (filtros.servicio) {
            condiciones.servicioOrigen = filtros.servicio.toUpperCase();
        }
        if (filtros.tipoEvento) {
            condiciones.tipoEvento = filtros.tipoEvento;
        }
        if (filtros.accion) {
            condiciones.accion = filtros.accion.toUpperCase();
        }
        if (filtros.entidad) {
            condiciones.entidad = filtros.entidad;
        }

        const desde = filtros.desde ? this.convertirFecha(filtros.desde, false) : undefined;
        const hasta = filtros.hasta ? this.convertirFecha(filtros.hasta, true) : undefined;
        if (desde && hasta && desde > hasta) {
            throw new BadRequestException('La fecha desde no puede ser posterior a la fecha hasta');
        }
        if (desde && hasta) {
            condiciones.fecha = Between(desde, hasta);
        } else if (desde) {
            condiciones.fecha = MoreThanOrEqual(desde);
        } else if (hasta) {
            condiciones.fecha = LessThanOrEqual(hasta);
        }

        const eventos = await this.eventoRepository.find({
            where: condiciones,
            order: { fecha: 'DESC', id: 'DESC' },
        });

        const eventosMapeados: ObtenerEventoOutDto[] = [];
        for (const evento of eventos) {
            eventosMapeados.push(this.mapearEvento(evento));
        }
        return { total: eventosMapeados.length, eventos: eventosMapeados };
    }

    async obtenerHistorialRegistro(entidad: string, registroId: string): Promise<HistorialRegistroOutDto> {
        const eventos = await this.eventoRepository.find({
            where: { entidad, registroId, tipoEvento: TipoEvento.CAMBIO },
            order: { fecha: 'ASC', id: 'ASC' },
        });

        const cambios: ObtenerEventoOutDto[] = [];
        for (const evento of eventos) {
            cambios.push(this.mapearEvento(evento));
        }
        return { entidad, registroId, cambios };
    }

    private convertirFecha(valor: string, esFinDelDia: boolean): Date {
        if (valor.length === 10) {
            return new Date(`${valor}T${esFinDelDia ? '23:59:59.999' : '00:00:00.000'}`);
        }
        return new Date(valor);
    }

    private mapearEvento(evento: EventoAuditoriaEntity): ObtenerEventoOutDto {
        return {
            id: evento.id,
            servicioOrigen: evento.servicioOrigen,
            tipoEvento: evento.tipoEvento,
            accion: evento.accion,
            usuarioId: evento.usuarioId,
            usuario: evento.usuario,
            rol: evento.rol,
            metodo: evento.metodo,
            ruta: evento.ruta,
            codigoRespuesta: evento.codigoRespuesta,
            ip: evento.ip,
            entidad: evento.entidad,
            registroId: evento.registroId,
            estadoAnterior: evento.estadoAnterior,
            estadoNuevo: evento.estadoNuevo,
            fecha: evento.fecha,
        };
    }
}
