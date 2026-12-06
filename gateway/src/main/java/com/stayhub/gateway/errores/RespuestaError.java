package com.stayhub.gateway.errores;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;

public final class RespuestaError {

    private RespuestaError() {
    }

    public static void escribir(HttpServletResponse response, int statusCode, String mensaje, String ruta) throws IOException {
        response.setStatus(statusCode);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write(construirJson(statusCode, mensaje, ruta));
    }

    public static String construirJson(int statusCode, String mensaje, String ruta) {
        return String.format(
                "{\"statusCode\":%d,\"message\":\"%s\",\"timestamp\":\"%s\",\"path\":\"%s\"}",
                statusCode,
                escaparJson(mensaje),
                Instant.now(),
                escaparJson(ruta)
        );
    }

    private static String escaparJson(String texto) {
        return texto == null ? "" : texto.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
