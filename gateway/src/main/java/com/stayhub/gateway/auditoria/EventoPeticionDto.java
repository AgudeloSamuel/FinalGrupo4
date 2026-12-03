package com.stayhub.gateway.auditoria;

public record EventoPeticionDto(
        String servicioOrigen,
        String tipoEvento,
        String accion,
        Integer usuarioId,
        String usuario,
        String rol,
        String metodo,
        String ruta,
        Integer codigoRespuesta,
        String ip,
        String fecha
) {
}
