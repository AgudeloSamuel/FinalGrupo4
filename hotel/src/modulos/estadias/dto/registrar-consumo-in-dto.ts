import { IsEnum, IsInt, IsNotEmpty, IsNumber, IsPositive, IsString, Max, MaxLength } from 'class-validator';
import { TipoConsumo } from '../enums/tipo-consumo.enum.js';

export class RegistrarConsumoInDto {
    @IsEnum(TipoConsumo)
    tipo: TipoConsumo;

    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    descripcion: string;

    @IsInt()
    @IsPositive()
    @Max(100)
    cantidad: number;

    @IsNumber({ maxDecimalPlaces: 2 })
    @IsPositive()
    valorUnitario: number;
}
