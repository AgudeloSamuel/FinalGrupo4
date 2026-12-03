import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SedesController } from './sedes.controller.js';
import { SedesService } from './sedes.service.js';
import { SEDES_SERVICE } from './tokens.js';
import { SedeEntity } from './sede.entity.js';

@Module({
    imports: [TypeOrmModule.forFeature([SedeEntity])],
    providers: [
        {
            provide: SEDES_SERVICE,
            useClass: SedesService,
        },
    ],
    controllers: [SedesController],
})
export class SedesModule {}
