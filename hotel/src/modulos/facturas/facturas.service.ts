import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { FacturasServiceInterface } from './facturas-service.interface.js';
import { FacturaEntity } from './factura.entity.js';
import { mapearFactura } from './mapear-factura.js';
import { FiltrarFacturasInDto } from './dto/filtrar-facturas-in-dto.js';
import { ObtenerFacturaOutDto } from './dto/obtener-factura-out-dto.js';
import { ObtenerFacturasOutDto } from './dto/obtener-facturas-out-dto.js';
import { ConsumoEntity } from '../estadias/consumo.entity.js';
import { ReservaEntity } from '../reservas/reserva.entity.js';
import { HuespedEntity } from '../huespedes/huesped.entity.js';
import { validarAccesoHuesped } from '../reservas/acceso-reserva.js';
import { JwtPayload } from '../../compartido/autenticacion/interfaces/jwt-payload.interface.js';

@Injectable()
export class FacturasService implements FacturasServiceInterface {

    constructor(
        @InjectRepository(FacturaEntity)
        private readonly facturaRepository: Repository<FacturaEntity>,
        @InjectRepository(ConsumoEntity)
        private readonly consumoRepository: Repository<ConsumoEntity>,
        @InjectRepository(ReservaEntity)
        private readonly reservaRepository: Repository<ReservaEntity>,
        @InjectRepository(HuespedEntity)
        private readonly huespedRepository: Repository<HuespedEntity>,
    ) {}

    async obtenerFacturas(filtros: FiltrarFacturasInDto): Promise<ObtenerFacturasOutDto> {
        const facturas = await this.facturaRepository.find({
            where: filtros.sedeId ? { sedeId: filtros.sedeId } : {},
            order: { fechaEmision: 'DESC', id: 'DESC' },
        });
        const consumos = facturas.length > 0
            ? await this.consumoRepository.findBy({ reservaId: In(facturas.map((factura) => factura.reservaId)) })
            : [];
        return { facturas: facturas.map((factura) => mapearFactura(factura, consumos)) };
    }

    async obtenerFactura(facturaId: number, usuarioSesion: JwtPayload): Promise<ObtenerFacturaOutDto> {
        const factura = await this.facturaRepository.findOneBy({ id: facturaId });
        if (!factura) {
            throw new NotFoundException(`No existe la factura con id ${facturaId}`);
        }
        return this.construirRespuesta(factura, usuarioSesion);
    }

    async obtenerFacturaDeReserva(reservaId: number, usuarioSesion: JwtPayload): Promise<ObtenerFacturaOutDto> {
        const factura = await this.facturaRepository.findOneBy({ reservaId });
        if (!factura) {
            throw new NotFoundException(`La reserva ${reservaId} todavía no tiene factura; se genera al hacer check-out`);
        }
        return this.construirRespuesta(factura, usuarioSesion);
    }

    private async construirRespuesta(factura: FacturaEntity, usuarioSesion: JwtPayload): Promise<ObtenerFacturaOutDto> {
        const reserva = await this.reservaRepository.findOneByOrFail({ id: factura.reservaId });
        await validarAccesoHuesped(this.huespedRepository, reserva.huespedId, usuarioSesion.usuarioId, usuarioSesion.rol);
        const consumos = await this.consumoRepository.findBy({ reservaId: factura.reservaId });
        return mapearFactura(factura, consumos);
    }
}
