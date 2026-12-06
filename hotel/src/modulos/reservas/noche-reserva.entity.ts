import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { transformadorDecimal } from '../../compartido/utilidades/transformador-decimal.js';

@Entity('noches_reserva')
export class NocheReservaEntity {
    @PrimaryGeneratedColumn({ name: 'id' })
    id: number;

    @Column({ name: 'reserva_id' })
    reservaId: number;

    @Column({ name: 'fecha', type: 'date' })
    fecha: string;

    @Column({ name: 'precio_base', type: 'decimal', precision: 12, scale: 2, transformer: transformadorDecimal })
    precioBase: number;

    @Column({ name: 'multiplicador', type: 'decimal', precision: 5, scale: 2, transformer: transformadorDecimal })
    multiplicador: number;

    @Column({ name: 'valor', type: 'decimal', precision: 12, scale: 2, transformer: transformadorDecimal })
    valor: number;
}
