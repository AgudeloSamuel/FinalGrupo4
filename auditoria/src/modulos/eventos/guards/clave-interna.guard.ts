import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

@Injectable()
export class ClaveInternaGuard implements CanActivate {

    constructor(private readonly configService: ConfigService) {}

    canActivate(context: ExecutionContext): boolean {
        const peticion = context.switchToHttp().getRequest<Request>();
        const claveRecibida = peticion.headers['x-clave-interna'];
        const claveEsperada = this.configService.getOrThrow<string>('AUDITORIA_CLAVE_INTERNA');
        if (claveRecibida !== claveEsperada) {
            throw new UnauthorizedException('Solo los servicios internos pueden registrar eventos');
        }
        return true;
    }
}
