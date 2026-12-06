import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class RegistroInDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nombre: string;

    @IsEmail()
    @MaxLength(150)
    correo: string;

    @IsString()
    @MinLength(8)
    @MaxLength(60)
    contrasena: string;
}
