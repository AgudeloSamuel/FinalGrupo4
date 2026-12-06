import type { Request } from 'express';

export interface JwtPayload {
    sub: string;
    usuarioId: number;
    correo: string;
    rol: string;
}

export interface PeticionAutenticada extends Request {
    user?: JwtPayload;
}
