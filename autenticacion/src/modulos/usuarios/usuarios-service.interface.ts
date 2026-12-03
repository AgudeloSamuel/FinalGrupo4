import { CambiarRolInDto } from './dto/cambiar-rol-in-dto.js';
import { FiltrarUsuariosInDto } from './dto/filtrar-usuarios-in-dto.js';
import { ObtenerUsuarioOutDto } from './dto/obtener-usuario-out-dto.js';
import { ObtenerUsuariosOutDto } from './dto/obtener-usuarios-out-dto.js';

export interface UsuariosServiceInterface {
    obtenerUsuarios(filtros: FiltrarUsuariosInDto): Promise<ObtenerUsuariosOutDto>;
    obtenerUsuario(usuarioId: number): Promise<ObtenerUsuarioOutDto>;
    cambiarRol(usuarioId: number, cambiarRolInDto: CambiarRolInDto, adminId: number): Promise<ObtenerUsuarioOutDto>;
    cambiarEstado(usuarioId: number, activo: boolean, adminId: number): Promise<ObtenerUsuarioOutDto>;
}
