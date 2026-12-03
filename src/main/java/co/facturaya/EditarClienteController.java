package co.facturaya;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/clientes")
public class EditarClienteController {
    private final ClienteRepositorio repositorio;
    private final ClienteValidador validador;

    public EditarClienteController(ClienteRepositorio repositorio, ClienteValidador validador) {
        this.repositorio = repositorio;
        this.validador = validador;
    }

    @GetMapping
    public List<Cliente> listar() {
        return repositorio.todos();
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> editar(@PathVariable int id, @RequestBody ClienteDatos datos) {
        Cliente actual = repositorio.buscar(id);
        if (actual == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("mensaje", "Cliente no encontrado"));
        }

        Map<String, String> errores = validador.validar(datos);
        Cliente cliente = validador.aCliente(datos);
        if (!actual.getTipoIdentificacion().equals(cliente.getTipoIdentificacion())) {
            errores.putIfAbsent("tipoIdentificacion", "El tipo de identificación no se puede modificar");
        }
        if (!actual.getNumeroIdentificacion().equals(cliente.getNumeroIdentificacion())) {
            errores.putIfAbsent("numeroIdentificacion", "El número de identificación no se puede modificar");
        }
        if (!errores.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("campos", errores, "errores", List.copyOf(errores.values())));
        }

        cliente.setId(id);
        try {
            repositorio.actualizar(cliente);
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(Map.of("mensaje", "No se pudieron guardar los cambios"));
        }
        return ResponseEntity.ok(Map.of("mensaje", "Datos del cliente actualizados correctamente", "cliente", cliente));
    }
}
