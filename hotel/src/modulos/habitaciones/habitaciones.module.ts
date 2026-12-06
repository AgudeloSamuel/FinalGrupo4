import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HabitacionesController } from './habitaciones.controller.js';
import { HabitacionesService } from './habitaciones.service.js';
import { HABITACIONES_SERVICE } from './tokens.js';
import { HabitacionEntity } from './habitacion.entity.js';
import { SedeEntity } from '../sedes/sede.entity.js';
import { TipoHabitacionEntity } from '../tipos-habitacion/tipo-habitacion.entity.js';

@Module({
    imports: [TypeOrmModule.forFeature([HabitacionEntity, SedeEntity, TipoHabitacionEntity])],
    providers: [
        {
            provide: HABITACIONES_SERVICE,
            useClass: HabitacionesService,
        },
    ],
    controllers: [HabitacionesController],
})
export class HabitacionesModule {}
