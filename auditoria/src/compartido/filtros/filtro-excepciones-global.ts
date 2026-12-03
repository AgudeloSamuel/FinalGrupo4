import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class FiltroExcepcionesGlobal implements ExceptionFilter {

    private readonly logger = new Logger(FiltroExcepcionesGlobal.name);

    catch(excepcion: unknown, host: ArgumentsHost) {
        const contexto = host.switchToHttp();
        const respuesta = contexto.getResponse<Response>();
        const peticion = contexto.getRequest<Request>();

        const statusCode = excepcion instanceof HttpException
            ? excepcion.getStatus()
            : HttpStatus.INTERNAL_SERVER_ERROR;

        if (statusCode === HttpStatus.INTERNAL_SERVER_ERROR) {
            this.logger.error(excepcion);
        }

        respuesta.status(statusCode).json({
            statusCode,
            message: this.obtenerMensaje(excepcion),
            timestamp: new Date().toISOString(),
            path: peticion.url,
        });
    }

    private obtenerMensaje(excepcion: unknown): string {
        if (!(excepcion instanceof HttpException)) {
            return 'Error interno del servidor';
        }
        const cuerpo = excepcion.getResponse();
        if (typeof cuerpo === 'string') {
            return cuerpo;
        }
        const mensaje = (cuerpo as { message?: string | string[] }).message;
        if (Array.isArray(mensaje)) {
            return mensaje.join('; ');
        }
        return mensaje ?? excepcion.message;
    }
}
