import { ContextoAuditoria } from '../../compartido/auditoria/interfaces/contexto-auditoria.interface.js';
import { ActualizarSedeInDto } from './dto/actualizar-sede-in-dto.js';
import { CrearSedeInDto } from './dto/crear-sede-in-dto.js';
import { ObtenerSedeOutDto } from './dto/obtener-sede-out-dto.js';
import { ObtenerSedesOutDto } from './dto/obtener-sedes-out-dto.js';

export interface SedesServiceInterface {
    crearSede(crearSedeInDto: CrearSedeInDto, contexto: ContextoAuditoria): Promise<ObtenerSedeOutDto>;
    obtenerSedes(): Promise<ObtenerSedesOutDto>;
    obtenerSede(sedeId: number): Promise<ObtenerSedeOutDto>;
    actualizarSede(sedeId: number, actualizarSedeInDto: ActualizarSedeInDto, contexto: ContextoAuditoria): Promise<ObtenerSedeOutDto>;
    cambiarEstadoSede(sedeId: number, activa: boolean, contexto: ContextoAuditoria): Promise<ObtenerSedeOutDto>;
}
