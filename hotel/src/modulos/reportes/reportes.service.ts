import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, In, LessThanOrEqual, MoreThan, Repository } from 'typeorm';
import { ReportesServiceInterface } from './reportes-service.interface.js';
import { RangoFechasInDto } from './dto/rango-fechas-in-dto.js';
import { ReporteOcupacionOutDto } from './dto/reporte-ocupacion-out-dto.js';
import { ReporteIngresosOutDto } from './dto/reporte-ingresos-out-dto.js';
import { ReporteHuespedesEnCursoOutDto } from './dto/reporte-huespedes-en-curso-out-dto.js';
import { ReporteTasaCancelacionOutDto } from './dto/reporte-tasa-cancelacion-out-dto.js';
import { SedeEntity } from '../sedes/sede.entity.js';
import { HabitacionEntity } from '../habitaciones/habitacion.entity.js';
import { HuespedEntity } from '../huespedes/huesped.entity.js';
import { ReservaEntity } from '../reservas/reserva.entity.js';
import { NocheReservaEntity } from '../reservas/noche-reserva.entity.js';
import { EstadoReserva } from '../reservas/enums/estado-reserva.enum.js';
import { ESTADOS_RESERVA_OCUPAN_HABITACION } from '../reservas/reglas-reserva.js';
import { FacturaEntity } from '../facturas/factura.entity.js';
import { crearMomento, listarFechas, sumarDias } from '../../compartido/utilidades/fechas.js';
import { redondearDinero } from '../../compartido/utilidades/dinero.js';

@Injectable()
export class ReportesService implements ReportesServiceInterface {

    constructor(
        @InjectRepository(SedeEntity)
        private readonly sedeRepository: Repository<SedeEntity>,
        @InjectRepository(HabitacionEntity)
        private readonly habitacionRepository: Repository<HabitacionEntity>,
        @InjectRepository(HuespedEntity)
        private readonly huespedRepository: Repository<HuespedEntity>,
        @InjectRepository(ReservaEntity)
        private readonly reservaRepository: Repository<ReservaEntity>,
        @InjectRepository(NocheReservaEntity)
        private readonly nocheReservaRepository: Repository<NocheReservaEntity>,
        @InjectRepository(FacturaEntity)
        private readonly facturaRepository: Repository<FacturaEntity>,
    ) {}

    async obtenerOcupacion(rango: RangoFechasInDto): Promise<ReporteOcupacionOutDto> {
        this.validarRango(rango);
        const sedes = await this.sedeRepository.find({ order: { id: 'ASC' } });
        const habitaciones = await this.habitacionRepository.find();
        const reservas = await this.reservaRepository.findBy({
            estado: In(ESTADOS_RESERVA_OCUPAN_HABITACION),
            fechaEntrada: LessThanOrEqual(rango.hasta),
            fechaSalida: MoreThan(rango.desde),
        });
        const noches = reservas.length > 0
            ? await this.nocheReservaRepository.findBy({
                reservaId: In(reservas.map((reserva) => reserva.id)),
                fecha: Between(rango.desde, rango.hasta),
            })
            : [];

        const sedePorReserva = new Map(reservas.map((reserva) => [reserva.id, reserva.sedeId]));
        const nochesDelRango = listarFechas(rango.desde, sumarDias(rango.hasta, 1)).length;

        return {
            desde: rango.desde,
            hasta: rango.hasta,
            nochesDelRango,
            sedes: sedes.map((sede) => {
                const cantidadHabitaciones = habitaciones.filter((habitacion) => habitacion.sedeId === sede.id).length;
                const nochesDisponibles = cantidadHabitaciones * nochesDelRango;
                const nochesOcupadas = noches.filter((noche) => sedePorReserva.get(noche.reservaId) === sede.id).length;
                return {
                    sedeId: sede.id,
                    sede: sede.nombre,
                    habitaciones: cantidadHabitaciones,
                    nochesDisponibles,
                    nochesOcupadas,
                    porcentajeOcupacion: this.calcularPorcentaje(nochesOcupadas, nochesDisponibles),
                };
            }),
        };
    }

