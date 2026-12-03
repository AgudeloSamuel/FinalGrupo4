import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, LessThan, LessThanOrEqual, MoreThan, MoreThanOrEqual, Not, Repository } from 'typeorm';
import { ReservasServiceInterface } from './reservas-service.interface.js';
import { ReservaEntity } from './reserva.entity.js';
import { NocheReservaEntity } from './noche-reserva.entity.js';
import { EstadoReserva } from './enums/estado-reserva.enum.js';
import {
    ESTADOS_RESERVA_ACTIVOS,
    ESTADOS_RESERVA_MODIFICABLES,
    HORA_CHECK_IN,
    HORAS_MINIMAS_CANCELACION_SIN_PENALIDAD,
} from './reglas-reserva.js';
import { mapearReserva } from './mapear-reserva.js';
import { validarAccesoHuesped } from './acceso-reserva.js';
import { CrearReservaInDto } from './dto/crear-reserva-in-dto.js';
import { ModificarReservaInDto } from './dto/modificar-reserva-in-dto.js';
import { FiltrarReservasInDto } from './dto/filtrar-reservas-in-dto.js';
import { ObtenerReservaOutDto } from './dto/obtener-reserva-out-dto.js';
import { ObtenerReservasOutDto } from './dto/obtener-reservas-out-dto.js';
import { HabitacionEntity } from '../habitaciones/habitacion.entity.js';
import { EstadoHabitacion } from '../habitaciones/enums/estado-habitacion.enum.js';
import { TipoHabitacionEntity } from '../tipos-habitacion/tipo-habitacion.entity.js';
import { SedeEntity } from '../sedes/sede.entity.js';
import { TemporadaEntity } from '../temporadas/temporada.entity.js';
import { HuespedEntity } from '../huespedes/huesped.entity.js';
import { NombreRol } from '../../compartido/autenticacion/enums/nombre-rol.enum.js';
import { JwtPayload } from '../../compartido/autenticacion/interfaces/jwt-payload.interface.js';
import { CLIENTE_AUDITORIA } from '../../compartido/auditoria/tokens.js';
import type { ClienteAuditoriaInterface } from '../../compartido/auditoria/cliente-auditoria.interface.js';
import { ContextoAuditoria } from '../../compartido/auditoria/interfaces/contexto-auditoria.interface.js';
import { AccionAuditoria } from '../../compartido/auditoria/enums/accion-auditoria.enum.js';
import { crearMomento, listarFechas, obtenerFechaHoy, sumarDias } from '../../compartido/utilidades/fechas.js';
import { redondearDinero } from '../../compartido/utilidades/dinero.js';

interface CalculoReserva {
    habitacion: HabitacionEntity;
    noches: Omit<NocheReservaEntity, 'id' | 'reservaId'>[];
    valorTotal: number;
}

@Injectable()
export class ReservasService implements ReservasServiceInterface {

    constructor(
        @InjectRepository(ReservaEntity)
        private readonly reservaRepository: Repository<ReservaEntity>,
        @InjectRepository(NocheReservaEntity)
        private readonly nocheReservaRepository: Repository<NocheReservaEntity>,
        @InjectRepository(HabitacionEntity)
        private readonly habitacionRepository: Repository<HabitacionEntity>,
        @InjectRepository(TipoHabitacionEntity)
        private readonly tipoHabitacionRepository: Repository<TipoHabitacionEntity>,
        @InjectRepository(SedeEntity)
        private readonly sedeRepository: Repository<SedeEntity>,
        @InjectRepository(TemporadaEntity)
        private readonly temporadaRepository: Repository<TemporadaEntity>,
        @InjectRepository(HuespedEntity)
        private readonly huespedRepository: Repository<HuespedEntity>,
        @Inject(CLIENTE_AUDITORIA)
        private readonly clienteAuditoria: ClienteAuditoriaInterface,
    ) {}

