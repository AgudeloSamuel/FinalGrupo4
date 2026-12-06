import { LoginInDto } from './dto/login-in-dto.js';
import { LoginOutDto } from './dto/login-out-dto.js';
import { RegistroInDto } from './dto/registro-in-dto.js';
import { RegistroOutDto } from './dto/registro-out-dto.js';

export interface AutenticacionServiceInterface {
    registrar(registroInDto: RegistroInDto): Promise<RegistroOutDto>;
    iniciarSesion(loginInDto: LoginInDto): Promise<LoginOutDto>;
}
