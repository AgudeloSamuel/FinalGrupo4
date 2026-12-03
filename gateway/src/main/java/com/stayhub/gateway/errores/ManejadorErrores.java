package com.stayhub.gateway.errores;

import org.springframework.boot.webmvc.error.DefaultErrorAttributes;
import org.springframework.boot.web.error.ErrorAttributeOptions;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.WebRequest;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@Component
public class ManejadorErrores extends DefaultErrorAttributes {

    @Override
    public Map<String, Object> getErrorAttributes(WebRequest webRequest, ErrorAttributeOptions options) {
        Map<String, Object> atributosOriginales = super.getErrorAttributes(webRequest, options);
        int statusCode = (int) atributosOriginales.getOrDefault("status", 500);

        Map<String, Object> respuesta = new LinkedHashMap<>();
        respuesta.put("statusCode", statusCode);
        respuesta.put("message", statusCode >= 500
                ? "El servicio solicitado no está disponible en este momento"
                : atributosOriginales.getOrDefault("error", "Error en la petición"));
        respuesta.put("timestamp", Instant.now().toString());
        respuesta.put("path", atributosOriginales.getOrDefault("path", ""));
        return respuesta;
    }
}
