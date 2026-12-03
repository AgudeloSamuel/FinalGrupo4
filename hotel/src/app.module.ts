import { Module } from '@nestjs/common';
import { MysqlModule } from './compartido/infraestructura/mysql/mysql.module.js';
import { AutenticacionModule } from './compartido/autenticacion/autenticacion.module.js';
import { AuditoriaModule } from './compartido/auditoria/auditoria.module.js';
import { SedesModule } from './modulos/sedes/sedes.module.js';
import { TiposHabitacionModule } from './modulos/tipos-habitacion/tipos-habitacion.module.js';
import { HabitacionesModule } from './modulos/habitaciones/habitaciones.module.js';
import { TemporadasModule } from './modulos/temporadas/temporadas.module.js';
import { HuespedesModule } from './modulos/huespedes/huespedes.module.js';
import { ReservasModule } from './modulos/reservas/reservas.module.js';

@Module({
    imports: [
        MysqlModule,
        AutenticacionModule,
        AuditoriaModule,
        SedesModule,
        TiposHabitacionModule,
        HabitacionesModule,
        TemporadasModule,
        HuespedesModule,
        ReservasModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule {}
