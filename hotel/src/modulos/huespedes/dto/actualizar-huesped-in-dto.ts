import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class ActualizarHuespedInDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    documento: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nombre: string;

    @IsEmail()
    @MaxLength(150)
    correo: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    telefono: string;
}
