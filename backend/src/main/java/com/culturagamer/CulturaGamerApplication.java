package com.culturagamer;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Clase principal de la aplicación.
 * @SpringBootApplication habilita la autoconfiguración de Spring Boot,
 * el escaneo de componentes y la configuración automática.
 */
@SpringBootApplication
public class CulturaGamerApplication {

    public static void main(String[] args) {
        SpringApplication.run(CulturaGamerApplication.class, args);
    }
}
