package co.facturaya;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Punto de entrada de FacturaYa.
 * Al ejecutar este archivo se enciende el servidor y se publica la pagina web
 * (carpeta resources/static) junto con la API (carpeta co.facturaya).
 */
@SpringBootApplication
public class FacturaYaApplication {

    public static void main(String[] args) {
        SpringApplication.run(FacturaYaApplication.class, args);
    }
}
