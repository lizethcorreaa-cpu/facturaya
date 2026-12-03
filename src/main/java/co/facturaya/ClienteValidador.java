package co.facturaya;

import org.springframework.stereotype.Component;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Revisa que los datos del formulario sean correctos.
 * Las mismas reglas se repiten en la pagina (js/app.js) para avisar mientras se escribe.
 */
@Component
public class ClienteValidador {

    private static final List<String> TIPOS = List.of("CC", "NIT", "CE", "PASAPORTE");

    // Numero de identificacion: de 5 a 20 letras, numeros o guion
    private static final Pattern NUMERO_ID = Pattern.compile("^[0-9A-Za-z-]{5,20}$");
    // Correo: algo@algo.algo
    private static final Pattern CORREO = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    // Telefono: de 7 a 10 numeros
    private static final Pattern TELEFONO = Pattern.compile("^[0-9]{7,10}$");

    /**
     * Revisa todos los campos.
     * Devuelve un mapa "campo -> mensaje de error". Si esta vacio, todo esta bien.
     */
    public Map<String, String> validar(ClienteDatos d) {
        Map<String, String> errores = new LinkedHashMap<>();

        String tipo = limpio(d.tipoIdentificacion());
        if (tipo.isEmpty()) {
            errores.put("tipoIdentificacion", "El tipo de identificación es obligatorio");
        } else if (!TIPOS.contains(tipo.toUpperCase())) {
            errores.put("tipoIdentificacion", "El tipo de identificación debe ser CC, NIT, CE o PASAPORTE");
        }

        String numero = limpio(d.numeroIdentificacion());
        if (numero.isEmpty()) {
            errores.put("numeroIdentificacion", "El número de identificación es obligatorio");
        } else if (!NUMERO_ID.matcher(numero).matches()) {
            errores.put("numeroIdentificacion", "El número de identificación tiene un formato inválido");
        }

        if (limpio(d.nombre()).isEmpty()) {
            errores.put("nombre", "El nombre o razón social es obligatorio");
        }

        String correo = limpio(d.correo());
        if (correo.isEmpty()) {
            errores.put("correo", "El correo es obligatorio");
        } else if (!CORREO.matcher(correo).matches()) {
            errores.put("correo", "El correo tiene un formato inválido");
        }

        String telefono = limpio(d.telefono());
        if (telefono.isEmpty()) {
            errores.put("telefono", "El teléfono es obligatorio");
        } else if (!TELEFONO.matcher(telefono).matches()) {
            errores.put("telefono", "El teléfono solo admite números y debe tener entre 7 y 10 dígitos");
        }

        String direccion = limpio(d.direccion());
        if (direccion.isEmpty()) {
            errores.put("direccion", "La dirección es obligatoria");
        } else if (direccion.length() < 5 || direccion.length() > 120) {
            errores.put("direccion", "La dirección debe tener entre 5 y 120 caracteres");
        }
        String ciudad = limpio(d.ciudad());
        if (ciudad.isEmpty()) {
            errores.put("ciudad", "La ciudad es obligatoria");
        } else if (ciudad.length() < 2 || ciudad.length() > 80) {
            errores.put("ciudad", "La ciudad debe tener entre 2 y 80 caracteres");
        }
        return errores;
    }

    /** Convierte los datos del formulario en un cliente: sin espacios sobrantes y con el tipo en mayusculas. */
    public Cliente aCliente(ClienteDatos d) {
        Cliente c = new Cliente();
        c.setTipoIdentificacion(limpio(d.tipoIdentificacion()).toUpperCase());
        c.setNumeroIdentificacion(limpio(d.numeroIdentificacion()));
        c.setNombre(limpio(d.nombre()));
        c.setCorreo(limpio(d.correo()));
        c.setTelefono(limpio(d.telefono()));
        c.setDireccion(limpio(d.direccion()));
        c.setCiudad(limpio(d.ciudad()));
        return c;
    }

    /** Si el texto viene vacio (null) lo trata como "", y quita los espacios del inicio y del final. */
    private String limpio(String texto) {
        return texto == null ? "" : texto.trim();
    }
}
