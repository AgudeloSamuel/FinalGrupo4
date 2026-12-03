import { IsInt, IsPositive, Max } from 'class-validator';
import { EsFechaDia } from '../../../compartido/utilidades/fecha-dia.decorator.js';

export class ModificarReservaInDto {
    @IsInt()
    @IsPositive()
    habitacionId: number;

    @EsFechaDia()
    fechaEntrada: string;

    @EsFechaDia()
    fechaSalida: string;

    @IsInt()
    @IsPositive()
    @Max(10)
    numeroHuespedes: number;
}
