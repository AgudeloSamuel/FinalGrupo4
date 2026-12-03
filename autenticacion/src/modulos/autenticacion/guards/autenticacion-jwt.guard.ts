import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { JwtPayload, PeticionAutenticada } from '../interfaces/jwt-payload.interface.js';

@Injectable()
export class AutenticacionJwtGuard implements CanActivate {

    constructor(private readonly jwtService: JwtService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const peticion = context.switchToHttp().getRequest<PeticionAutenticada>();
        const token = this.extraerTokenDelEncabezado(peticion);
        if (!token) {
            throw new UnauthorizedException('Falta el token');
        }

        try {
            peticion.user = await this.jwtService.verifyAsync<JwtPayload>(token);
        } catch {
            throw new UnauthorizedException('Token inválido o expirado');
        }
        return true;
    }

    private extraerTokenDelEncabezado(peticion: Request): string | undefined {
        const [tipo, token] = peticion.headers.authorization?.split(' ') ?? [];
        return tipo === 'Bearer' ? token : undefined;
    }
}
