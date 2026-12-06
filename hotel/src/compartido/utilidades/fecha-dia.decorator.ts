import { applyDecorators } from '@nestjs/common';
import { IsDateString, Matches } from 'class-validator';

export function EsFechaDia() {
    return applyDecorators(
        Matches(/^\d{4}-\d{2}-\d{2}$/, { message: '$property debe tener el formato AAAA-MM-DD' }),
        IsDateString({ strict: true }, { message: '$property debe ser una fecha válida' }),
    );
}
