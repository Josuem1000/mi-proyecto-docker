const express = require('express');
const { Pool } = require('pg');
const cors = require('cors'); // <-- NUEVA LÍNEA

const app = express();

app.use(cors()); // <-- NUEVA LÍNEA

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432,
});

app.use(express.json());

app.get('/api/datos', async (req, res) => {
  try {
    await pool.query('CREATE TABLE IF NOT EXISTS visitas (id SERIAL PRIMARY KEY, fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP)');
    await pool.query('INSERT INTO visitas DEFAULT VALUES');
    const result = await pool.query('SELECT * FROM visitas');
    res.json({ mensaje: "Conexión exitosa a la DB", datos: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => console.log('Backend corriendo en puerto 3000'));