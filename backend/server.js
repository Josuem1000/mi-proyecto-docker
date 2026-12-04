const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json()); // Permite leer los datos del formulario

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432,
});

// Ruta para GUARDAR un estudiante (POST)
app.post('/api/estudiantes', async (req, res) => {
  const { nombre, correo } = req.body;
  try {
    await pool.query('CREATE TABLE IF NOT EXISTS estudiantes (id SERIAL PRIMARY KEY, nombre VARCHAR(100), correo VARCHAR(100), fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP)');
    await pool.query('INSERT INTO estudiantes (nombre, correo) VALUES ($1, $2)', [nombre, correo]);
    res.json({ mensaje: "Estudiante registrado exitosamente" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Ruta para LEER los estudiantes (GET)
app.get('/api/estudiantes', async (req, res) => {
  try {
    await pool.query('CREATE TABLE IF NOT EXISTS estudiantes (id SERIAL PRIMARY KEY, nombre VARCHAR(100), correo VARCHAR(100), fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP)');
    const result = await pool.query('SELECT * FROM estudiantes ORDER BY id DESC');
    res.json({ mensaje: "Lista de estudiantes", datos: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => console.log('Backend corriendo en puerto 3000'));