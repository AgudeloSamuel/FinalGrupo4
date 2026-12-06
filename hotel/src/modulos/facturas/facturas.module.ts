import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FacturasController } from './facturas.controller.js';
import { FacturasService } from './facturas.service.js';
import { FACTURAS_SERVICE } from './tokens.js';
import { FacturaEntity } from './factura.entity.js';
import { ConsumoEntity } from '../estadias/consumo.entity.js';
import { ReservaEntity } from '../reservas/reserva.entity.js';
import { HuespedEntity } from '../huespedes/huesped.entity.js';

@Module({
    imports: [TypeOrmModule.forFeature([FacturaEntity, ConsumoEntity, ReservaEntity, HuespedEntity])],
    providers: [
        {
            provide: FACTURAS_SERVICE,
            useClass: FacturasService,
        },
    ],
    controllers: [FacturasController],
})
export class FacturasModule {}
