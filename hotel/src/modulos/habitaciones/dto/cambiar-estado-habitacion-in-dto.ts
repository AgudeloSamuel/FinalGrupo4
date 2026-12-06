import { IsEnum } from 'class-validator';
import { EstadoHabitacion } from '../enums/estado-habitacion.enum.js';

export class CambiarEstadoHabitacionInDto {
    @IsEnum(EstadoHabitacion)
    estado: EstadoHabitacion;
}
