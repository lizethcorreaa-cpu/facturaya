package co.facturaya;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Repository;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;

/**
 * Aqui se guardan los clientes.
 * Viven en la memoria de la aplicacion y ademas quedan escritos en un archivo,
 * para que no se pierdan cuando la aplicacion se reinicia o se vuelve a desplegar.
 * "synchronized" evita problemas si dos personas guardan al mismo tiempo.
 */
@Repository
public class ClienteRepositorio {

    private final List<Cliente> clientes = new ArrayList<>();
    private final ObjectMapper json = new ObjectMapper();
    private final File archivo;
    private int siguienteId = 1;

    /** La ruta del archivo se configura en application.properties. */
    public ClienteRepositorio(@Value("${app.archivo-datos:clientes.json}") String rutaArchivo) {
        this.archivo = new File(rutaArchivo);
        cargar();
    }

    /** Guarda un cliente nuevo, le asigna su numero (id) y lo escribe en el archivo. */
    public synchronized Cliente guardar(Cliente cliente) {
        cliente.setId(siguienteId++);
        clientes.add(cliente);
        escribirArchivo();
        return cliente;
    }

    /** Dice si ya existe un cliente con ese tipo y numero de identificacion. */
    public synchronized boolean existe(String tipoIdentificacion, String numeroIdentificacion) {
        for (Cliente c : clientes) {
            if (c.getTipoIdentificacion().equals(tipoIdentificacion)
                    && c.getNumeroIdentificacion().equals(numeroIdentificacion)) {
                return true;
            }
        }
        return false;
    }

    /** Devuelve una copia de la lista de clientes (la usaran las demas historias). */
    public synchronized List<Cliente> todos() {
        return new ArrayList<>(clientes);
    }

    public synchronized Cliente buscar(int id) {
        return clientes.stream().filter(c -> c.getId() == id).findFirst().orElse(null);
    }

    public synchronized void actualizar(Cliente cliente) throws IOException {
        int indice = clientes.indexOf(buscar(cliente.getId()));
        List<Cliente> actualizados = new ArrayList<>(clientes);
        actualizados.set(indice, cliente);
        Path destino = archivo.toPath().toAbsolutePath();
        Files.createDirectories(destino.getParent());
        Path temporal = Files.createTempFile(destino.getParent(), "clientes-", ".tmp");
        try {
            json.writerWithDefaultPrettyPrinter().writeValue(temporal.toFile(), actualizados);
            Files.move(temporal, destino, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
            clientes.set(indice, cliente);
        } finally {
            Files.deleteIfExists(temporal);
        }
    }

    /**
     * Escribe la lista completa en el archivo.
     * Las historias que modifiquen un cliente deben llamar a este metodo despues
     * del cambio, para que quede guardado.
     */
    public synchronized void escribirArchivo() {
        try {
            File carpeta = archivo.getAbsoluteFile().getParentFile();
            if (carpeta != null) carpeta.mkdirs();
            json.writerWithDefaultPrettyPrinter().writeValue(archivo, clientes);
        } catch (IOException e) {
            System.out.println("No se pudo guardar el archivo de clientes: " + e.getMessage());
        }
    }

    /** Lee el archivo al arrancar. Si no existe o esta dañado, empieza con la lista vacia. */
    private void cargar() {
        if (!archivo.isFile()) return;
        try {
            List<Cliente> leidos = json.readValue(archivo, new TypeReference<List<Cliente>>() {});
            clientes.addAll(leidos);
            for (Cliente c : clientes) {
                if (c.getId() >= siguienteId) siguienteId = c.getId() + 1;
            }
            System.out.println("Clientes recuperados del archivo: " + clientes.size());
        } catch (IOException e) {
            clientes.clear();
            siguienteId = 1;
            System.out.println("No se pudo leer el archivo de clientes, se empieza vacio: " + e.getMessage());
        }
    }
}
