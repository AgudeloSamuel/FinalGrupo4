package com.stayhub.gateway.seguridad;

import com.stayhub.gateway.errores.RespuestaError;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
@Order(2)
public class FiltroAutenticacionJwt extends OncePerRequestFilter {

    public static final String ATRIBUTO_USUARIO_ID = "usuarioId";
    public static final String ATRIBUTO_USUARIO = "usuario";
    public static final String ATRIBUTO_ROL = "rol";

    private static final List<String> RUTAS_PUBLICAS = List.of(
            "/api/auth/login",
            "/api/auth/registro"
    );

    private final UtilJwt utilJwt;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {

        String ruta = request.getRequestURI();
        if (RUTAS_PUBLICAS.contains(ruta)) {
            chain.doFilter(request, response);
            return;
        }

        String encabezado = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (encabezado == null || !encabezado.startsWith("Bearer ")) {
            RespuestaError.escribir(response, HttpServletResponse.SC_UNAUTHORIZED, "Falta el token", ruta);
            return;
        }

        Optional<Claims> claims = utilJwt.validarToken(encabezado.substring(7));
        if (claims.isEmpty()) {
            RespuestaError.escribir(response, HttpServletResponse.SC_UNAUTHORIZED, "Token inválido o expirado", ruta);
            return;
        }

        request.setAttribute(ATRIBUTO_USUARIO_ID, claims.get().get("usuarioId", Integer.class));
        request.setAttribute(ATRIBUTO_USUARIO, claims.get().get("correo", String.class));
        request.setAttribute(ATRIBUTO_ROL, claims.get().get("rol", String.class));
        chain.doFilter(request, response);
    }
}
