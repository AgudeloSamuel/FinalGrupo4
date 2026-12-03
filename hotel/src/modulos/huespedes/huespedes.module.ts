import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HuespedesController } from './huespedes.controller.js';
import { HuespedesService } from './huespedes.service.js';
import { HUESPEDES_SERVICE } from './tokens.js';
import { HuespedEntity } from './huesped.entity.js';

@Module({
    imports: [TypeOrmModule.forFeature([HuespedEntity])],
    providers: [
        {
            provide: HUESPEDES_SERVICE,
            useClass: HuespedesService,
        },
    ],
    controllers: [HuespedesController],
})
export class HuespedesModule {}
