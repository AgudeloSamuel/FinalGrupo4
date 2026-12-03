import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { transformadorDecimal } from '../../compartido/utilidades/transformador-decimal.js';

@Entity('consumos')
export class ConsumoEntity {
    @PrimaryGeneratedColumn({ name: 'id' })
    id: number;

    @Column({ name: 'reserva_id' })
    reservaId: number;

    @Column({ name: 'tipo' })
    tipo: string;

    @Column({ name: 'descripcion' })
    descripcion: string;

    @Column({ name: 'cantidad' })
    cantidad: number;

    @Column({ name: 'valor_unitario', type: 'decimal', precision: 12, scale: 2, transformer: transformadorDecimal })
    valorUnitario: number;

    @Column({ name: 'valor_total', type: 'decimal', precision: 12, scale: 2, transformer: transformadorDecimal })
    valorTotal: number;

    @Column({ name: 'fecha', type: 'datetime' })
    fecha: Date;
}
