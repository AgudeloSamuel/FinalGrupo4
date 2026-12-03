import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { transformadorDecimal } from '../../compartido/utilidades/transformador-decimal.js';

@Entity('reservas')
export class ReservaEntity {
    @PrimaryGeneratedColumn({ name: 'id' })
    id: number;

    @Column({ name: 'huesped_id' })
    huespedId: number;

    @Column({ name: 'habitacion_id' })
    habitacionId: number;

    @Column({ name: 'sede_id' })
    sedeId: number;

    @Column({ name: 'fecha_entrada', type: 'date' })
    fechaEntrada: string;

    @Column({ name: 'fecha_salida', type: 'date' })
    fechaSalida: string;

    @Column({ name: 'numero_huespedes' })
    numeroHuespedes: number;

    @Column({ name: 'estado' })
    estado: string;

    @Column({ name: 'valor_total', type: 'decimal', precision: 12, scale: 2, transformer: transformadorDecimal })
    valorTotal: number;

    @Column({ name: 'valor_penalidad', type: 'decimal', precision: 12, scale: 2, transformer: transformadorDecimal })
    valorPenalidad: number;

    @CreateDateColumn({ name: 'fecha_creacion' })
    fechaCreacion: Date;

    @Column({ name: 'fecha_cancelacion', type: 'datetime', nullable: true })
    fechaCancelacion: Date | null;

    @Column({ name: 'fecha_check_in', type: 'datetime', nullable: true })
    fechaCheckIn: Date | null;

    @Column({ name: 'fecha_check_out', type: 'datetime', nullable: true })
    fechaCheckOut: Date | null;
}
