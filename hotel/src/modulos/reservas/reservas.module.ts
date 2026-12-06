import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReservasController } from './reservas.controller.js';
import { ReservasService } from './reservas.service.js';
import { RESERVAS_SERVICE } from './tokens.js';
import { ReservaEntity } from './reserva.entity.js';
import { NocheReservaEntity } from './noche-reserva.entity.js';
import { HabitacionEntity } from '../habitaciones/habitacion.entity.js';
import { TipoHabitacionEntity } from '../tipos-habitacion/tipo-habitacion.entity.js';
import { SedeEntity } from '../sedes/sede.entity.js';
import { TemporadaEntity } from '../temporadas/temporada.entity.js';
import { HuespedEntity } from '../huespedes/huesped.entity.js';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            ReservaEntity,
            NocheReservaEntity,
            HabitacionEntity,
            TipoHabitacionEntity,
            SedeEntity,
            TemporadaEntity,
            HuespedEntity,
        ]),
    ],
    providers: [
        {
            provide: RESERVAS_SERVICE,
            useClass: ReservasService,
        },
    ],
    controllers: [ReservasController],
})
export class ReservasModule {}
