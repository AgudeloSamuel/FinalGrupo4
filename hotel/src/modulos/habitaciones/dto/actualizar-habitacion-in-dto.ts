import { IsInt, IsNotEmpty, IsPositive, IsString, MaxLength } from 'class-validator';

export class ActualizarHabitacionInDto {
    @IsInt()
    @IsPositive()
    tipoHabitacionId: number;

    @IsString()
    @IsNotEmpty()
    @MaxLength(10)
    numero: string;
}
