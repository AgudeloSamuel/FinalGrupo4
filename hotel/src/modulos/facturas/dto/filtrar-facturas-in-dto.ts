import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsPositive } from 'class-validator';

export class FiltrarFacturasInDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @IsPositive()
    sedeId?: number;
}
