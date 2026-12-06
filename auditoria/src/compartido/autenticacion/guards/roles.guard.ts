import { CanActivate, ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { NombreRol } from '../enums/nombre-rol.enum.js';
import { PeticionAutenticada } from '../interfaces/jwt-payload.interface.js';

export class RolesGuard implements CanActivate {

    private readonly rolesPermitidos: string[];

    constructor(...rolesPermitidos: NombreRol[]) {
        this.rolesPermitidos = rolesPermitidos;
    }

    canActivate(context: ExecutionContext): boolean {
        const peticion = context.switchToHttp().getRequest<PeticionAutenticada>();
        const usuario = peticion.user;
        if (!usuario) {
            throw new UnauthorizedException('Falta el AutenticacionJwtGuard antes del RolesGuard');
        }

        if (!this.rolesPermitidos.includes(usuario.rol)) {
            throw new ForbiddenException(`Requiere uno de estos roles: ${this.rolesPermitidos.join(', ')}`);
        }
        return true;
    }
}
