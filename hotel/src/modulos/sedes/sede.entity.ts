import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('sedes')
export class SedeEntity {
    @PrimaryGeneratedColumn({ name: 'id' })
    id: number;

    @Column({ name: 'nombre' })
    nombre: string;

    @Column({ name: 'ciudad' })
    ciudad: string;

    @Column({ name: 'direccion' })
    direccion: string;

    @Column({ name: 'activa' })
    activa: boolean;
}
