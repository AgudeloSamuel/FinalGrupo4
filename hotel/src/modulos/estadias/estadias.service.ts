import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { EstadiasServiceInterface } from './estadias-service.interface.js';
import { ConsumoEntity } from './consumo.entity.js';
import { mapearConsumo } from './mapear-consumo.js';
import { RegistrarConsumoInDto } from './dto/registrar-consumo-in-dto.js';
import { ObtenerConsumoOutDto } from './dto/obtener-consumo-out-dto.js';
import { ObtenerConsumosOutDto } from './dto/obtener-consumos-out-dto.js';
import { ReservaEntity } from '../reservas/reserva.entity.js';
import { NocheReservaEntity } from '../reservas/noche-reserva.entity.js';
import { EstadoReserva } from '../reservas/enums/estado-reserva.enum.js';
import { PORCENTAJE_IVA } from '../reservas/reglas-reserva.js';
import { mapearReserva } from '../reservas/mapear-reserva.js';
import { validarAccesoHuesped } from '../reservas/acceso-reserva.js';
import { ObtenerReservaOutDto } from '../reservas/dto/obtener-reserva-out-dto.js';
import { FacturaEntity } from '../facturas/factura.entity.js';
import { mapearFactura } from '../facturas/mapear-factura.js';
import { ObtenerFacturaOutDto } from '../facturas/dto/obtener-factura-out-dto.js';
import { HuespedEntity } from '../huespedes/huesped.entity.js';
import { JwtPayload } from '../../compartido/autenticacion/interfaces/jwt-payload.interface.js';
import { CLIENTE_AUDITORIA } from '../../compartido/auditoria/tokens.js';
import type { ClienteAuditoriaInterface } from '../../compartido/auditoria/cliente-auditoria.interface.js';
import { ContextoAuditoria } from '../../compartido/auditoria/interfaces/contexto-auditoria.interface.js';
import { AccionAuditoria } from '../../compartido/auditoria/enums/accion-auditoria.enum.js';
import { obtenerFechaHoy } from '../../compartido/utilidades/fechas.js';
import { redondearDinero } from '../../compartido/utilidades/dinero.js';

@Injectable()
export class EstadiasService implements EstadiasServiceInterface {

    constructor(
        @InjectRepository(ReservaEntity)
        private readonly reservaRepository: Repository<ReservaEntity>,
        @InjectRepository(NocheReservaEntity)
        private readonly nocheReservaRepository: Repository<NocheReservaEntity>,
        @InjectRepository(ConsumoEntity)
        private readonly consumoRepository: Repository<ConsumoEntity>,
        @InjectRepository(HuespedEntity)
        private readonly huespedRepository: Repository<HuespedEntity>,
        private readonly dataSource: DataSource,
        @Inject(CLIENTE_AUDITORIA)
        private readonly clienteAuditoria: ClienteAuditoriaInterface,
    ) {}

