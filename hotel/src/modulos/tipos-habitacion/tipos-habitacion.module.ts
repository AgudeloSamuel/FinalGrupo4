import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TiposHabitacionController } from './tipos-habitacion.controller.js';
import { TiposHabitacionService } from './tipos-habitacion.service.js';
import { TIPOS_HABITACION_SERVICE } from './tokens.js';
import { TipoHabitacionEntity } from './tipo-habitacion.entity.js';
import { HabitacionEntity } from '../habitaciones/habitacion.entity.js';

@Module({
    imports: [TypeOrmModule.forFeature([TipoHabitacionEntity, HabitacionEntity])],
    providers: [
        {
            provide: TIPOS_HABITACION_SERVICE,
            useClass: TiposHabitacionService,
        },
    ],
    controllers: [TiposHabitacionController],
})
export class TiposHabitacionModule {}
