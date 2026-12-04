/* ==========================================================
   FacturaYa - HU01: Registrar clientes
   Este archivo hace que la pagina "reaccione" al usuario:
   cambia de vista, avisa errores mientras escribe y envia el formulario.
   ========================================================== */

// Los siete campos del formulario y la regla que debe cumplir cada uno.
// Cada regla devuelve un mensaje de error, o "" si el valor esta bien.
// Son las mismas reglas que revisa el servidor (ClienteValidador.java).
const CAMPOS = [
  { id: 'tipoIdentificacion', revisar: v =>
      v === '' ? 'El tipo de identificación es obligatorio' : '' },

  { id: 'numeroIdentificacion', revisar: v =>
      v === '' ? 'El número de identificación es obligatorio'
      : !/^[0-9A-Za-z-]{5,20}$/.test(v) ? 'El número de identificación tiene un formato inválido' : '' },

  { id: 'nombre', revisar: v =>
      v === '' ? 'El nombre o razón social es obligatorio' : '' },

  { id: 'correo', revisar: v =>
      v === '' ? 'El correo es obligatorio'
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'El correo tiene un formato inválido' : '' },

  { id: 'telefono', revisar: v =>
      v === '' ? 'El teléfono es obligatorio'
      : !/^[0-9]{7,10}$/.test(v) ? 'El teléfono solo admite números y debe tener entre 7 y 10 dígitos' : '' },

  { id: 'direccion', revisar: v =>
      v === '' ? 'La dirección es obligatoria'
      : v.length < 5 || v.length > 120 ? 'La dirección debe tener entre 5 y 120 caracteres' : '' },

  { id: 'ciudad', revisar: v =>
      v === '' ? 'La ciudad es obligatoria'
      : v.length < 2 || v.length > 80 ? 'La ciudad debe tener entre 2 y 80 caracteres' : '' }
];

// Ayuda que cambia segun el tipo de identificacion elegido
const AYUDA_NUMERO = {
  CC: 'Cédula: solo números, por ejemplo 1012345678.',
  NIT: 'NIT: con o sin guion, por ejemplo 900123456-7.',
  CE: 'Cédula de extranjería: letras o números.',
  PASAPORTE: 'Pasaporte: letras y números, tal como aparece en el documento.',
  '': 'De 5 a 20 caracteres: letras, números o guion.'
};

let clienteEnEdicion = null;
let guardando = false;

// Atajo para buscar un elemento por su id
const el = id => document.getElementById(id);


/* ---------- 1. Cambiar entre "Clientes" y "Registrar cliente" ---------- */

function mostrarVista() {
  if (location.hash === '#editar' && clienteEnEdicion === null) {
    history.replaceState(null, '', '#clientes');
  }
  const editando = location.hash === '#editar' && clienteEnEdicion !== null;
  const vista = editando || location.hash === '#registrar' ? 'registrar' : 'clientes';
  if (!editando && clienteEnEdicion !== null) {
    clienteEnEdicion = null;
    limpiarFormulario();
    ocultarMensaje();
  }
  el('tipoIdentificacion').disabled = editando;
  el('numeroIdentificacion').disabled = editando;
  el('titulo-formulario').textContent = editando ? 'Editar cliente' : 'Registrar cliente';
  el('subtitulo-formulario').textContent = editando
    ? 'El tipo y número de identificación se conservan.'
    : 'Escribe los datos personales y fiscales del cliente.';
  el('boton-limpiar').textContent = editando ? 'Cancelar' : 'Limpiar';
  if (!guardando) el('boton-guardar').textContent = editando ? 'Guardar cambios' : 'Guardar cliente';

  el('vista-clientes').hidden = vista !== 'clientes';
  el('vista-registrar').hidden = vista !== 'registrar';
  el('panel-avance').hidden = vista !== 'registrar';

  // Subraya la opcion del menu donde estamos
  document.querySelectorAll('.menu a').forEach(enlace => {
    enlace.classList.toggle('activo', enlace.dataset.vista === (editando ? 'clientes' : vista));
  });

  if (vista === 'registrar') el(editando ? 'nombre' : 'tipoIdentificacion').focus();
  else cargarClientes();
}


/* ---------- 2. Revisar los campos ---------- */

// Devuelve lo que el usuario escribio, sin espacios al inicio ni al final
function valorDe(id) {
  return el(id).value.trim();
}

