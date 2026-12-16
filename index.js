import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pool from './config/conexion.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
// integramos el front: Express sirve la carpeta public
app.use(express.static('public'));

// campos que acepta la tabla (evita que lleguen columnas inesperadas desde el body)
const camposTarea = (body) => ({
    tarea: body.tarea,
    tipo: body.tipo,
    fecha: body.fecha,
    descripcion: body.descripcion,
    ubicacion: body.ubicacion,
    imagen: body.imagen || null
});

const faltanDatos = (t) => !t.tarea || !t.tipo || !t.fecha || !t.descripcion || !t.ubicacion;

// entrega la api key de imgBB desde las variables de entorno (asi no queda escrita en el codigo)
app.get('/api/config', (req, res) => {
    res.json({ imgbbApiKey: process.env.IMGBB_API_KEY || '' });
});

// Obtener todas las tareas
app.get('/tareas', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM tareas ORDER BY fecha ASC, id ASC');
        res.json(rows);
    } catch (error) {
        console.error('Error al listar tareas:', error);
        res.status(500).send('ERROR, no se pudo realizar la consulta');
    }
});

// Buscar tareas con cualquier combinacion de filtros (todos opcionales):
// GET /tareas/buscar?tarea=&tipo=&fecha=&id=&ubicacion=
// (va ANTES de /tareas/:id, si no Express tomaria "buscar" como un id)
app.get('/tareas/buscar', async (req, res) => {
    try {
        const { tarea, tipo, fecha, id, ubicacion } = req.query;
        const condiciones = [];
        const valores = [];

        if (tarea) { condiciones.push('tarea LIKE ?'); valores.push(`%${tarea}%`); }
        if (tipo) { condiciones.push('tipo LIKE ?'); valores.push(`%${tipo}%`); }
        if (ubicacion) { condiciones.push('ubicacion LIKE ?'); valores.push(`%${ubicacion}%`); }
        if (fecha) { condiciones.push('fecha = ?'); valores.push(fecha); }
        if (id) { condiciones.push('id = ?'); valores.push(id); }

        const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
        const [rows] = await pool.query(
            `SELECT * FROM tareas ${where} ORDER BY fecha ASC, id ASC`,
            valores
        );
        res.json(rows);
    } catch (error) {
        console.error('Error al buscar tareas:', error);
        res.status(500).send('ERROR, no se pudo realizar la consulta');
    }
});

// Obtener una tarea por id
app.get('/tareas/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM tareas WHERE id = ?', [req.params.id]);
        rows[0] ? res.json(rows[0]) : res.status(404).send('La tarea no existe');
    } catch (error) {
        console.error('Error al obtener la tarea:', error);
        res.status(500).send('ERROR, no se pudo realizar la consulta');
    }
});

// Crear una tarea
app.post('/tareas', async (req, res) => {
    const datos = camposTarea(req.body);
    if (faltanDatos(datos)) {
        return res.status(400).send('Faltan datos obligatorios');
    }
    try {
        const [result] = await pool.query('INSERT INTO tareas SET ?', [datos]);
        res.status(201).json({ id: result.insertId, ...datos });
    } catch (error) {
        console.error('Error al crear la tarea:', error);
        res.status(500).send('ERROR, no se pudo realizar la consulta');
    }
});

// Modificar una tarea por id
app.put('/tareas/:id', async (req, res) => {
    const datos = camposTarea(req.body);
    if (faltanDatos(datos)) {
        return res.status(400).send('Faltan datos obligatorios');
    }
    try {
        const [result] = await pool.query('UPDATE tareas SET ? WHERE id = ?', [datos, req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('La tarea no existe');
        }
        res.json({ id: Number(req.params.id), ...datos });
    } catch (error) {
        console.error('Error al modificar la tarea:', error);
        res.status(500).send('ERROR, no se pudo realizar la consulta');
    }
});

// Eliminar una tarea por id
app.delete('/tareas/:id', async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM tareas WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('La tarea no existe');
        }
        res.status(204).send();
    } catch (error) {
        console.error('Error al eliminar la tarea:', error);
        res.status(500).send('ERROR, no se pudo realizar la consulta');
    }
});

// rutas inexistentes
app.use((req, res) => {
    res.status(404).send('Pagina inexistente');
});

app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
