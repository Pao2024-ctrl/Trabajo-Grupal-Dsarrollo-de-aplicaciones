
// Importamos las librerías necesarias
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const db = require('./db');

// Configuramos el servidor
const app = express();
const PORT = Number(process.env.PORT) || 3003;

// Direcciones de los otros microservicios
const USUARIOS_API = process.env.USUARIOS_API;
const LIBROS_API = process.env.LIBROS_API;

// Configuramos el cliente HTTP
const http = axios.create({
    timeout: 5000
});

// Permitimos la comunicación con el frontend
app.use(cors());
app.use(express.json());

// Ruta principal del microservicio
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Microservicio de Prestamos funcionando'
    });
});

// POST: Registrar un nuevo préstamo
app.post('/prestamos', async (req, res) => {

    const {
        usuario_id,
        libro_id,
        fecha_devolucion
    } = req.body || {};

    // Validamos los identificadores recibidos
    if (!Number.isSafeInteger(usuario_id) ||
        usuario_id <= 0 ||
        !Number.isSafeInteger(libro_id) ||
        libro_id <= 0) {

        return res.status(400).json({
            mensaje: 'Los identificadores no son validos'
        });
    }

    // Validamos el formato de la fecha de devolución
    if (typeof fecha_devolucion !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fecha_devolucion)) {

        return res.status(400).json({
            mensaje: 'La fecha debe tener el formato AAAA-MM-DD'
        });
    }

    // Comprobamos que la fecha exista en el calendario
    const fecha = new Date(fecha_devolucion + 'T00:00:00Z');

    if (Number.isNaN(fecha.getTime()) ||
        fecha.toISOString().slice(0, 10) !== fecha_devolucion) {

        return res.status(400).json({
            mensaje: 'Fecha de devolucion no valida'
        });
    }

    // Obtenemos la fecha local del servidor
    const ahora = new Date();
    const hoy = [
        ahora.getFullYear(),
        String(ahora.getMonth() + 1).padStart(2, '0'),
        String(ahora.getDate()).padStart(2, '0')
    ].join('-');

    if (fecha_devolucion < hoy) {
        return res.status(400).json({
            mensaje: 'La fecha de devolucion no puede ser anterior a hoy'
        });
    }

    let libroReservado = false;
    let etapa = 'usuarios';

    try {

        // PASO 1: Consultamos el microservicio de Usuarios
        const respuestaUsuario = await http.get(
            `${USUARIOS_API}/usuarios/${usuario_id}`
        );

        const usuario = respuestaUsuario.data;

        console.log('Usuario validado:', usuario.id);

        // PASO 2: Consultamos el microservicio de Libros
        etapa = 'libros';

        const respuestaLibro = await http.get(
            `${LIBROS_API}/libros/${libro_id}`
        );

        const libro = respuestaLibro.data;

        // Verificamos que el libro esté disponible
        if (libro.disponible !== 1 &&
            libro.disponible !== true) {

            return res.status(409).json({
                mensaje: 'El libro no esta disponible'
            });
        }

        console.log('Libro validado:', libro.id);

        // PASO 3: Reservamos el libro mediante la API REST
        etapa = 'reserva';

        await http.patch(
            `${LIBROS_API}/libros/${libro_id}/disponibilidad`,
            {
                disponible: false
            }
        );

        libroReservado = true;

        // PASO 4: Registramos el préstamo en su propia base de datos
        etapa = 'registro';

        const [resultado] = await db.execute(
            `INSERT INTO prestamos
            (usuario_id, libro_id, fecha_devolucion, estado)
            VALUES (?, ?, ?, 'Activo')`,
            [
                usuario_id,
                libro_id,
                fecha_devolucion
            ]
        );

        console.log('Prestamo registrado:', resultado.insertId);

        // Confirmamos el registro exitoso
        res.status(201).json({
            mensaje: 'Prestamo registrado correctamente',
            id: resultado.insertId,
            usuario: `${usuario.nombre} ${usuario.apellido}`,
            libro: libro.titulo,
            fecha_devolucion: fecha_devolucion,
            estado: 'Activo'
        });

    } catch (error) {

        // Controlamos los errores de comunicación HTTP
        if (axios.isAxiosError(error)) {

            const estado = error.response?.status;

            if (estado === 404 && etapa === 'usuarios') {
                return res.status(404).json({
                    mensaje: 'El usuario no existe'
                });
            }

            if (estado === 404 &&
                (etapa === 'libros' || etapa === 'reserva')) {

                return res.status(404).json({
                    mensaje: 'El libro no existe'
                });
            }

            if (estado === 409 && etapa === 'reserva') {
                return res.status(409).json({
                    mensaje: 'El libro no esta disponible'
                });
            }

            console.error('Error de comunicacion:', error.message);

            return res.status(503).json({
                mensaje: 'No se pudo completar la comunicacion entre microservicios'
            });
        }

        // Si falla el registro después de reservar el libro,
        // intentamos restaurar su disponibilidad
        if (libroReservado && etapa === 'registro') {
            try {

                await http.patch(
                    `${LIBROS_API}/libros/${libro_id}/disponibilidad`,
                    {
                        disponible: true
                    }
                );

                console.log('Disponibilidad del libro restaurada');

            } catch (errorRestauracion) {

                console.error(
                    'Revisar disponibilidad del libro:',
                    libro_id,
                    errorRestauracion.message
                );

                return res.status(500).json({
                    mensaje: 'Error al registrar el prestamo. Se requiere revisar la disponibilidad del libro'
                });
            }
        }

        console.error('Error al registrar:', error.message);

        res.status(500).json({
            mensaje: 'Error al registrar el prestamo'
        });
    }
});

// GET: Consultar el historial de préstamos
app.get('/prestamos', async (req, res) => {

    try {

        // Consultamos únicamente nuestra base de datos
        const [prestamos] = await db.execute(
            'SELECT * FROM prestamos ORDER BY id DESC'
        );

        res.json(prestamos);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al consultar los prestamos'
        });
    }
});

// GET: Consultar un préstamo por su ID
app.get('/prestamos/:id', async (req, res) => {

    const id = Number(req.params.id);

    // Validamos el identificador
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            mensaje: 'ID de prestamo no valido'
        });
    }

    try {

        const [prestamos] = await db.execute(
            'SELECT * FROM prestamos WHERE id = ?',
            [id]
        );

        if (prestamos.length === 0) {
            return res.status(404).json({
                mensaje: 'Prestamo no encontrado'
            });
        }

        res.json(prestamos[0]);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al consultar el prestamo'
        });
    }
});

// Verificamos la conexión antes de iniciar el servidor
async function iniciarServidor() {

    try {

        await db.query('SELECT 1');

        console.log('Conexion exitosa con bd_prestamos');

        app.listen(PORT, '127.0.0.1', () => {

            console.log(
                `Microservicio de Prestamos activo en http://127.0.0.1:${PORT}`
            );

            console.log('API Usuarios:', USUARIOS_API);
            console.log('API Libros:', LIBROS_API);
        });

    } catch (error) {

        console.error('Error de conexion:', error.message);
        process.exit(1);
    }
}

// Iniciamos el microservicio
iniciarServidor();
