import { ContextoAuditoria } from '../../compartido/auditoria/interfaces/contexto-auditoria.interface.js';
import { ActualizarTipoHabitacionInDto } from './dto/actualizar-tipo-habitacion-in-dto.js';
import { CrearTipoHabitacionInDto } from './dto/crear-tipo-habitacion-in-dto.js';
import { ObtenerTipoHabitacionOutDto } from './dto/obtener-tipo-habitacion-out-dto.js';
import { ObtenerTiposHabitacionOutDto } from './dto/obtener-tipos-habitacion-out-dto.js';

export interface TiposHabitacionServiceInterface {
    crearTipoHabitacion(crearTipoHabitacionInDto: CrearTipoHabitacionInDto, contexto: ContextoAuditoria): Promise<ObtenerTipoHabitacionOutDto>;
    obtenerTiposHabitacion(): Promise<ObtenerTiposHabitacionOutDto>;
    obtenerTipoHabitacion(tipoHabitacionId: number): Promise<ObtenerTipoHabitacionOutDto>;
    actualizarTipoHabitacion(tipoHabitacionId: number, actualizarTipoHabitacionInDto: ActualizarTipoHabitacionInDto, contexto: ContextoAuditoria): Promise<ObtenerTipoHabitacionOutDto>;
    eliminarTipoHabitacion(tipoHabitacionId: number, contexto: ContextoAuditoria): Promise<void>;
}
