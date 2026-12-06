
// Importamos las librerías necesarias
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');

// Configuramos el servidor de Libros
const app = express();
const PORT = Number(process.env.PORT) || 3002;

// Permitimos la comunicación con el frontend
app.use(cors());
app.use(express.json());

// Ruta principal del microservicio
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Microservicio de Libros funcionando'
    });
});

// POST: Registrar un nuevo libro
app.post('/libros', async (req, res) => {
    const { titulo, autor, categoria, isbn } = req.body || {};

    // Validamos los campos obligatorios
    if (![titulo, autor, categoria, isbn].every(
        campo => typeof campo === 'string' && campo.trim()
    )) {
        return res.status(400).json({
            mensaje: 'Todos los campos son obligatorios'
        });
    }

    // Validamos la longitud de los campos
    if (titulo.trim().length > 200 ||
        autor.trim().length > 150 ||
        categoria.trim().length > 100 ||
        isbn.trim().length > 20) {
        return res.status(400).json({
            mensaje: 'Los campos superan la longitud permitida'
        });
    }

    try {
        // Registramos el libro como disponible
        const [resultado] = await db.execute(
            `INSERT INTO libros
            (titulo, autor, categoria, isbn, disponible)
            VALUES (?, ?, ?, ?, TRUE)`,
            [
                titulo.trim(),
                autor.trim(),
                categoria.trim(),
                isbn.trim()
            ]
        );

        res.status(201).json({
            mensaje: 'Libro registrado correctamente',
            id: resultado.insertId
        });

    } catch (error) {
        // Evitamos registrar libros con ISBN duplicado
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensaje: 'El ISBN ya esta registrado'
            });
        }

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al registrar el libro'
        });
    }
});

// GET: Consultar todos los libros registrados
app.get('/libros', async (req, res) => {
    try {
        const [libros] = await db.execute(
            'SELECT * FROM libros ORDER BY id DESC'
        );

        res.json(libros);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al consultar los libros'
        });
    }
});

// GET: Consultar únicamente los libros disponibles
app.get('/libros/disponibles', async (req, res) => {
    try {
        const [libros] = await db.execute(
            `SELECT * FROM libros
            WHERE disponible = TRUE
            ORDER BY id DESC`
        );

        res.json(libros);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al consultar libros disponibles'
        });
    }
});

// GET: Consultar un libro por su ID
app.get('/libros/:id', async (req, res) => {
    const id = Number(req.params.id);

    // Validamos el identificador
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            mensaje: 'ID de libro no valido'
        });
    }

    try {
        const [libros] = await db.execute(
            'SELECT * FROM libros WHERE id = ?',
            [id]
        );

        // Verificamos que el libro exista
        if (libros.length === 0) {
            return res.status(404).json({
                mensaje: 'Libro no encontrado'
            });
        }

        res.json(libros[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al consultar el libro'
        });
    }
});

// PATCH: Actualizar la disponibilidad de un libro
app.patch('/libros/:id/disponibilidad', async (req, res) => {
    const id = Number(req.params.id);
    const { disponible } = req.body || {};

    // Validamos los datos recibidos
    if (!Number.isSafeInteger(id) || id <= 0 ||
        typeof disponible !== 'boolean') {
        return res.status(400).json({
            mensaje: 'Datos no validos'
        });
    }

    try {
        // Actualizamos solo si el estado anterior es diferente.
        // Esto evita que dos solicitudes reserven el mismo libro.
        const [resultado] = await db.execute(
            `UPDATE libros
            SET disponible = ?
            WHERE id = ? AND disponible = ?`,
            [disponible, id, !disponible]
        );

        if (resultado.affectedRows === 0) {
            const [libros] = await db.execute(
                'SELECT id FROM libros WHERE id = ?',
                [id]
            );

            if (libros.length === 0) {
                return res.status(404).json({
                    mensaje: 'Libro no encontrado'
                });
            }

            return res.status(409).json({
                mensaje: disponible
                    ? 'El libro ya esta disponible'
                    : 'El libro no esta disponible'
            });
        }

        res.json({
            mensaje: 'Disponibilidad actualizada correctamente',
            id: id,
            disponible: disponible
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al actualizar la disponibilidad'
        });
    }
});

// Verificamos la conexión antes de iniciar el servidor
async function iniciarServidor() {
    try {
        await db.query('SELECT 1');

        console.log('Conexion exitosa con bd_libros');

        app.listen(PORT, '127.0.0.1', () => {
            console.log(
                `Microservicio de Libros activo en http://127.0.0.1:${PORT}`
            );
        });

    } catch (error) {
        console.error('Error de conexion:', error.message);
        process.exit(1);
    }
}

// Iniciamos el microservicio
iniciarServidor();
