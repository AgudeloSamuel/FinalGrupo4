import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TemporadasController } from './temporadas.controller.js';
import { TemporadasService } from './temporadas.service.js';
import { TEMPORADAS_SERVICE } from './tokens.js';
import { TemporadaEntity } from './temporada.entity.js';
import { SedeEntity } from '../sedes/sede.entity.js';

@Module({
    imports: [TypeOrmModule.forFeature([TemporadaEntity, SedeEntity])],
    providers: [
        {
            provide: TEMPORADAS_SERVICE,
            useClass: TemporadasService,
        },
    ],
    controllers: [TemporadasController],
})
export class TemporadasModule {}
