import { IsDateString, IsEnum, IsInt, IsNotEmpty, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';
import { TipoEvento } from '../enums/tipo-evento.enum.js';

export class RegistrarEventoInDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    servicioOrigen: string;

    @IsEnum(TipoEvento)
    tipoEvento: TipoEvento;

    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    accion: string;

    @IsOptional()
    @IsInt()
    usuarioId?: number;

    @IsOptional()
    @IsString()
    @MaxLength(150)
    usuario?: string;

    @IsOptional()
    @IsString()
    @MaxLength(50)
    rol?: string;

    @IsOptional()
    @IsString()
    @MaxLength(10)
    metodo?: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    ruta?: string;

    @IsOptional()
    @IsInt()
    codigoRespuesta?: number;

    @IsOptional()
    @IsString()
    @MaxLength(64)
    ip?: string;

    @IsOptional()
    @IsString()
    @MaxLength(50)
    entidad?: string;

    @IsOptional()
    @IsString()
    @MaxLength(50)
    registroId?: string;

    @IsOptional()
    @IsObject()
    estadoAnterior?: Record<string, unknown>;

    @IsOptional()
    @IsObject()
    estadoNuevo?: Record<string, unknown>;

    @IsOptional()
    @IsDateString()
    fecha?: string;
}