    async realizarCheckIn(reservaId: number, contexto: ContextoAuditoria): Promise<ObtenerReservaOutDto> {
        const reserva = await this.buscarReserva(reservaId);
        if (reserva.estado !== EstadoReserva.CONFIRMADA) {
            throw new ConflictException(`Solo se puede hacer check-in a reservas confirmadas (estado actual: ${reserva.estado})`);
        }
        const hoy = obtenerFechaHoy();
        if (reserva.fechaEntrada !== hoy) {
            throw new ConflictException(`El check-in solo se puede hacer el día de entrada (${reserva.fechaEntrada}); hoy es ${hoy}`);
        }
        const noches = await this.nocheReservaRepository.findBy({ reservaId });
        const estadoAnterior = mapearReserva(reserva, noches);

        reserva.estado = EstadoReserva.EN_CURSO;
        reserva.fechaCheckIn = new Date();
        const reservaGuardada = await this.reservaRepository.save(reserva);
        const estadoNuevo = mapearReserva(reservaGuardada, noches);

        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.ACTUALIZAR,
            entidad: 'Reserva',
            registroId: reservaId,
            estadoAnterior,
            estadoNuevo,
        });
        return estadoNuevo;
    }

    async registrarConsumo(reservaId: number, registrarConsumoInDto: RegistrarConsumoInDto, contexto: ContextoAuditoria): Promise<ObtenerConsumoOutDto> {
        const reserva = await this.buscarReserva(reservaId);
        if (reserva.estado !== EstadoReserva.EN_CURSO) {
            throw new ConflictException(`Solo se registran consumos durante la estadía (estado actual: ${reserva.estado})`);
        }

        const consumo = this.consumoRepository.create({
            reservaId,
            tipo: registrarConsumoInDto.tipo,
            descripcion: registrarConsumoInDto.descripcion,
            cantidad: registrarConsumoInDto.cantidad,
            valorUnitario: registrarConsumoInDto.valorUnitario,
            valorTotal: redondearDinero(registrarConsumoInDto.cantidad * registrarConsumoInDto.valorUnitario),
            fecha: new Date(),
        });
        const consumoGuardado = await this.consumoRepository.save(consumo);
        const estadoNuevo = mapearConsumo(consumoGuardado);

        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.CREAR,
            entidad: 'Consumo',
            registroId: consumoGuardado.id,
            estadoAnterior: null,
            estadoNuevo,
        });
        return estadoNuevo;
    }

    async obtenerConsumos(reservaId: number, usuarioSesion: JwtPayload): Promise<ObtenerConsumosOutDto> {
        const reserva = await this.buscarReserva(reservaId);
        await validarAccesoHuesped(this.huespedRepository, reserva.huespedId, usuarioSesion.usuarioId, usuarioSesion.rol);
        const consumos = await this.consumoRepository.find({ where: { reservaId }, order: { fecha: 'ASC' } });
        return {
            reservaId,
            totalConsumos: redondearDinero(consumos.reduce((suma, consumo) => suma + consumo.valorTotal, 0)),
            consumos: consumos.map((consumo) => mapearConsumo(consumo)),
        };
    }

    async realizarCheckOut(reservaId: number, contexto: ContextoAuditoria): Promise<ObtenerFacturaOutDto> {
        const reserva = await this.buscarReserva(reservaId);
        if (reserva.estado !== EstadoReserva.EN_CURSO) {
            throw new ConflictException(`Solo se puede hacer check-out a reservas en curso (estado actual: ${reserva.estado})`);
        }
        const noches = await this.nocheReservaRepository.findBy({ reservaId });
        const consumos = await this.consumoRepository.findBy({ reservaId });
        const estadoAnteriorReserva = mapearReserva(reserva, noches);

        const valorConsumos = redondearDinero(consumos.reduce((suma, consumo) => suma + consumo.valorTotal, 0));
        const subtotal = redondearDinero(reserva.valorTotal + valorConsumos);
        const iva = redondearDinero(subtotal * PORCENTAJE_IVA);

        const { reservaGuardada, facturaGuardada } = await this.dataSource.transaction(async (manager) => {
            reserva.estado = EstadoReserva.FINALIZADA;
            reserva.fechaCheckOut = new Date();
            const reservaFinalizada = await manager.save(ReservaEntity, reserva);

            const factura = manager.create(FacturaEntity, {
                reservaId,
                sedeId: reserva.sedeId,
                valorHabitacion: reserva.valorTotal,
                valorConsumos,
                subtotal,
                iva,
                total: redondearDinero(subtotal + iva),
                fechaEmision: new Date(),
            });
            const facturaCreada = await manager.save(FacturaEntity, factura);
            return { reservaGuardada: reservaFinalizada, facturaGuardada: facturaCreada };
        });

        const facturaRespuesta = mapearFactura(facturaGuardada, consumos);
        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.ACTUALIZAR,
            entidad: 'Reserva',
            registroId: reservaId,
            estadoAnterior: estadoAnteriorReserva,
            estadoNuevo: mapearReserva(reservaGuardada, noches),
        });
        this.clienteAuditoria.registrarCambio({
            contexto,
            accion: AccionAuditoria.CREAR,
            entidad: 'Factura',
            registroId: facturaGuardada.id,
            estadoAnterior: null,
            estadoNuevo: facturaRespuesta,
        });
        return facturaRespuesta;
    }

    private async buscarReserva(reservaId: number): Promise<ReservaEntity> {
        const reserva = await this.reservaRepository.findOneBy({ id: reservaId });
        if (!reserva) {
            throw new NotFoundException(`No existe la reserva con id ${reservaId}`);
        }
        return reserva;
    }
}