    async crearReserva(crearReservaInDto: CrearReservaInDto, contexto: ContextoAuditoria): Promise<ObtenerReservaOutDto> {
        const huespedExiste = await this.huespedRepository.existsBy({ id: crearReservaInDto.huespedId });
        if (!huespedExiste) {
            throw new NotFoundException(`No existe el huésped con id ${crearReservaInDto.huespedId}`);
        }
        await validarAccesoHuesped(this.huespedRepository, crearReservaInDto.huespedId, contexto.usuarioId, contexto.rol);

        const calculo = await this.validarYCalcularReserva(
            crearReservaInDto.habitacionId,
            crearReservaInDto.fechaEntrada,
            crearReservaInDto.fechaSalida,
            crearReservaInDto.numeroHuespedes,
        );

        const reserva = this.reservaRepository.create({
            huespedId: crearReservaInDto.huespedId,
            habitacionId: calculo.habitacion.id,
            sedeId: calculo.habitacion.sedeId,
            fechaEntrada: crearReservaInDto.fechaEntrada,
            fechaSalida: crearReservaInDto.fechaSalida,
            numeroHuespedes: crearReservaInDto.numeroHuespedes,
            estado: EstadoReserva.PENDIENTE,
            valorTotal: calculo.valorTotal,
            valorPenalidad: 0,
            fechaCancelacion: null,
            fechaCheckIn: null,
            fechaCheckOut: null,
        });
        const reservaGuardada = await this.reservaRepository.save(reserva);
        const noches = await this.guardarNoches(reservaGuardada.id, calculo);
        const estadoNuevo = mapearReserva(reservaGuardada, noches);

        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.CREAR,
            entidad: 'Reserva',
            registroId: reservaGuardada.id,
            estadoAnterior: null,
            estadoNuevo,
        });
        return estadoNuevo;
    }

    async obtenerReservas(filtros: FiltrarReservasInDto, usuarioSesion: JwtPayload): Promise<ObtenerReservasOutDto> {
        const condiciones: FindOptionsWhere<ReservaEntity> = {};
        if (filtros.estado) {
            condiciones.estado = filtros.estado;
        }
        if (filtros.sedeId) {
            condiciones.sedeId = filtros.sedeId;
        }
        if (filtros.huespedId) {
            condiciones.huespedId = filtros.huespedId;
        }
        if (usuarioSesion.rol === NombreRol.HUESPED) {
            const perfil = await this.huespedRepository.findOneBy({ usuarioId: usuarioSesion.usuarioId });
            if (!perfil) {
                return { reservas: [] };
            }
            condiciones.huespedId = perfil.id;
        }

        const reservas = await this.reservaRepository.find({
            where: condiciones,
            order: { fechaEntrada: 'DESC', id: 'DESC' },
        });
        const noches = reservas.length > 0
            ? await this.nocheReservaRepository.findBy({ reservaId: In(reservas.map((reserva) => reserva.id)) })
            : [];

        return { reservas: reservas.map((reserva) => mapearReserva(reserva, noches)) };
    }

    async obtenerReserva(reservaId: number, usuarioSesion: JwtPayload): Promise<ObtenerReservaOutDto> {
        const reserva = await this.buscarReserva(reservaId);
        await validarAccesoHuesped(this.huespedRepository, reserva.huespedId, usuarioSesion.usuarioId, usuarioSesion.rol);
        const noches = await this.nocheReservaRepository.findBy({ reservaId });
        return mapearReserva(reserva, noches);
    }

    async modificarReserva(reservaId: number, modificarReservaInDto: ModificarReservaInDto, contexto: ContextoAuditoria): Promise<ObtenerReservaOutDto> {
        const reserva = await this.buscarReserva(reservaId);
        if (!ESTADOS_RESERVA_MODIFICABLES.includes(reserva.estado as EstadoReserva)) {
            throw new ConflictException(`Solo se pueden modificar reservas pendientes o confirmadas (estado actual: ${reserva.estado})`);
        }
        const nochesAnteriores = await this.nocheReservaRepository.findBy({ reservaId });
        const estadoAnterior = mapearReserva(reserva, nochesAnteriores);

        const calculo = await this.validarYCalcularReserva(
            modificarReservaInDto.habitacionId,
            modificarReservaInDto.fechaEntrada,
            modificarReservaInDto.fechaSalida,
            modificarReservaInDto.numeroHuespedes,
            reservaId,
        );

        reserva.habitacionId = calculo.habitacion.id;
        reserva.sedeId = calculo.habitacion.sedeId;
        reserva.fechaEntrada = modificarReservaInDto.fechaEntrada;
        reserva.fechaSalida = modificarReservaInDto.fechaSalida;
        reserva.numeroHuespedes = modificarReservaInDto.numeroHuespedes;
        reserva.valorTotal = calculo.valorTotal;
        const reservaGuardada = await this.reservaRepository.save(reserva);

        await this.nocheReservaRepository.delete({ reservaId });
        const noches = await this.guardarNoches(reservaId, calculo);
        const estadoNuevo = mapearReserva(reservaGuardada, noches);

        this.registrarActualizacion(contexto, reservaId, estadoAnterior, estadoNuevo);
        return estadoNuevo;
    }

    async confirmarReserva(reservaId: number, contexto: ContextoAuditoria): Promise<ObtenerReservaOutDto> {
        const reserva = await this.buscarReserva(reservaId);
        if (reserva.estado !== EstadoReserva.PENDIENTE) {
            throw new ConflictException(`Solo se pueden confirmar reservas pendientes (estado actual: ${reserva.estado})`);
        }
        const noches = await this.nocheReservaRepository.findBy({ reservaId });
        const estadoAnterior = mapearReserva(reserva, noches);

        reserva.estado = EstadoReserva.CONFIRMADA;
        const reservaGuardada = await this.reservaRepository.save(reserva);
        const estadoNuevo = mapearReserva(reservaGuardada, noches);

        this.registrarActualizacion(contexto, reservaId, estadoAnterior, estadoNuevo);
        return estadoNuevo;
    }

    async cancelarReserva(reservaId: number, contexto: ContextoAuditoria): Promise<ObtenerReservaOutDto> {
        const reserva = await this.buscarReserva(reservaId);
        await validarAccesoHuesped(this.huespedRepository, reserva.huespedId, contexto.usuarioId, contexto.rol);
        if (!ESTADOS_RESERVA_MODIFICABLES.includes(reserva.estado as EstadoReserva)) {
            throw new ConflictException(`Solo se pueden cancelar reservas pendientes o confirmadas (estado actual: ${reserva.estado})`);
        }
        const noches = await this.nocheReservaRepository.findBy({ reservaId });
        const estadoAnterior = mapearReserva(reserva, noches);

        const momentoCheckIn = crearMomento(reserva.fechaEntrada, HORA_CHECK_IN);
        const horasDeAnticipacion = (momentoCheckIn.getTime() - Date.now()) / (1000 * 60 * 60);
        const primeraNoche = [...noches].sort((a, b) => a.fecha.localeCompare(b.fecha))[0];

        reserva.estado = EstadoReserva.CANCELADA;
        reserva.fechaCancelacion = new Date();
        reserva.valorPenalidad = horasDeAnticipacion < HORAS_MINIMAS_CANCELACION_SIN_PENALIDAD
            ? primeraNoche.valor
            : 0;
        const reservaGuardada = await this.reservaRepository.save(reserva);
        const estadoNuevo = mapearReserva(reservaGuardada, noches);

        this.registrarActualizacion(contexto, reservaId, estadoAnterior, estadoNuevo);
        return estadoNuevo;
    }

    private async validarYCalcularReserva(
        habitacionId: number,
        fechaEntrada: string,
        fechaSalida: string,
        numeroHuespedes: number,
        reservaIdActual?: number,
    ): Promise<CalculoReserva> {
        if (fechaSalida <= fechaEntrada) {
            throw new BadRequestException('La fecha de salida debe ser posterior a la fecha de entrada');
        }
        if (fechaEntrada < obtenerFechaHoy()) {
            throw new BadRequestException('La fecha de entrada no puede estar en el pasado');
        }

        const habitacion = await this.habitacionRepository.findOneBy({ id: habitacionId });
        if (!habitacion) {
            throw new NotFoundException(`No existe la habitación con id ${habitacionId}`);
        }
        if (habitacion.estado !== EstadoHabitacion.DISPONIBLE) {
            throw new ConflictException(`La habitación ${habitacion.numero} está en estado ${habitacion.estado} y no se puede reservar`);
        }
        const sede = await this.sedeRepository.findOneBy({ id: habitacion.sedeId });
        if (!sede?.activa) {
            throw new ConflictException('La sede de la habitación está inactiva');
        }
        const tipoHabitacion = await this.tipoHabitacionRepository.findOneByOrFail({ id: habitacion.tipoHabitacionId });
        if (numeroHuespedes > tipoHabitacion.capacidad) {
            throw new BadRequestException(
                `La habitación ${habitacion.numero} es de tipo ${tipoHabitacion.nombre} y admite máximo ${tipoHabitacion.capacidad} huéspedes`,
            );
        }

        const condicionesCruce: FindOptionsWhere<ReservaEntity> = {
            habitacionId,
            estado: In(ESTADOS_RESERVA_ACTIVOS),
            fechaEntrada: LessThan(fechaSalida),
            fechaSalida: MoreThan(fechaEntrada),
        };
        if (reservaIdActual) {
            condicionesCruce.id = Not(reservaIdActual);
        }
        const reservaCruzada = await this.reservaRepository.findOneBy(condicionesCruce);
        if (reservaCruzada) {
            throw new ConflictException(
                `La habitación ${habitacion.numero} ya tiene la reserva ${reservaCruzada.id} activa entre ${reservaCruzada.fechaEntrada} y ${reservaCruzada.fechaSalida}`,
            );
        }

        const temporadas = await this.temporadaRepository.findBy({
            sedeId: habitacion.sedeId,
            fechaInicio: LessThanOrEqual(sumarDias(fechaSalida, -1)),
            fechaFin: MoreThanOrEqual(fechaEntrada),
        });

        const noches = listarFechas(fechaEntrada, fechaSalida).map((fecha) => {
            const temporada = temporadas.find((posible) => posible.fechaInicio <= fecha && posible.fechaFin >= fecha);
            const multiplicador = temporada?.multiplicador ?? 1;
            return {
                fecha,
                precioBase: tipoHabitacion.precioBase,
                multiplicador,
                valor: redondearDinero(tipoHabitacion.precioBase * multiplicador),
            };
        });
        const valorTotal = redondearDinero(noches.reduce((suma, noche) => suma + noche.valor, 0));

        return { habitacion, noches, valorTotal };
    }

    private async guardarNoches(reservaId: number, calculo: CalculoReserva): Promise<NocheReservaEntity[]> {
        const noches = calculo.noches.map((noche) => this.nocheReservaRepository.create({ ...noche, reservaId }));
        return this.nocheReservaRepository.save(noches);
    }

    private registrarActualizacion(contexto: ContextoAuditoria, reservaId: number, estadoAnterior: ObtenerReservaOutDto, estadoNuevo: ObtenerReservaOutDto): void {
        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.ACTUALIZAR,
            entidad: 'Reserva',
            registroId: reservaId,
            estadoAnterior,
            estadoNuevo,
        });
    }

    private async buscarReserva(reservaId: number): Promise<ReservaEntity> {
        const reserva = await this.reservaRepository.findOneBy({ id: reservaId });
        if (!reserva) {
            throw new NotFoundException(`No existe la reserva con id ${reservaId}`);
        }
        return reserva;
    }
}
