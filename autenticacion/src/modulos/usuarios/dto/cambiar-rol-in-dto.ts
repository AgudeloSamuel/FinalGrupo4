import { IsEnum } from 'class-validator';
import { NombreRol } from '../../autenticacion/enums/nombre-rol.enum.js';

export class CambiarRolInDto {
    @IsEnum(NombreRol)
    rol: NombreRol;
}
