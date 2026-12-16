import 'dotenv/config';
import mysql from 'mysql2/promise';

// Pool de conexiones: reutiliza conexiones y evita saturar la base con consultas simultaneas
const pool = mysql.createPool({
    host: process.env.MYSQL_ADDON_HOST || 'localhost',
    user: process.env.MYSQL_ADDON_USER || 'root',
    password: process.env.MYSQL_ADDON_PASSWORD || '',
    database: process.env.MYSQL_ADDON_DB || 'agenda_tareas',
    port: process.env.MYSQL_ADDON_PORT || 3306,
    connectionLimit: 5,
    // devuelve las fechas DATE como texto 'YYYY-MM-DD' (si no, JS las corre un dia por la zona horaria)
    dateStrings: true
});

// prueba de conexion al iniciar
try {
    const connection = await pool.getConnection();
    console.log('Conectados a MySQL :)');
    connection.release();
} catch (error) {
    console.error('Error de conexion a la base de datos:', error.message);
}

export default pool;
