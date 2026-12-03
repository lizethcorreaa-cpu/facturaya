package co.facturaya;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.net.InetSocketAddress;

/**
 * FacturaYa - Sprint 1: Gestion de clientes.
 * Arranca el servidor y envia cada peticion a la historia de usuario correspondiente.
 */
public class App {

    public static void main(String[] args) throws IOException {
        int puerto = Integer.parseInt(System.getenv().getOrDefault("PORT", "8080"));
        HttpServer server = HttpServer.create(new InetSocketAddress(puerto), 0);
        server.createContext("/", App::manejar);
        server.start();
        System.out.println("FacturaYa escuchando en el puerto " + puerto);
    }

    private static synchronized void manejar(HttpExchange ex) throws IOException {
        try {
            String ruta = ex.getRequestURI().getPath();

            if (ruta.equals("/") || ruta.equals("/index.html")) { Http.pagina(ex); return; }
            if (ruta.equals("/api/salud")) { Http.responder(ex, 200, "{\"estado\":\"ok\"}"); return; }

            Http.responder(ex, 404, "{\"mensaje\":\"Ruta no encontrada\"}");
        } catch (Exception e) {
            Http.responder(ex, 500, "{\"mensaje\":\"Error interno\"}");
        }
    }
}
