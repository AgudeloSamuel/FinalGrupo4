import { IsOptional, IsString } from 'class-validator';

export class FiltrarHuespedesInDto {
    @IsOptional()
    @IsString()
    documento?: string;
}
