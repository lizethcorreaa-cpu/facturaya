package co.facturaya;

/**
 * Los datos que llegan desde el formulario de la pagina (antes de validarlos).
 * Cada campo tiene el mismo nombre que su casilla en el formulario.
 */
public record ClienteDatos(
        String tipoIdentificacion,
        String numeroIdentificacion,
        String nombre,
        String correo,
        String telefono,
        String direccion,
        String ciudad) {
}
