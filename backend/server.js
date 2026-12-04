const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432,
});

// Función para poner la primera letra en mayúscula de cada palabra
function capitalizarNombre(texto) {
    return texto.toLowerCase().split(' ').map(palabra => palabra.charAt(0).toUpperCase() + palabra.slice(1)).join(' ');
}

// Ruta POST: Guardar Estudiante
app.post('/api/estudiantes', async (req, res) => {
  let { nombre, correo } = req.body;
  
  // Validaciones de seguridad en el servidor
  if (!nombre || !correo) {
      return res.status(400).json({ mensaje: "Todos los campos son obligatorios." });
  }

  const regexNombre = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
  if (!regexNombre.test(nombre)) {
      return res.status(400).json({ mensaje: "El nombre contiene caracteres inválidos." });
  }

  // Formateamos el nombre (ej: "juan perez" -> "Juan Perez")
  const nombreFormateado = capitalizarNombre(nombre.trim());

  try {
    await pool.query('CREATE TABLE IF NOT EXISTS estudiantes (id SERIAL PRIMARY KEY, nombre VARCHAR(100), correo VARCHAR(100), fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP)');
    await pool.query('INSERT INTO estudiantes (nombre, correo) VALUES ($1, $2)', [nombreFormateado, correo]);
    res.json({ mensaje: `Estudiante ${nombreFormateado} registrado exitosamente.` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Ruta GET: Listar Estudiantes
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