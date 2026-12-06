
// ========================================
// BIBLIOWEB - CONEXIÓN CON MICROSERVICIOS
// ========================================

// Direcciones de las tres APIs REST
const API_USUARIOS = 'http://127.0.0.1:3001';
const API_LIBROS = 'http://127.0.0.1:3002';
const API_PRESTAMOS = 'http://127.0.0.1:3003';

// Variables para almacenar los datos consultados
let usuarios = [];
let libros = [];
let prestamos = [];
let librosDisponibles = [];
let temporizador;

// ========================================
// FUNCIONES GENERALES
// ========================================

// Realizamos peticiones HTTP a las APIs REST
async function peticion(url, metodo = 'GET', datos = null) {
    const opciones = {
        method: metodo
    };

    if (datos !== null) {
        opciones.headers = {
            'Content-Type': 'application/json'
        };

        opciones.body = JSON.stringify(datos);
    }

    const respuesta = await fetch(url, opciones);
    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(
            resultado.mensaje || 'Error en la solicitud'
        );
    }

    return resultado;
}

// Mostramos notificaciones al usuario
function notificar(mensaje, tipo = 'exito') {
    const elemento = document.getElementById('notificacion');

    clearTimeout(temporizador);

    elemento.textContent = mensaje;
    elemento.className = `visible ${tipo}`;

    temporizador = setTimeout(() => {
        elemento.className = '';
    }, 4500);
}

