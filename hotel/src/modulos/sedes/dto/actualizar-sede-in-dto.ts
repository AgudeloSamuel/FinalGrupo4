import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class ActualizarSedeInDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nombre: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    ciudad: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    direccion: string;
}
