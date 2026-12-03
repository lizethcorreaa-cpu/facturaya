package co.facturaya;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * HU01 - Registrar clientes (FACT-5).
 * Recibe el formulario de la pagina en POST /api/clientes y responde:
 *   201 -> el cliente se registro bien
 *   400 -> faltan datos o tienen un formato incorrecto
 *   409 -> ya existe un cliente con ese tipo y numero de identificacion
 */
@RestController
public class RegistrarClienteController {

    private final ClienteRepositorio repositorio;
    private final ClienteValidador validador;

    // Spring entrega aqui, automaticamente, las dos piezas que necesitamos
    public RegistrarClienteController(ClienteRepositorio repositorio, ClienteValidador validador) {
        this.repositorio = repositorio;
        this.validador = validador;
    }

    @PostMapping("/api/clientes")
    public ResponseEntity<Map<String, Object>> registrar(@RequestBody ClienteDatos datos) {

        // Criterio: si hay campos vacios o con formato incorrecto, mostrar que debe corregir
        Map<String, String> errores = validador.validar(datos);
        if (!errores.isEmpty()) {
            Map<String, Object> respuesta = new LinkedHashMap<>();
            respuesta.put("errores", new ArrayList<>(errores.values()));   // lista de mensajes
            respuesta.put("campos", errores);                              // mensaje de cada campo
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(respuesta);
        }

        // Criterio: si ya existe el mismo tipo y numero de identificacion, advertir y no registrar
        Cliente cliente = validador.aCliente(datos);
        if (repositorio.existe(cliente.getTipoIdentificacion(), cliente.getNumeroIdentificacion())) {
            Map<String, Object> respuesta = new LinkedHashMap<>();
            respuesta.put("mensaje", "Advertencia: ya existe un cliente con ese tipo y número de identificación");
            return ResponseEntity.status(HttpStatus.CONFLICT).body(respuesta);
        }

        // Criterio: registro correcto, guardar y mostrar mensaje de confirmacion
        repositorio.guardar(cliente);
        Map<String, Object> respuesta = new LinkedHashMap<>();
        respuesta.put("mensaje", "Cliente registrado correctamente");
        respuesta.put("cliente", cliente);
        return ResponseEntity.status(HttpStatus.CREATED).body(respuesta);
    }
}
