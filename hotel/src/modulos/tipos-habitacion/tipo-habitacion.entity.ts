import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { transformadorDecimal } from '../../compartido/utilidades/transformador-decimal.js';

@Entity('tipos_habitacion')
export class TipoHabitacionEntity {
    @PrimaryGeneratedColumn({ name: 'id' })
    id: number;

    @Column({ name: 'nombre' })
    nombre: string;

    @Column({ name: 'capacidad' })
    capacidad: number;

    @Column({ name: 'precio_base', type: 'decimal', precision: 12, scale: 2, transformer: transformadorDecimal })
    precioBase: number;
}
