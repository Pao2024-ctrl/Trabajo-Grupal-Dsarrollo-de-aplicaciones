
// Importamos las librerías necesarias
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');

// Configuración del servidor
const app = express();
const PORT = Number(process.env.PORT) || 3001;

// Permitimos la comunicación con el frontend
app.use(cors());
app.use(express.json());

// Ruta principal para verificar el funcionamiento
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Microservicio de Usuarios funcionando'
    });
});

// POST: Registrar un nuevo usuario
app.post('/usuarios', async (req, res) => {
    const { nombre, apellido, cedula, correo } = req.body || {};

    // Validamos los campos obligatorios
    if (![nombre, apellido, cedula, correo].every(
        campo => typeof campo === 'string' && campo.trim()
    )) {
        return res.status(400).json({
            mensaje: 'Todos los campos son obligatorios'
        });
    }

    // Validamos el formato de la cédula
    if (!/^\d{10}$/.test(cedula)) {
        return res.status(400).json({
            mensaje: 'La cedula debe contener 10 numeros'
        });
    }

    // Validamos el correo electrónico
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        return res.status(400).json({
            mensaje: 'Correo electronico no valido'
        });
    }

    // Validamos la longitud de los campos
    if (nombre.trim().length > 100 ||
        apellido.trim().length > 100 ||
        correo.trim().length > 150) {
        return res.status(400).json({
            mensaje: 'Los campos superan la longitud permitida'
        });
    }

    try {
        // Registramos el usuario en la base de datos
        const [resultado] = await db.execute(
            `INSERT INTO usuarios
            (nombre, apellido, cedula, correo)
            VALUES (?, ?, ?, ?)`,
            [
                nombre.trim(),
                apellido.trim(),
                cedula,
                correo.trim()
            ]
        );

        res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            id: resultado.insertId
        });

    } catch (error) {
        // Evitamos registros duplicados
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensaje: 'La cedula o el correo ya estan registrados'
            });
        }

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al registrar el usuario'
        });
    }
});

// GET: Consultar todos los usuarios registrados
app.get('/usuarios', async (req, res) => {
    try {
        const [usuarios] = await db.execute(
            'SELECT * FROM usuarios ORDER BY id DESC'
        );

        res.json(usuarios);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al consultar los usuarios'
        });
    }
});

// GET: Consultar un usuario por su ID
app.get('/usuarios/:id', async (req, res) => {
    const id = Number(req.params.id);

    // Validamos el identificador del usuario
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            mensaje: 'ID de usuario no valido'
        });
    }

    try {
        const [usuarios] = await db.execute(
            'SELECT * FROM usuarios WHERE id = ?',
            [id]
        );

        // Comprobamos que el usuario exista
        if (usuarios.length === 0) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        res.json(usuarios[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al consultar el usuario'
        });
    }
});

// Verificamos la conexión antes de iniciar el servidor
async function iniciarServidor() {
    try {
        await db.query('SELECT 1');

        console.log('Conexion exitosa con bd_usuarios');

        app.listen(PORT, '127.0.0.1', () => {
            console.log(
                `Microservicio de Usuarios activo en http://127.0.0.1:${PORT}`
            );
        });

    } catch (error) {
        console.error('Error de conexion:', error.message);
        process.exit(1);
    }
}

// Iniciamos el microservicio
iniciarServidor();