    async obtenerIngresos(rango: RangoFechasInDto): Promise<ReporteIngresosOutDto> {
        this.validarRango(rango);
        const periodo = Between(crearMomento(rango.desde, '00:00:00'), crearMomento(rango.hasta, '23:59:59.999'));
        const sedes = await this.sedeRepository.find({ order: { id: 'ASC' } });
        const facturas = await this.facturaRepository.findBy({ fechaEmision: periodo });
        const cancelaciones = await this.reservaRepository.findBy({
            estado: EstadoReserva.CANCELADA,
            fechaCancelacion: periodo,
        });

        return {
            desde: rango.desde,
            hasta: rango.hasta,
            sedes: sedes.map((sede) => {
                const facturasSede = facturas.filter((factura) => factura.sedeId === sede.id);
                const ingresosHabitaciones = this.sumar(facturasSede.map((factura) => factura.valorHabitacion));
                const ingresosConsumos = this.sumar(facturasSede.map((factura) => factura.valorConsumos));
                const ingresosPenalidades = this.sumar(
                    cancelaciones.filter((reserva) => reserva.sedeId === sede.id).map((reserva) => reserva.valorPenalidad),
                );
                return {
                    sedeId: sede.id,
                    sede: sede.nombre,
                    facturas: facturasSede.length,
                    ingresosHabitaciones,
                    ingresosConsumos,
                    ingresosPenalidades,
                    totalIngresos: redondearDinero(ingresosHabitaciones + ingresosConsumos + ingresosPenalidades),
                    ivaFacturado: this.sumar(facturasSede.map((factura) => factura.iva)),
                };
            }),
        };
    }

    async obtenerHuespedesEnCurso(): Promise<ReporteHuespedesEnCursoOutDto> {
        const reservas = await this.reservaRepository.find({
            where: { estado: EstadoReserva.EN_CURSO },
            order: { fechaEntrada: 'ASC' },
        });
        if (reservas.length === 0) {
            return { total: 0, estadias: [] };
        }
        const huespedes = await this.huespedRepository.findBy({ id: In(reservas.map((reserva) => reserva.huespedId)) });
        const habitaciones = await this.habitacionRepository.findBy({ id: In(reservas.map((reserva) => reserva.habitacionId)) });
        const sedes = await this.sedeRepository.findBy({ id: In(reservas.map((reserva) => reserva.sedeId)) });

        const estadias = reservas.map((reserva) => {
            const huesped = huespedes.find((posible) => posible.id === reserva.huespedId);
            const habitacion = habitaciones.find((posible) => posible.id === reserva.habitacionId);
            const sede = sedes.find((posible) => posible.id === reserva.sedeId);
            return {
                reservaId: reserva.id,
                huespedId: reserva.huespedId,
                huesped: huesped?.nombre ?? '',
                documento: huesped?.documento ?? '',
                sedeId: reserva.sedeId,
                sede: sede?.nombre ?? '',
                habitacionId: reserva.habitacionId,
                habitacion: habitacion?.numero ?? '',
                fechaEntrada: reserva.fechaEntrada,
                fechaSalida: reserva.fechaSalida,
                fechaCheckIn: reserva.fechaCheckIn,
            };
        });
        return { total: estadias.length, estadias };
    }

    async obtenerTasaCancelacion(rango: RangoFechasInDto): Promise<ReporteTasaCancelacionOutDto> {
        this.validarRango(rango);
        const sedes = await this.sedeRepository.find({ order: { id: 'ASC' } });
        const reservas = await this.reservaRepository.findBy({ fechaEntrada: Between(rango.desde, rango.hasta) });

        return {
            desde: rango.desde,
            hasta: rango.hasta,
            sedes: sedes.map((sede) => {
                const reservasSede = reservas.filter((reserva) => reserva.sedeId === sede.id);
                const reservasCanceladas = reservasSede.filter((reserva) => reserva.estado === EstadoReserva.CANCELADA).length;
                return {
                    sedeId: sede.id,
                    sede: sede.nombre,
                    totalReservas: reservasSede.length,
                    reservasCanceladas,
                    tasaCancelacion: this.calcularPorcentaje(reservasCanceladas, reservasSede.length),
                };
            }),
        };
    }

    private validarRango(rango: RangoFechasInDto): void {
        if (rango.desde > rango.hasta) {
            throw new BadRequestException('La fecha desde no puede ser posterior a la fecha hasta');
        }
    }

    private calcularPorcentaje(parte: number, total: number): number {
        return total === 0 ? 0 : redondearDinero((parte / total) * 100);
    }

    private sumar(valores: number[]): number {
        return redondearDinero(valores.reduce((suma, valor) => suma + valor, 0));
    }
}