// Protegemos el contenido que se muestra en las tablas
function escaparHTML(valor) {
    return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Formateamos las fechas recibidas desde MariaDB
function formatearFecha(valor) {
    if (!valor) return '—';

    const fecha = String(valor).slice(0, 10);
    const partes = fecha.split('-');

    if (partes.length !== 3) return '—';

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

// Obtenemos la fecha local en formato AAAA-MM-DD
function fechaLocal(fecha = new Date()) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
}

// Comprobamos la disponibilidad de un libro
function estaDisponible(libro) {
    return libro.disponible === true ||
           Number(libro.disponible) === 1;
}

// Mostramos un mensaje cuando una tabla no tiene registros
function filaVacia(columnas, mensaje) {
    return `
        <tr>
            <td colspan="${columnas}" class="sin-datos">
                ${escaparHTML(mensaje)}
            </td>
        </tr>
    `;
}

// ========================================
// NAVEGACIÓN ENTRE SECCIONES
// ========================================

const titulos = {
    inicio: 'Panel principal',
    usuarios: 'Gestión de usuarios',
    libros: 'Gestión de libros',
    prestamos: 'Registro de préstamos',
    historial: 'Historial de préstamos'
};

// Activamos la sección seleccionada
function mostrarSeccion(nombre) {

    document.querySelectorAll('.seccion').forEach(seccion => {
        seccion.classList.toggle(
            'activa',
            seccion.id === nombre
        );
    });

    document.querySelectorAll('.menu-item').forEach(boton => {
        boton.classList.toggle(
            'activo',
            boton.dataset.seccion === nombre
        );
    });

    document.getElementById('titulo-pagina').textContent =
        titulos[nombre];

    document.querySelector('.sidebar')
        .classList.remove('abierta');

    window.scrollTo(0, 0);

    // Actualizamos los datos al cambiar de sección
    cargarDatos();
}

// ========================================
// CONSULTA DE LOS MICROSERVICIOS
// ========================================

// Actualizamos los indicadores de conexión
function estadoServicio(nombre, conectado) {
    const elemento = document.getElementById(
        `estado-${nombre}`
    );

    elemento.textContent = conectado
        ? 'Conectado'
        : 'Desconectado';

    elemento.className = conectado
        ? 'estado conectado'
        : 'estado desconectado';
}

// Consultamos las tres APIs de manera independiente
async function cargarDatos() {

    const resultados = await Promise.allSettled([
        peticion(`${API_USUARIOS}/usuarios`),
        peticion(`${API_LIBROS}/libros`),
        peticion(`${API_PRESTAMOS}/prestamos`),
        peticion(`${API_LIBROS}/libros/disponibles`)
    ]);

    const usuariosOK = resultados[0].status === 'fulfilled';
    const librosOK = resultados[1].status === 'fulfilled';
    const prestamosOK = resultados[2].status === 'fulfilled';
    const disponiblesOK = resultados[3].status === 'fulfilled';

    usuarios = usuariosOK ? resultados[0].value : [];
    libros = librosOK ? resultados[1].value : [];
    prestamos = prestamosOK ? resultados[2].value : [];

    librosDisponibles = disponiblesOK
        ? resultados[3].value
        : [];

    estadoServicio('usuarios', usuariosOK);
    estadoServicio('libros', librosOK && disponiblesOK);
    estadoServicio('prestamos', prestamosOK);

    // Actualizamos las estadísticas del panel principal
    document.getElementById('total-usuarios').textContent =
        usuariosOK ? usuarios.length : '—';

    document.getElementById('total-libros').textContent =
        librosOK ? libros.length : '—';

    document.getElementById('total-disponibles').textContent =
        disponiblesOK ? librosDisponibles.length : '—';

    document.getElementById('total-prestamos').textContent =
        prestamosOK
            ? prestamos.filter(p => p.estado === 'Activo').length
            : '—';

    // Actualizamos todos los componentes de la interfaz
    mostrarUsuarios();
    mostrarLibros();
    mostrarPrestamos();
    mostrarRecientes();
    cargarSelectores();

    // Evitamos mostrar datos vacíos como si fueran consultas exitosas
    if (!usuariosOK) {
        document.getElementById('tabla-usuarios').innerHTML =
            filaVacia(6, 'No se pudo conectar con Usuarios');
    }

    if (!librosOK) {
        document.getElementById('tabla-libros').innerHTML =
            filaVacia(6, 'No se pudo conectar con Libros');
    }

    if (!prestamosOK) {
        document.getElementById('tabla-prestamos').innerHTML =
            filaVacia(6, 'No se pudo conectar con Préstamos');

        document.getElementById('tabla-recientes').innerHTML =
            filaVacia(4, 'Historial no disponible');
    }

    if (!usuariosOK || !librosOK ||
        !prestamosOK || !disponiblesOK) {

        notificar(
            'Uno o más microservicios no están disponibles',
            'advertencia'
        );
    }
}

// ========================================
// MICROSERVICIO DE USUARIOS
// ========================================

// Mostramos los usuarios registrados y permitimos búsquedas
function mostrarUsuarios() {

    const tabla = document.getElementById('tabla-usuarios');

    const busqueda = document
        .getElementById('buscar-usuario')
        .value.toLowerCase().trim();

    const filtrados = usuarios.filter(usuario =>
        `${usuario.nombre} ${usuario.apellido}
         ${usuario.cedula} ${usuario.correo}`
            .toLowerCase().includes(busqueda)
    );

    if (filtrados.length === 0) {
        tabla.innerHTML = filaVacia(
            6,
            'No se encontraron usuarios'
        );
        return;
    }

    tabla.innerHTML = filtrados.map(usuario => `
        <tr>
            <td>${escaparHTML(usuario.id)}</td>
            <td>${escaparHTML(usuario.nombre)}</td>
            <td>${escaparHTML(usuario.apellido)}</td>
            <td>${escaparHTML(usuario.cedula)}</td>
            <td>${escaparHTML(usuario.correo)}</td>
            <td>${formatearFecha(usuario.fecha_registro)}</td>
        </tr>
    `).join('');
}

// Registramos un usuario mediante POST
async function registrarUsuario(evento) {

    evento.preventDefault();

    const formulario = evento.target;
    const boton = formulario.querySelector('[type="submit"]');

    const datos = {
        nombre: document.getElementById('nombre').value.trim(),
        apellido: document.getElementById('apellido').value.trim(),
        cedula: document.getElementById('cedula').value.trim(),
        correo: document.getElementById('correo').value.trim()
    };

    boton.disabled = true;

    try {

        const resultado = await peticion(
            `${API_USUARIOS}/usuarios`,
            'POST',
            datos
        );

        formulario.reset();

        await cargarDatos();

        notificar(resultado.mensaje);

    } catch (error) {

        notificar(error.message, 'error');

    } finally {

        boton.disabled = false;
    }
}

// ========================================
// MICROSERVICIO DE LIBROS
// ========================================

// Mostramos el catálogo con búsquedas y filtros
function mostrarLibros() {

    const tabla = document.getElementById('tabla-libros');

    const busqueda = document
        .getElementById('buscar-libro')
        .value.toLowerCase().trim();

    const filtro = document
        .getElementById('filtro-libros').value;

    const filtrados = libros.filter(libro => {

        const coincide = `
            ${libro.titulo}
            ${libro.autor}
            ${libro.categoria}
            ${libro.isbn}
        `.toLowerCase().includes(busqueda);

        const disponible = estaDisponible(libro);

        const coincideFiltro =
            filtro === 'todos' ||
            (filtro === 'disponibles' && disponible) ||
            (filtro === 'ocupados' && !disponible);

        return coincide && coincideFiltro;
    });

    if (filtrados.length === 0) {

        tabla.innerHTML = filaVacia(
            6,
            'No se encontraron libros'
        );

        return;
    }

    tabla.innerHTML = filtrados.map(libro => {

        const disponible = estaDisponible(libro);

        return `
            <tr>
                <td>${escaparHTML(libro.id)}</td>
                <td>${escaparHTML(libro.titulo)}</td>
                <td>${escaparHTML(libro.autor)}</td>
                <td>${escaparHTML(libro.categoria)}</td>
                <td>${escaparHTML(libro.isbn)}</td>
                <td>
                    <span class="estado ${
                        disponible ? 'disponible' : 'ocupado'
                    }">
                        ${disponible
                            ? 'Disponible'
                            : 'No disponible'}
                    </span>
                </td>
            </tr>
        `;

    }).join('');
}

// Registramos un nuevo libro mediante POST
async function registrarLibro(evento) {

    evento.preventDefault();

    const formulario = evento.target;
    const boton = formulario.querySelector('[type="submit"]');

    const datos = {
        titulo: document.getElementById('titulo').value.trim(),
        autor: document.getElementById('autor').value.trim(),
        categoria: document.getElementById('categoria').value,
        isbn: document.getElementById('isbn').value.trim()
    };

    boton.disabled = true;

    try {

        const resultado = await peticion(
            `${API_LIBROS}/libros`,
            'POST',
            datos
        );

        formulario.reset();

        await cargarDatos();

        notificar(resultado.mensaje);

    } catch (error) {

        notificar(error.message, 'error');

    } finally {

        boton.disabled = false;
    }
}

// ========================================
// MICROSERVICIO DE PRÉSTAMOS
// ========================================

// Cargamos usuarios y libros disponibles en los selectores
function cargarSelectores() {

    const selectorUsuarios = document
        .getElementById('usuario-prestamo');

    const selectorLibros = document
        .getElementById('libro-prestamo');

    const usuarioAnterior = selectorUsuarios.value;
    const libroAnterior = selectorLibros.value;

    selectorUsuarios.innerHTML = `
        <option value="">Seleccione un usuario</option>
    `;

    usuarios.forEach(usuario => {

        const opcion = new Option(
            `${usuario.nombre} ${usuario.apellido} - ${usuario.cedula}`,
            usuario.id
        );

        selectorUsuarios.add(opcion);
    });

    selectorLibros.innerHTML = `
        <option value="">Seleccione un libro</option>
    `;

    librosDisponibles.forEach(libro => {

        const opcion = new Option(
            `${libro.titulo} - ${libro.autor}`,
            libro.id
        );

        selectorLibros.add(opcion);
    });

    // Conservamos la selección si todavía es válida
    selectorUsuarios.value = usuarioAnterior;
    selectorLibros.value = libroAnterior;

    if (librosDisponibles.length === 0) {
        selectorLibros.innerHTML = `
            <option value="">No hay libros disponibles</option>
        `;
    }

    if (usuarios.length === 0) {
        selectorUsuarios.innerHTML = `
            <option value="">No hay usuarios registrados</option>
        `;
    }

    selectorUsuarios.disabled = usuarios.length === 0;
    selectorLibros.disabled = librosDisponibles.length === 0;

    document.querySelector(
        '#form-prestamos button[type="submit"]'
    ).disabled =
        usuarios.length === 0 ||
        librosDisponibles.length === 0;
}

// Configuramos la fecha de devolución sugerida
function configurarFecha() {

    const campo = document.getElementById('fecha-devolucion');

    const hoy = new Date();
    const devolucion = new Date();

    // Sugerimos un plazo de siete días
    devolucion.setDate(devolucion.getDate() + 7);

    campo.min = fechaLocal(hoy);
    campo.value = fechaLocal(devolucion);
}

// Registramos el préstamo mediante la API de Préstamos
async function registrarPrestamo(evento) {

    evento.preventDefault();

    const formulario = evento.target;
    const boton = formulario.querySelector('[type="submit"]');

    const datos = {
        usuario_id: Number(
            document.getElementById('usuario-prestamo').value
        ),

        libro_id: Number(
            document.getElementById('libro-prestamo').value
        ),

        fecha_devolucion: document
            .getElementById('fecha-devolucion').value
    };

    if (!datos.usuario_id ||
        !datos.libro_id ||
        !datos.fecha_devolucion) {

        notificar(
            'Complete todos los campos del préstamo',
            'advertencia'
        );

        return;
    }

    boton.disabled = true;

    try {

        // El backend valida el usuario y la disponibilidad
        // del libro antes de registrar el préstamo
        const resultado = await peticion(
            `${API_PRESTAMOS}/prestamos`,
            'POST',
            datos
        );

        formulario.reset();
        configurarFecha();

        await cargarDatos();

        notificar(resultado.mensaje);

    } catch (error) {

        await cargarDatos();
        notificar(error.message, 'error');

    } finally {

        boton.disabled =
            usuarios.length === 0 ||
            librosDisponibles.length === 0;
    }
}

// ========================================
// HISTORIAL DE PRÉSTAMOS
// ========================================

// Obtenemos los nombres a partir de las APIs consultadas
function nombreUsuario(id) {

    const usuario = usuarios.find(
        u => Number(u.id) === Number(id)
    );

    return usuario
        ? `${usuario.nombre} ${usuario.apellido}`
        : `Usuario #${id}`;
}

// Obtenemos el título del libro
function nombreLibro(id) {

    const libro = libros.find(
        l => Number(l.id) === Number(id)
    );

    return libro
        ? libro.titulo
        : `Libro #${id}`;
}

// Mostramos el historial completo de préstamos
function mostrarPrestamos() {

    const tabla = document.getElementById('tabla-prestamos');

    const busqueda = document
        .getElementById('buscar-prestamo')
        .value.toLowerCase().trim();

    const filtrados = prestamos.filter(prestamo =>
        `${prestamo.id}
         ${nombreUsuario(prestamo.usuario_id)}
         ${nombreLibro(prestamo.libro_id)}
         ${prestamo.estado}`
            .toLowerCase().includes(busqueda)
    );

    if (filtrados.length === 0) {

        tabla.innerHTML = filaVacia(
            6,
            'No se encontraron préstamos'
        );

        return;
    }

    tabla.innerHTML = filtrados.map(prestamo => `
        <tr>
            <td>${escaparHTML(prestamo.id)}</td>
            <td>${escaparHTML(
                nombreUsuario(prestamo.usuario_id)
            )}</td>
            <td>${escaparHTML(
                nombreLibro(prestamo.libro_id)
            )}</td>
            <td>${formatearFecha(
                prestamo.fecha_prestamo
            )}</td>
            <td>${formatearFecha(
                prestamo.fecha_devolucion
            )}</td>
            <td>
                <span class="estado ${
                    prestamo.estado === 'Activo'
                        ? 'activo'
                        : 'devuelto'
                }">
                    ${escaparHTML(prestamo.estado)}
                </span>
            </td>
        </tr>
    `).join('');
}

// Mostramos los últimos cinco préstamos en el panel principal
function mostrarRecientes() {

    const tabla = document.getElementById('tabla-recientes');

    const recientes = [...prestamos]
        .sort((a, b) => Number(b.id) - Number(a.id))
        .slice(0, 5);

    if (recientes.length === 0) {

        tabla.innerHTML = filaVacia(
            4,
            'Todavía no existen préstamos registrados'
        );

        return;
    }

    tabla.innerHTML = recientes.map(prestamo => `
        <tr>
            <td>${escaparHTML(
                nombreUsuario(prestamo.usuario_id)
            )}</td>
            <td>${escaparHTML(
                nombreLibro(prestamo.libro_id)
            )}</td>
            <td>${formatearFecha(
                prestamo.fecha_devolucion
            )}</td>
            <td>
                <span class="estado ${
                    prestamo.estado === 'Activo'
                        ? 'activo'
                        : 'devuelto'
                }">
                    ${escaparHTML(prestamo.estado)}
                </span>
            </td>
        </tr>
    `).join('');
}

// ========================================
// INICIALIZACIÓN DE LA APLICACIÓN
// ========================================

document.addEventListener('DOMContentLoaded', () => {

    // Activamos los botones del menú lateral
    document.querySelectorAll('.menu-item').forEach(boton => {

        boton.addEventListener('click', () => {
            mostrarSeccion(boton.dataset.seccion);
        });
    });

    // Activamos los botones de acceso rápido
    document.querySelectorAll('[data-ir]').forEach(boton => {

        boton.addEventListener('click', () => {
            mostrarSeccion(boton.dataset.ir);
        });
    });

    // Menú adaptable para pantallas pequeñas
    document.getElementById('btn-menu')
        .addEventListener('click', () => {

            document.querySelector('.sidebar')
                .classList.toggle('abierta');
        });

    // Eventos de los formularios
    document.getElementById('form-usuarios')
        .addEventListener('submit', registrarUsuario);

    document.getElementById('form-libros')
        .addEventListener('submit', registrarLibro);

    document.getElementById('form-prestamos')
        .addEventListener('submit', registrarPrestamo);

    // Eventos de búsqueda
    document.getElementById('buscar-usuario')
        .addEventListener('input', mostrarUsuarios);

    document.getElementById('buscar-libro')
        .addEventListener('input', mostrarLibros);

    document.getElementById('buscar-prestamo')
        .addEventListener('input', mostrarPrestamos);

    // Filtro de disponibilidad de libros
    document.getElementById('filtro-libros')
        .addEventListener('change', mostrarLibros);

    // Configuramos la fecha y cargamos los datos iniciales
    configurarFecha();
    cargarDatos();
});
