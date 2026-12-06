import { IsInt, IsNotEmpty, IsNumber, IsPositive, IsString, Max, MaxLength, Min } from 'class-validator';

export class ActualizarTipoHabitacionInDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    nombre: string;

    @IsInt()
    @Min(1)
    @Max(10)
    capacidad: number;

    @IsNumber({ maxDecimalPlaces: 2 })
    @IsPositive()
    precioBase: number;
}
