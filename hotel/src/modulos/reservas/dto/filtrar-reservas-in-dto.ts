import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsPositive } from 'class-validator';
import { EstadoReserva } from '../enums/estado-reserva.enum.js';

export class FiltrarReservasInDto {
    @IsOptional()
    @IsEnum(EstadoReserva)
    estado?: EstadoReserva;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @IsPositive()
    sedeId?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @IsPositive()
    huespedId?: number;
}
