package co.facturaya;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Ruta de verificacion: abrir /api/salud muestra {"estado":"ok"} si la aplicacion esta funcionando.
 * Tambien la usan los pipelines para comprobar que el despliegue salio bien.
 */
@RestController
public class SaludController {

    @GetMapping("/api/salud")
    public Map<String, String> salud() {
        return Map.of("estado", "ok");
    }
}
