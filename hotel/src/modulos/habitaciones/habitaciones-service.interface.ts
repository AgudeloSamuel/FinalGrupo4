import { ContextoAuditoria } from '../../compartido/auditoria/interfaces/contexto-auditoria.interface.js';
import { ActualizarHabitacionInDto } from './dto/actualizar-habitacion-in-dto.js';
import { CambiarEstadoHabitacionInDto } from './dto/cambiar-estado-habitacion-in-dto.js';
import { CrearHabitacionInDto } from './dto/crear-habitacion-in-dto.js';
import { FiltrarHabitacionesInDto } from './dto/filtrar-habitaciones-in-dto.js';
import { ObtenerHabitacionOutDto } from './dto/obtener-habitacion-out-dto.js';
import { ObtenerHabitacionesOutDto } from './dto/obtener-habitaciones-out-dto.js';

export interface HabitacionesServiceInterface {
    crearHabitacion(crearHabitacionInDto: CrearHabitacionInDto, contexto: ContextoAuditoria): Promise<ObtenerHabitacionOutDto>;
    obtenerHabitaciones(filtros: FiltrarHabitacionesInDto): Promise<ObtenerHabitacionesOutDto>;
    obtenerHabitacion(habitacionId: number): Promise<ObtenerHabitacionOutDto>;
    actualizarHabitacion(habitacionId: number, actualizarHabitacionInDto: ActualizarHabitacionInDto, contexto: ContextoAuditoria): Promise<ObtenerHabitacionOutDto>;
    cambiarEstadoHabitacion(habitacionId: number, cambiarEstadoHabitacionInDto: CambiarEstadoHabitacionInDto, contexto: ContextoAuditoria): Promise<ObtenerHabitacionOutDto>;
}
