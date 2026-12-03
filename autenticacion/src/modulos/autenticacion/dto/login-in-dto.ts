import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginInDto {
    @IsEmail()
    correo: string;

    @IsString()
    @IsNotEmpty()
    contrasena: string;
}
