package co.facturaya;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;

/**
 * Guarda los clientes y los conserva en un archivo, para que la informacion
 * no se pierda cuando la aplicacion se reinicia o se vuelve a desplegar.
 */
final class Almacen {
    private Almacen() {}

    /** Ruta del archivo. Se puede cambiar con la variable de entorno DATOS. */
    private static final Path ARCHIVO =
            Paths.get(System.getenv().getOrDefault("DATOS", "clientes.json"));

    /** Orden en el que se escriben los campos de cada cliente. */
    private static final List<String> CAMPOS = List.of("tipoIdentificacion", "numeroIdentificacion",
            "nombre", "correo", "telefono", "direccion", "ciudad");

    static final List<Map<String, Object>> clientes = new ArrayList<>();
    private static int siguienteId = 1;

    static { cargar(); }

    static int nuevoId() { return siguienteId++; }

    static Map<String, Object> buscarPorId(int id) {
        for (Map<String, Object> c : clientes) if ((int) c.get("id") == id) return c;
        return null;
    }

    /** Hay otro cliente (distinto de idIgnorar) con el mismo tipo y numero de identificacion? */
    static boolean existeDuplicado(Map<String, Object> c, int idIgnorar) {
        for (Map<String, Object> x : clientes) {
            if ((int) x.get("id") != idIgnorar
                    && x.get("tipoIdentificacion").equals(c.get("tipoIdentificacion"))
                    && x.get("numeroIdentificacion").equals(c.get("numeroIdentificacion"))) return true;
        }
        return false;
    }

    /** Escribe la lista completa en el archivo. Se llama despues de cada cambio. */
    static void guardar() {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < clientes.size(); i++) {
            if (i > 0) sb.append(',');
            sb.append(Json.objeto(clientes.get(i)));
        }
        sb.append(']');
        try {
            Path padre = ARCHIVO.toAbsolutePath().getParent();
            if (padre != null) Files.createDirectories(padre);
            Files.writeString(ARCHIVO, sb.toString(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            System.out.println("No se pudo guardar el archivo de clientes: " + e.getMessage());
        }
    }

    /** Lee el archivo al arrancar. Si no existe o esta dañado, empieza con la lista vacia. */
    private static void cargar() {
        if (!Files.isReadable(ARCHIVO)) return;
        try {
            String texto = Files.readString(ARCHIVO, StandardCharsets.UTF_8).trim();
            int mayor = 0;
            for (String objeto : Json.separarObjetos(texto)) {
                Map<String, String> d = Json.leer(objeto);
                Map<String, Object> c = new LinkedHashMap<>();
                for (String campo : CAMPOS) c.put(campo, d.getOrDefault(campo, ""));
                int id = Integer.parseInt(d.getOrDefault("id", "0"));
                c.put("id", id);
                clientes.add(c);
                if (id > mayor) mayor = id;
            }
            siguienteId = mayor + 1;
            System.out.println("Clientes recuperados del archivo: " + clientes.size());
        } catch (Exception e) {
            clientes.clear();
            siguienteId = 1;
            System.out.println("No se pudo leer el archivo de clientes, se empieza vacio: " + e.getMessage());
        }
    }
}
