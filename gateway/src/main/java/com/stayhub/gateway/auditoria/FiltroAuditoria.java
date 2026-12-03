package com.stayhub.gateway.auditoria;

import com.stayhub.gateway.seguridad.FiltroAutenticacionJwt;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;

@Component
@RequiredArgsConstructor
@Order(1)
public class FiltroAuditoria extends OncePerRequestFilter {

    private final ClienteAuditoria clienteAuditoria;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        try {
            chain.doFilter(request, response);
        } finally {
            clienteAuditoria.registrarPeticion(construirEvento(request, response));
        }
    }

    private EventoPeticionDto construirEvento(HttpServletRequest request, HttpServletResponse response) {
        String ruta = request.getQueryString() == null
                ? request.getRequestURI()
                : request.getRequestURI() + "?" + request.getQueryString();
        String usuario = (String) request.getAttribute(FiltroAutenticacionJwt.ATRIBUTO_USUARIO);

        return new EventoPeticionDto(
                "GATEWAY",
                "PETICION",
                request.getMethod(),
                (Integer) request.getAttribute(FiltroAutenticacionJwt.ATRIBUTO_USUARIO_ID),
                usuario == null ? "anonimo" : usuario,
                (String) request.getAttribute(FiltroAutenticacionJwt.ATRIBUTO_ROL),
                request.getMethod(),
                ruta.length() > 255 ? ruta.substring(0, 255) : ruta,
                response.getStatus(),
                obtenerIp(request),
                Instant.now().toString()
        );
    }

    private String obtenerIp(HttpServletRequest request) {
        String ipReenviada = request.getHeader("X-Forwarded-For");
        if (ipReenviada != null && !ipReenviada.isBlank()) {
            return ipReenviada.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
