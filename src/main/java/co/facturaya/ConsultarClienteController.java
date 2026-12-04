
package co.facturaya;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * HU03 - Consultar y buscar clientes.
 * Permite buscar por nombre o numero de identificacion
 * y consultar el detalle de un cliente registrado.
 */
@RestController
@RequestMapping("/api/clientes")
public class ConsultarClienteController {

    private final ClienteRepositorio repositorio;

    public ConsultarClienteController(ClienteRepositorio repositorio) {
        this.repositorio = repositorio;
    }

    /**
     * Busca clientes por nombre o numero de identificacion.
     * GET /api/clientes/buscar?q=texto
     */
    @GetMapping("/buscar")
    public ResponseEntity<Map<String, Object>> buscar(
            @RequestParam(name = "q", defaultValue = "") String consulta) {

        String criterio = consulta.trim().toLowerCase(Locale.ROOT);

        List<Cliente> resultados = repositorio.todos()
                .stream()
                .filter(cliente ->
                        cliente.getNombre()
                                .toLowerCase(Locale.ROOT)
                                .contains(criterio)
                        || cliente.getNumeroIdentificacion()
                                .toLowerCase(Locale.ROOT)
                                .contains(criterio))
                .toList();

        if (resultados.isEmpty()) {
            return ResponseEntity.ok(Map.of(
                    "mensaje", "No se encontraron resultados",
                    "clientes", resultados
            ));
        }

        return ResponseEntity.ok(Map.of(
                "mensaje", "Consulta realizada correctamente",
                "clientes", resultados
        ));
    }

    /**
     * Consulta el detalle de un cliente por su ID interno.
     * GET /api/clientes/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> consultarDetalle(@PathVariable("id") int id) {

        Cliente cliente = repositorio.buscar(id);

        if (cliente == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                            "mensaje", "Cliente no encontrado"
                    ));
        }

        return ResponseEntity.ok(cliente);
    }
}
