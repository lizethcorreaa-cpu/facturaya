# FacturaYa

FacturaYa es una aplicación web para gestionar los datos personales y fiscales de los clientes. Usa Java y Spring Boot para la API, HTML, CSS y JavaScript para la interfaz, y un archivo JSON para conservar los registros.

## HU02 — Modificar datos del cliente

**Desarrollada por Yeraldin Cuervo.**

Desde **Clientes → Editar**, el usuario puede consultar los datos actuales y actualizar el nombre o razón social, el correo, el teléfono, la dirección y la ciudad del cliente. La identificación se muestra deshabilitada y se conserva al guardar. El formulario indica qué campos deben corregirse y muestra una confirmación cuando la actualización queda guardada.

## TK-02 — Reglas

- Se pueden editar nombre o razón social, correo, teléfono, dirección y ciudad.
- Los cinco campos son obligatorios. El sistema quita los espacios de los extremos.
- El correo debe tener el formato `nombre@dominio.ext` y el teléfono debe contener de 7 a 10 dígitos.
- La dirección admite de 5 a 120 caracteres y la ciudad de 2 a 80, sin contar espacios en los extremos.
- El ID interno se conserva. El tipo y número de identificación se muestran bloqueados. La API valida ambos y rechaza cambios con errores por campo.
- La actualización de un ID inexistente responde 404. El sistema confirma únicamente después de persistir los cambios.

## TK-03 — Datos de prueba

En una instancia local con datos de prueba, registrar **Comercial Andina SAS**, NIT **900123456-7**, correo **contacto@example.com**, teléfono **3001234567**, dirección **Calle 10 # 20-30**, ciudad **Manizales**.

| Caso | Datos o acción | Resultado esperado |
| --- | --- | --- |
| Precarga | Abrir Clientes → Editar | Los siete campos muestran su valor actual. |
| Actualización válida | Cambiar correo a `ventas@example.com` y ciudad a Pereira | Confirmación y datos nuevos al reabrir o reiniciar. |
| Obligatoriedad | Borrar los cinco campos editables | Error por campo, sin alterar el registro. |
| Formatos | Correo `ventas@empresa`, teléfono `ABC123` | El correo se marca como inválido. El formulario descarta las letras del teléfono y la API las rechaza si se envían directamente. |
| Longitud | Dirección `C 1` o de 121 caracteres, ciudad `X` o de 81 caracteres | Error en cada campo fuera de su rango. |
| Datos restringidos | Enviar un PUT con tipo `CC` y número `9999999999` | HTTP 400 para ambos campos. La identificación original se conserva. |
| Cancelación | Cambiar la ciudad y pulsar Cancelar | Regresa al listado sin guardar. |
| Cliente inexistente | Enviar un PUT con los datos válidos a un ID inexistente | HTTP 404 sin confirmación. |

## Prueba local

Con Java 17 o posterior y Maven, ejecuta desde la raíz del repositorio:

```powershell
mvn package
java -jar target/facturaya.jar --server.address=127.0.0.1 --server.port=8082 --app.archivo-datos=target/hu02/clientes.json
```

Abre [FacturaYa en local](http://127.0.0.1:8082/#clientes) y registra el cliente de prueba si el listado está vacío.

### Pruebas con JMeter

El [plan HU02](jmeter/HU02-editar.jmx) crea un cliente de prueba con una identificación distinta en cada ejecución. Comprueba la consulta inicial, los campos obligatorios, los formatos y longitudes, el bloqueo de la identificación, el mensaje de confirmación y la lectura de los datos guardados. Ejecuta el plan con Apache JMeter 5.6.3 y la app local en marcha:

```powershell
jmeter -n -t jmeter/HU02-editar.jmx -l target/hu02-jmeter.jtl
```

Para otro puerto, agrega `-Jport=8080`. Usa un archivo de datos de prueba, pues cada ejecución deja un cliente registrado. Para una nueva ejecución, elige otro nombre de informe `.jtl`.