// Muestra (o quita) el mensaje de error debajo de un campo
function ponerError(id, mensaje) {
  const caja = el(id).closest('.campo');
  el('error-' + id).textContent = mensaje;
  caja.classList.toggle('invalido', mensaje !== '');
  caja.classList.toggle('valido', mensaje === '' && valorDe(id) !== '');
}

// Revisa un solo campo. Devuelve true si esta bien.
function revisarCampo(campo) {
  if (el(campo.id).disabled) return true;
  const mensaje = campo.revisar(valorDe(campo.id));
  ponerError(campo.id, mensaje);
  return mensaje === '';
}

// Revisa todos los campos. Devuelve true si todos estan bien.
function revisarTodo() {
  let primerError = null;
  CAMPOS.forEach(campo => {
    if (!revisarCampo(campo) && !primerError) primerError = campo.id;
  });
  if (primerError) el(primerError).focus();   // lleva el cursor al primer campo con error
  return primerError === null;
}

// Actualiza la barra de avance del lado izquierdo
function actualizarAvance() {
  const listos = CAMPOS.filter(c => c.revisar(valorDe(c.id)) === '').length;
  const barra = el('barra-avance');
  barra.style.width = (listos / CAMPOS.length * 100) + '%';
  barra.classList.toggle('completo', listos === CAMPOS.length);
  el('avance-texto').textContent = listos + ' de ' + CAMPOS.length;
}


/* ---------- 3. Mensajes para el usuario ---------- */

// Muestra un mensaje grande arriba del formulario. tipo: exito, advertencia o error
function mostrarMensaje(tipo, texto, lista) {
  const caja = el('mensaje-formulario');
  caja.className = 'mensaje mensaje--' + tipo;
  caja.textContent = texto;

  if (lista && lista.length > 0) {
    const ul = document.createElement('ul');
    lista.forEach(item => {
      const li = document.createElement('li');
      li.textContent = item;
      ul.appendChild(li);
    });
    caja.appendChild(ul);
  }
  caja.hidden = false;
  caja.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function ocultarMensaje() {
  el('mensaje-formulario').hidden = true;
}

// Aviso flotante que desaparece solo a los 4 segundos
let temporizadorAviso;
function mostrarAviso(texto) {
  const aviso = el('aviso');
  aviso.textContent = texto;
  aviso.className = 'aviso aviso--exito';
  aviso.hidden = false;
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => { aviso.hidden = true; }, 4000);
}


/* ---------- 4. Lista "registrados en esta sesion" ---------- */

function agregarALista(cliente) {
  const fila = document.createElement('tr');
  fila.className = 'nuevo';
  [cliente.tipoIdentificacion + ' ' + cliente.numeroIdentificacion,
   cliente.nombre, cliente.correo, cliente.ciudad].forEach(texto => {
    const celda = document.createElement('td');
    celda.textContent = texto;        // textContent evita que se cuele codigo HTML
    fila.appendChild(celda);
  });
  const acciones = document.createElement('td');
  const editar = document.createElement('button');
  editar.type = 'button';
  editar.className = 'boton boton--gris';
  editar.textContent = 'Editar';
  editar.setAttribute('aria-label', 'Editar a ' + cliente.nombre);
  editar.addEventListener('click', () => {
    if (guardando) return;
    clienteEnEdicion = cliente.id;
    limpiarFormulario();
    ocultarMensaje();
    CAMPOS.forEach(({ id }) => { el(id).value = cliente[id]; });
    el('ayuda-numeroIdentificacion').textContent = 'Este dato se conserva.';
    actualizarAvance();
    // Actualiza la vista aun si el navegador ya estaba en el mismo fragmento.
    history.pushState(null, '', '#editar');
    mostrarVista();
  });

// HU03 - Boton para consultar el detalle
const ver = document.createElement('button');
ver.type = 'button';
ver.className = 'boton';
ver.textContent = 'Ver';
ver.setAttribute('aria-label', 'Ver detalle de ' + cliente.nombre);

ver.addEventListener('click', () => {
  consultarDetalle(cliente.id);
});

acciones.className = 'acciones-cliente';
acciones.appendChild(ver);

  acciones.appendChild(editar);
  fila.appendChild(acciones);
  el('tabla-clientes').prepend(fila);
}


// HU03 - Listar y buscar clientes
let versionConsulta = 0;

