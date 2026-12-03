import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsPositive } from 'class-validator';
import { EstadoHabitacion } from '../enums/estado-habitacion.enum.js';

export class FiltrarHabitacionesInDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @IsPositive()
    sedeId?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @IsPositive()
    tipoHabitacionId?: number;

    @IsOptional()
    @IsEnum(EstadoHabitacion)
    estado?: EstadoHabitacion;
}
