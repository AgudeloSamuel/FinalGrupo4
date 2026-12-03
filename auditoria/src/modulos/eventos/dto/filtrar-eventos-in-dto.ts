import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { TipoEvento } from '../enums/tipo-evento.enum.js';

export class FiltrarEventosInDto {
    @IsOptional()
    @IsString()
    usuario?: string;

    @IsOptional()
    @IsString()
    servicio?: string;

    @IsOptional()
    @IsEnum(TipoEvento)
    tipoEvento?: TipoEvento;

    @IsOptional()
    @IsString()
    accion?: string;

    @IsOptional()
    @IsString()
    entidad?: string;

    @IsOptional()
    @IsDateString()
    desde?: string;

    @IsOptional()
    @IsDateString()
    hasta?: string;
}
