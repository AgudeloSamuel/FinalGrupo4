import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { RolEntity } from './rol.entity.js';

@Entity('usuarios')
export class UsuarioEntity {
    @PrimaryGeneratedColumn({ name: 'id' })
    id: number;

    @Column({ name: 'nombre' })
    nombre: string;

    @Column({ name: 'correo' })
    correo: string;

    @Column({ name: 'contrasena' })
    contrasena: string;

    @Column({ name: 'activo' })
    activo: boolean;

    @CreateDateColumn({ name: 'fecha_creacion' })
    fechaCreacion: Date;

    @ManyToOne(() => RolEntity)
    @JoinColumn({ name: 'rol_id' })
    rol: RolEntity;
}
