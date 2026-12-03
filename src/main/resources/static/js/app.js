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
      : !/^[0-9]{7,10}$/.test(v) ? 'El teléfono debe tener entre 7 y 10 dígitos' : '' },

  { id: 'direccion', revisar: v =>
      v === '' ? 'La dirección es obligatoria' : '' },

  { id: 'ciudad', revisar: v =>
      v === '' ? 'La ciudad es obligatoria' : '' }
];

// Ayuda que cambia segun el tipo de identificacion elegido
const AYUDA_NUMERO = {
  CC: 'Cédula: solo números, por ejemplo 1012345678.',
  NIT: 'NIT: con o sin guion, por ejemplo 900123456-7.',
  CE: 'Cédula de extranjería: letras o números.',
  PASAPORTE: 'Pasaporte: letras y números, tal como aparece en el documento.',
  '': 'De 5 a 20 caracteres: letras, números o guion.'
};

// Clientes registrados mientras la pagina esta abierta
const registradosEnSesion = [];

// Atajo para buscar un elemento por su id
const el = id => document.getElementById(id);


/* ---------- 1. Cambiar entre "Clientes" y "Registrar cliente" ---------- */

function mostrarVista() {
  const vista = location.hash === '#registrar' ? 'registrar' : 'clientes';

  el('vista-clientes').hidden = vista !== 'clientes';
  el('vista-registrar').hidden = vista !== 'registrar';
  el('panel-avance').hidden = vista !== 'registrar';

  // Subraya la opcion del menu donde estamos
  document.querySelectorAll('.menu a').forEach(enlace => {
    enlace.classList.toggle('activo', enlace.dataset.vista === vista);
  });

  if (vista === 'registrar') el('tipoIdentificacion').focus();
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
  registradosEnSesion.push(cliente);

  const fila = document.createElement('tr');
  fila.className = 'nuevo';
  [cliente.tipoIdentificacion + ' ' + cliente.numeroIdentificacion,
   cliente.nombre, cliente.correo, cliente.ciudad].forEach(texto => {
    const celda = document.createElement('td');
    celda.textContent = texto;        // textContent evita que se cuele codigo HTML
    fila.appendChild(celda);
  });
  el('tabla-clientes').prepend(fila);   // el mas reciente queda arriba

  el('mensaje-vacio').hidden = true;
  el('tabla-contenedor').hidden = false;
  el('contador').textContent = registradosEnSesion.length;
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
  ocultarMensaje();

  // Primero revisamos en la pagina; si hay errores, no molestamos al servidor
  if (!revisarTodo()) {
    mostrarMensaje('error', 'Revisa los campos marcados en rojo.');
    return;
  }

  const datos = {};
  CAMPOS.forEach(campo => { datos[campo.id] = valorDe(campo.id); });

  const boton = el('boton-guardar');
  boton.disabled = true;                // evita guardar dos veces por un doble clic
  boton.textContent = 'Guardando…';

  try {
    const respuesta = await fetch('/api/clientes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });
    const resultado = await respuesta.json();

    if (respuesta.status === 201) {
      // Todo salio bien: confirmar, limpiar y agregar a la lista
      agregarALista(resultado.cliente);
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
      mostrarMensaje('error', 'Corrige lo siguiente para poder registrar:', resultado.errores);

    } else {
      mostrarMensaje('error', 'No se pudo registrar el cliente. Intenta de nuevo.');
    }

  } catch (problema) {
    // No hubo conexion con el servidor
    mostrarMensaje('error', 'No hay conexión con el servidor. Revisa que la aplicación esté encendida.');

  } finally {
    boton.disabled = false;
    boton.textContent = 'Guardar cliente';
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
      // El telefono solo acepta numeros: quitamos cualquier otra cosa que se escriba
      if (campo.id === 'telefono') {
        entrada.value = entrada.value.replace(/[^0-9]/g, '');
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
  el('boton-limpiar').addEventListener('click', () => { limpiarFormulario(); ocultarMensaje(); });

  window.addEventListener('hashchange', mostrarVista);
  mostrarVista();
  actualizarAvance();
}

document.addEventListener('DOMContentLoaded', iniciar);
