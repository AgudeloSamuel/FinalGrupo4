import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportesController } from './reportes.controller.js';
import { ReportesService } from './reportes.service.js';
import { REPORTES_SERVICE } from './tokens.js';
import { SedeEntity } from '../sedes/sede.entity.js';
import { HabitacionEntity } from '../habitaciones/habitacion.entity.js';
import { HuespedEntity } from '../huespedes/huesped.entity.js';
import { ReservaEntity } from '../reservas/reserva.entity.js';
import { NocheReservaEntity } from '../reservas/noche-reserva.entity.js';
import { FacturaEntity } from '../facturas/factura.entity.js';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            SedeEntity,
            HabitacionEntity,
            HuespedEntity,
            ReservaEntity,
            NocheReservaEntity,
            FacturaEntity,
        ]),
    ],
    providers: [
        {
            provide: REPORTES_SERVICE,
            useClass: ReportesService,
        },
    ],
    controllers: [ReportesController],
})
export class ReportesModule {}
