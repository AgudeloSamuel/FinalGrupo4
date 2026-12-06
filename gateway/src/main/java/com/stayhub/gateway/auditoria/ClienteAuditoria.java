package com.stayhub.gateway.auditoria;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.time.Duration;

@Slf4j
@Component
public class ClienteAuditoria {

    private final RestClient restClient;
    private final String claveInterna;

    public ClienteAuditoria(@Value("${AUDITORIA_SERVICE_URL:http://localhost:3003}") String auditoriaServiceUrl,
                            @Value("${AUDITORIA_CLAVE_INTERNA:clave-interna-stayhub-2026}") String claveInterna) {
        SimpleClientHttpRequestFactory fabrica = new SimpleClientHttpRequestFactory();
        fabrica.setConnectTimeout(Duration.ofSeconds(2));
        fabrica.setReadTimeout(Duration.ofSeconds(3));
        this.restClient = RestClient.builder()
                .baseUrl(auditoriaServiceUrl)
                .requestFactory(fabrica)
                .build();
        this.claveInterna = claveInterna;
    }

    @Async
    public void registrarPeticion(EventoPeticionDto evento) {
        try {
            restClient.post()
                    .uri("/api/audit/eventos")
                    .header("x-clave-interna", claveInterna)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(evento)
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientException e) {
            log.warn("No se pudo registrar la petición en Auditoría: {}", e.getMessage());
        }
    }
}
