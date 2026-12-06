import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('habitaciones')
export class HabitacionEntity {
    @PrimaryGeneratedColumn({ name: 'id' })
    id: number;

    @Column({ name: 'sede_id' })
    sedeId: number;

    @Column({ name: 'tipo_habitacion_id' })
    tipoHabitacionId: number;

    @Column({ name: 'numero' })
    numero: string;

    @Column({ name: 'estado' })
    estado: string;
}
