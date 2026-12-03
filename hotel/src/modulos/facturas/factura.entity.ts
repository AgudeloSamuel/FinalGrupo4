import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { transformadorDecimal } from '../../compartido/utilidades/transformador-decimal.js';

@Entity('facturas')
export class FacturaEntity {
    @PrimaryGeneratedColumn({ name: 'id' })
    id: number;

    @Column({ name: 'reserva_id' })
    reservaId: number;

    @Column({ name: 'sede_id' })
    sedeId: number;

    @Column({ name: 'valor_habitacion', type: 'decimal', precision: 12, scale: 2, transformer: transformadorDecimal })
    valorHabitacion: number;

    @Column({ name: 'valor_consumos', type: 'decimal', precision: 12, scale: 2, transformer: transformadorDecimal })
    valorConsumos: number;

    @Column({ name: 'subtotal', type: 'decimal', precision: 12, scale: 2, transformer: transformadorDecimal })
    subtotal: number;

    @Column({ name: 'iva', type: 'decimal', precision: 12, scale: 2, transformer: transformadorDecimal })
    iva: number;

    @Column({ name: 'total', type: 'decimal', precision: 12, scale: 2, transformer: transformadorDecimal })
    total: number;

    @Column({ name: 'fecha_emision', type: 'datetime' })
    fechaEmision: Date;
}
