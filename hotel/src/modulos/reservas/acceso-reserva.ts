import { ForbiddenException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { HuespedEntity } from '../huespedes/huesped.entity.js';
import { NombreRol } from '../../compartido/autenticacion/enums/nombre-rol.enum.js';

export async function validarAccesoHuesped(
    huespedRepository: Repository<HuespedEntity>,
    huespedId: number,
    usuarioId: number,
    rol: string,
): Promise<void> {
    if (rol !== NombreRol.HUESPED) {
        return;
    }
    const esPropio = await huespedRepository.existsBy({ id: huespedId, usuarioId });
    if (!esPropio) {
        throw new ForbiddenException('Un huésped solo puede gestionar sus propias reservas');
    }
}
