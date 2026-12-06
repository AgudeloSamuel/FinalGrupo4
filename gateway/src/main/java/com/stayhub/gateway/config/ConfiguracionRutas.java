package com.stayhub.gateway.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.server.mvc.filter.BeforeFilterFunctions;
import org.springframework.cloud.gateway.server.mvc.handler.GatewayRouterFunctions;
import org.springframework.cloud.gateway.server.mvc.handler.HandlerFunctions;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.function.RouterFunction;
import org.springframework.web.servlet.function.ServerResponse;

import static org.springframework.web.servlet.function.RequestPredicates.path;

@Configuration
public class ConfiguracionRutas {

    @Value("${AUTENTICACION_SERVICE_URL:http://localhost:3001}")
    private String autenticacionServiceUrl;

    @Value("${HOTEL_SERVICE_URL:http://localhost:3002}")
    private String hotelServiceUrl;

    @Value("${AUDITORIA_SERVICE_URL:http://localhost:3003}")
    private String auditoriaServiceUrl;

    @Bean
    public RouterFunction<ServerResponse> rutaAutenticacion() {
        return GatewayRouterFunctions.route("ruta-autenticacion")
                .route(path("/api/auth/**"), HandlerFunctions.http())
                .before(BeforeFilterFunctions.uri(autenticacionServiceUrl))
                .build();
    }

    @Bean
    public RouterFunction<ServerResponse> rutaHotel() {
        return GatewayRouterFunctions.route("ruta-hotel")
                .route(path("/api/hotel/**"), HandlerFunctions.http())
                .before(BeforeFilterFunctions.uri(hotelServiceUrl))
                .build();
    }

    @Bean
    public RouterFunction<ServerResponse> rutaAuditoria() {
        return GatewayRouterFunctions.route("ruta-auditoria")
                .route(path("/api/audit/**"), HandlerFunctions.http())
                .before(BeforeFilterFunctions.uri(auditoriaServiceUrl))
                .build();
    }
}
