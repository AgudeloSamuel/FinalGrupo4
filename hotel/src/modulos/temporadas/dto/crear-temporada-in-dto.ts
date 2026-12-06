import { IsInt, IsNotEmpty, IsNumber, IsPositive, IsString, Max, MaxLength, Min } from 'class-validator';
import { EsFechaDia } from '../../../compartido/utilidades/fecha-dia.decorator.js';

export class CrearTemporadaInDto {
    @IsInt()
    @IsPositive()
    sedeId: number;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nombre: string;

    @EsFechaDia()
    fechaInicio: string;

    @EsFechaDia()
    fechaFin: string;

    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0.1)
    @Max(10)
    multiplicador: number;
}