async function cargarClientes() {
  const version = ++versionConsulta;
  const estado = el('mensaje-lista');
  const consulta = el('buscar-cliente').value.trim();

  estado.hidden = true;
  el('mensaje-vacio').hidden = true;

  try {
    // Obtener todos los clientes para mantener el contador real
    const respuesta = await fetch('/api/clientes', {
      cache: 'no-store'
    });

    if (!respuesta.ok) {
      throw new Error('No se pudo cargar el listado');
    }

    const todos = await respuesta.json();
    let clientes = todos;
    let mensaje = '';

    // Consultar el backend de HU03 cuando hay una busqueda
    if (consulta !== '') {
      const busqueda = await fetch(
        '/api/clientes/buscar?q=' + encodeURIComponent(consulta),
        { cache: 'no-store' }
      );

      if (!busqueda.ok) {
        throw new Error('No se pudo realizar la búsqueda');
      }

      const resultado = await busqueda.json();
      clientes = resultado.clientes;
      mensaje = resultado.mensaje;
    }

    // Evitar que una respuesta anterior sobrescriba otra mas reciente
    if (version !== versionConsulta) return;

    el('tabla-clientes').replaceChildren();
    clientes.forEach(agregarALista);

    el('contador').textContent = todos.length;
    el('tabla-contenedor').hidden = clientes.length === 0;

    if (clientes.length === 0) {
      el('mensaje-vacio').textContent = consulta !== ''
        ? mensaje || 'No se encontraron resultados'
        : 'Todavía no has registrado clientes. Pulsa «Registrar cliente» para empezar.';

      el('mensaje-vacio').hidden = false;
    }

  } catch {
    if (version !== versionConsulta) return;

    el('tabla-clientes').replaceChildren();
    el('tabla-contenedor').hidden = true;

    estado.textContent =
      'No se pudo cargar el listado. Intenta nuevamente.';

    estado.hidden = false;
  }

}


/* ---------- 5. Limpiar el formulario ---------- */

function limpiarFormulario() {
  el('formulario').reset();
  CAMPOS.forEach(campo => ponerError(campo.id, ''));
  el('ayuda-numeroIdentificacion').textContent = AYUDA_NUMERO[''];
  actualizarAvance();
}


/* ---------- 6. Enviar el formulario al servidor ---------- */

async function enviarFormulario(evento) {
  evento.preventDefault();        // evita que la pagina se recargue
  if (guardando) return;
  ocultarMensaje();

  // Primero revisamos en la pagina; si hay errores, no molestamos al servidor
  if (!revisarTodo()) {
    mostrarMensaje('error', 'Revisa los campos marcados en rojo.');
    return;
  }

  const datos = {};
  CAMPOS.forEach(campo => { datos[campo.id] = valorDe(campo.id); });

  const boton = el('boton-guardar');
  const id = clienteEnEdicion;
  const editando = id !== null;
  guardando = true;
  boton.disabled = true;                // evita guardar dos veces por un doble clic
  el('boton-limpiar').disabled = true;
  boton.textContent = 'Guardando…';

  try {
    const respuesta = await fetch(editando ? '/api/clientes/' + id : '/api/clientes', {
      method: editando ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });
    const resultado = await respuesta.json();

    if (editando && respuesta.ok) {
      mostrarAviso('✔ ' + resultado.mensaje);
      location.hash = '#clientes';
    } else if (respuesta.status === 201) {
      // Todo salio bien: confirmar, limpiar y agregar a la lista
      cargarClientes();
      limpiarFormulario();
      mostrarMensaje('exito', resultado.mensaje + ': ' + resultado.cliente.nombre);
      mostrarAviso('✔ ' + resultado.mensaje);

    } else if (respuesta.status === 409) {
      // Ya existe un cliente con ese tipo y numero de identificacion
      mostrarMensaje('advertencia', resultado.mensaje);
      el('numeroIdentificacion').focus();

    } else if (respuesta.status === 400) {
      // El servidor encontro errores: los marcamos campo por campo
      const campos = resultado.campos || {};
      Object.keys(campos).forEach(id => { if (el(id)) ponerError(id, campos[id]); });
      mostrarMensaje('error', 'Corrige los siguientes datos:', resultado.errores);

    } else {
      mostrarMensaje('error', resultado.mensaje || 'No se pudo guardar el cliente. Intenta de nuevo.');
    }

  } catch (problema) {
    // No hubo conexion con el servidor
    mostrarMensaje('error', 'No hay conexión con el servidor. Revisa que la aplicación esté encendida.');

  } finally {
    guardando = false;
    boton.disabled = false;
    el('boton-limpiar').disabled = false;
    boton.textContent = clienteEnEdicion !== null ? 'Guardar cambios' : 'Guardar cliente';
    actualizarAvance();
  }
}


