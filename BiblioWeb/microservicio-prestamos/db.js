
// Importamos las librerías necesarias
require('dotenv').config();
const mysql = require('mysql2/promise');

// Configuramos la conexión con la base de datos de Préstamos
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Exportamos la conexión para utilizarla en el servidor
module.exports = pool;
