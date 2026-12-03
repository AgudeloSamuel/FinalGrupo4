import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { FiltroExcepcionesGlobal } from './compartido/filtros/filtro-excepciones-global.js';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    app.setGlobalPrefix('api/hotel');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    app.useGlobalFilters(new FiltroExcepcionesGlobal());

    const configuracionSwagger = new DocumentBuilder()
        .setTitle('StayHub - Hotel')
        .setDescription('Sedes, habitaciones, temporadas, huéspedes, reservas, estadías, facturación y reportes')
        .setVersion('1.0')
        .addBearerAuth()
        .build();
    const documento = SwaggerModule.createDocument(app, configuracionSwagger);
    SwaggerModule.setup('documentacion', app, documento);

    await app.listen(process.env.PORT ?? 3002);
}
await bootstrap();
