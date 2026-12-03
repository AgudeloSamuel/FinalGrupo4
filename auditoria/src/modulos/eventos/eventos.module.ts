import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventosController } from './eventos.controller.js';
import { EventosService } from './eventos.service.js';
import { EVENTOS_SERVICE } from './tokens.js';
import { EventoAuditoriaEntity } from './entidades/evento-auditoria.entity.js';

@Module({
    imports: [TypeOrmModule.forFeature([EventoAuditoriaEntity])],
    providers: [
        {
            provide: EVENTOS_SERVICE,
            useClass: EventosService,
        },
    ],
    controllers: [EventosController],
})
export class EventosModule {}
