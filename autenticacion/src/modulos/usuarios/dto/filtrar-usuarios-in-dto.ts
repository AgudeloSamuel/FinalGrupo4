import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { NombreRol } from '../../autenticacion/enums/nombre-rol.enum.js';

export class FiltrarUsuariosInDto {
    @IsOptional()
    @IsEnum(NombreRol)
    rol?: NombreRol;

    @IsOptional()
    @Transform(({ value }) => value === 'true' ? true : value === 'false' ? false : value)
    @IsBoolean()
    activo?: boolean;
}
