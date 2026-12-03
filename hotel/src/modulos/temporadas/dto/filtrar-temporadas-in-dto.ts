import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsPositive } from 'class-validator';

export class FiltrarTemporadasInDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @IsPositive()
    sedeId?: number;
}
