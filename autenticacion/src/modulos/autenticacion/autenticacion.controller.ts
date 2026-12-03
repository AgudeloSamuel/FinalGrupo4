import { Body, Controller, Get, HttpCode, Inject, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AUTENTICACION_SERVICE } from './tokens.js';
import type { AutenticacionServiceInterface } from './autenticacion-service.interface.js';
import { RegistroInDto } from './dto/registro-in-dto.js';
import { RegistroOutDto } from './dto/registro-out-dto.js';
import { LoginInDto } from './dto/login-in-dto.js';
import { LoginOutDto } from './dto/login-out-dto.js';
import { PerfilOutDto } from './dto/perfil-out-dto.js';
import { AutenticacionJwtGuard } from './guards/autenticacion-jwt.guard.js';
import type { PeticionAutenticada } from './interfaces/jwt-payload.interface.js';

@ApiTags('Autenticación')
@Controller('')
export class AutenticacionController {
    constructor(
        @Inject(AUTENTICACION_SERVICE)
        private readonly autenticacionService: AutenticacionServiceInterface,
    ) {}

    @Post('registro')
    @ApiOperation({ summary: 'Registrar un usuario nuevo con rol HUESPED (público)' })
    @ApiResponse({ status: 409, description: 'El correo ya está registrado' })
    registrar(@Body() dto: RegistroInDto): Promise<RegistroOutDto> {
        return this.autenticacionService.registrar(dto);
    }

    @Post('login')
    @HttpCode(200)
    @ApiOperation({ summary: 'Iniciar sesión y obtener el JWT (público)' })
    @ApiResponse({ status: 401, description: 'Credenciales inválidas o usuario inactivo' })
    iniciarSesion(@Body() dto: LoginInDto): Promise<LoginOutDto> {
        return this.autenticacionService.iniciarSesion(dto);
    }

    @Get('perfil')
    @UseGuards(AutenticacionJwtGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Consultar los datos del token (cualquier rol)' })
    @ApiResponse({ status: 401, description: 'Falta el token o es inválido' })
    obtenerPerfil(@Req() peticion: PeticionAutenticada): PerfilOutDto {
        const usuario = peticion.user!;
        return { id: usuario.usuarioId, correo: usuario.correo, rol: usuario.rol };
    }
}
