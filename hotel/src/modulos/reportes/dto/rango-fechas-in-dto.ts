import { EsFechaDia } from '../../../compartido/utilidades/fecha-dia.decorator.js';

export class RangoFechasInDto {
    @EsFechaDia()
    desde: string;

    @EsFechaDia()
    hasta: string;
}