/* ---------- 7. Conectar todo cuando la pagina carga ---------- */

function iniciar() {
  // Cada campo se revisa al salir de el, y el error desaparece apenas se corrige
  CAMPOS.forEach(campo => {
    const entrada = el(campo.id);

    entrada.addEventListener('blur', () => revisarCampo(campo));

    entrada.addEventListener('input', () => {
      if (campo.id === 'telefono') {
        const soloDigitos = entrada.value.replace(/[^0-9]/g, '');
        if (soloDigitos !== entrada.value) {
          entrada.value = soloDigitos;
          ponerError(campo.id, 'El teléfono solo admite números y debe tener entre 7 y 10 dígitos');
          actualizarAvance();
          return;
        }
      }
      // Si el campo tenia un error, lo volvemos a revisar para quitarlo en cuanto este bien
      if (entrada.closest('.campo').classList.contains('invalido')) revisarCampo(campo);
      actualizarAvance();
    });

    entrada.addEventListener('change', actualizarAvance);
  });

  // Al elegir el tipo de identificacion cambiamos la ayuda del numero
  el('tipoIdentificacion').addEventListener('change', () => {
    el('ayuda-numeroIdentificacion').textContent = AYUDA_NUMERO[el('tipoIdentificacion').value];
  });

  el('formulario').addEventListener('submit', enviarFormulario);
  el('boton-limpiar').addEventListener('click', () => {
    if (clienteEnEdicion !== null) location.hash = '#clientes';
    else {
      limpiarFormulario();
      ocultarMensaje();
    }
  });

  window.addEventListener('hashchange', mostrarVista);
  mostrarVista();
  actualizarAvance();
}

/* ---------- HU03. Consultar detalle del cliente ---------- */

let versionDetalle = 0;

async function consultarDetalle(id) {
  const version = ++versionDetalle;
  const dialogo = el('dialogo-cliente');
  const datos = el('datos-detalle');
  const mensaje = el('mensaje-detalle');

  datos.replaceChildren();
  mensaje.textContent = 'Consultando cliente...';
  mensaje.hidden = false;

  if (!dialogo.open) dialogo.showModal();

  try {
    const respuesta = await fetch('/api/clientes/' + id, {
      cache: 'no-store'
    });

    const cliente = await respuesta.json();

    if (version !== versionDetalle || !dialogo.open) return;

    if (!respuesta.ok) {
      mensaje.textContent =
        cliente.mensaje || 'No se pudo consultar el cliente';
      return;
    }

    const campos = [
      ['Tipo de identificación', cliente.tipoIdentificacion],
      ['Número de identificación', cliente.numeroIdentificacion],
      ['Nombre o razón social', cliente.nombre],
      ['Correo electrónico', cliente.correo],
      ['Teléfono', cliente.telefono],
      ['Dirección', cliente.direccion],
      ['Ciudad', cliente.ciudad]
    ];

    campos.forEach(([etiqueta, valor]) => {
      const titulo = document.createElement('dt');
      const contenido = document.createElement('dd');

      titulo.textContent = etiqueta;
      contenido.textContent = valor || 'Sin información';

      datos.appendChild(titulo);
      datos.appendChild(contenido);
    });

    mensaje.hidden = true;

  } catch {
    if (version !== versionDetalle || !dialogo.open) return;

    mensaje.textContent =
      'No hay conexión con el servidor.';
  }
}

/* ---------- HU03. Eventos de busqueda y detalle ---------- */

function iniciarHU03() {
  el('formulario-busqueda').addEventListener('submit', evento => {
    evento.preventDefault();
    cargarClientes();
  });

  el('limpiar-busqueda').addEventListener('click', () => {
    el('buscar-cliente').value = '';
    cargarClientes();
    el('buscar-cliente').focus();
  });

  el('cerrar-detalle').addEventListener('click', () => {
    el('dialogo-cliente').close();
  });

  el('dialogo-cliente').addEventListener('close', () => {
    versionDetalle++;
  });
}

document.addEventListener('DOMContentLoaded', iniciarHU03);

document.addEventListener('DOMContentLoaded', iniciar);
