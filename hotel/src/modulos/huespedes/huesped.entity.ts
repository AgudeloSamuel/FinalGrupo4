import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('huespedes')
export class HuespedEntity {
    @PrimaryGeneratedColumn({ name: 'id' })
    id: number;

    @Column({ name: 'usuario_id', type: 'int', nullable: true })
    usuarioId: number | null;

    @Column({ name: 'documento' })
    documento: string;

    @Column({ name: 'nombre' })
    nombre: string;

    @Column({ name: 'correo' })
    correo: string;

    @Column({ name: 'telefono' })
    telefono: string;
}
