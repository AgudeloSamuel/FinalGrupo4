import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('eventos_auditoria')
export class EventoAuditoriaEntity {
    @PrimaryGeneratedColumn({ name: 'id' })
    id: number;

    @Column({ name: 'servicio_origen' })
    servicioOrigen: string;

    @Column({ name: 'tipo_evento' })
    tipoEvento: string;

    @Column({ name: 'accion' })
    accion: string;

    @Column({ name: 'usuario_id', type: 'int', nullable: true })
    usuarioId: number | null;

    @Column({ name: 'usuario', type: 'varchar', nullable: true })
    usuario: string | null;

    @Column({ name: 'rol', type: 'varchar', nullable: true })
    rol: string | null;

    @Column({ name: 'metodo', type: 'varchar', nullable: true })
    metodo: string | null;

    @Column({ name: 'ruta', type: 'varchar', nullable: true })
    ruta: string | null;

    @Column({ name: 'codigo_respuesta', type: 'int', nullable: true })
    codigoRespuesta: number | null;

    @Column({ name: 'ip', type: 'varchar', nullable: true })
    ip: string | null;

    @Column({ name: 'entidad', type: 'varchar', nullable: true })
    entidad: string | null;

    @Column({ name: 'registro_id', type: 'varchar', nullable: true })
    registroId: string | null;

    @Column({ name: 'estado_anterior', type: 'json', nullable: true })
    estadoAnterior: Record<string, unknown> | null;

    @Column({ name: 'estado_nuevo', type: 'json', nullable: true })
    estadoNuevo: Record<string, unknown> | null;

    @Column({ name: 'fecha', type: 'datetime', precision: 3 })
    fecha: Date;
}
