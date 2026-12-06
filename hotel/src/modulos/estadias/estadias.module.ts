import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EstadiasController } from './estadias.controller.js';
import { EstadiasService } from './estadias.service.js';
import { ESTADIAS_SERVICE } from './tokens.js';
import { ConsumoEntity } from './consumo.entity.js';
import { ReservaEntity } from '../reservas/reserva.entity.js';
import { NocheReservaEntity } from '../reservas/noche-reserva.entity.js';
import { FacturaEntity } from '../facturas/factura.entity.js';
import { HuespedEntity } from '../huespedes/huesped.entity.js';

@Module({
    imports: [TypeOrmModule.forFeature([ConsumoEntity, ReservaEntity, NocheReservaEntity, FacturaEntity, HuespedEntity])],
    providers: [
        {
            provide: ESTADIAS_SERVICE,
            useClass: EstadiasService,
        },
    ],
    controllers: [EstadiasController],
})
export class EstadiasModule {}
