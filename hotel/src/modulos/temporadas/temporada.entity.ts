import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { transformadorDecimal } from '../../compartido/utilidades/transformador-decimal.js';

@Entity('temporadas')
export class TemporadaEntity {
    @PrimaryGeneratedColumn({ name: 'id' })
    id: number;

    @Column({ name: 'sede_id' })
    sedeId: number;

    @Column({ name: 'nombre' })
    nombre: string;

    @Column({ name: 'fecha_inicio', type: 'date' })
    fechaInicio: string;

    @Column({ name: 'fecha_fin', type: 'date' })
    fechaFin: string;

    @Column({ name: 'multiplicador', type: 'decimal', precision: 5, scale: 2, transformer: transformadorDecimal })
    multiplicador: number;
}
