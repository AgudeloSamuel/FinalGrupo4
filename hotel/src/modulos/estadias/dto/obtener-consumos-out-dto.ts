import { ObtenerConsumoOutDto } from './obtener-consumo-out-dto.js';

export class ObtenerConsumosOutDto {
    reservaId: number;
    totalConsumos: number;
    consumos: ObtenerConsumoOutDto[];
}
