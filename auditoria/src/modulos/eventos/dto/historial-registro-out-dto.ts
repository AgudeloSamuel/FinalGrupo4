import { ObtenerEventoOutDto } from './obtener-evento-out-dto.js';

export class HistorialRegistroOutDto {
    entidad: string;
    registroId: string;
    cambios: ObtenerEventoOutDto[];
}
