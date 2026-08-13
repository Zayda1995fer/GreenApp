/*import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool } from './db';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/health', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT NOW()');
    return res.json({ 
      ok: true, 
      time: result.rows[0].now,
      message: 'Conexión a Neon Postgres OK'
    });
  } catch (error) {
    console.error('Error en healthcheck:', error);
    return res.status(500).json({ 
      ok: false, 
      error: 'Error de base de datos' 
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});*/