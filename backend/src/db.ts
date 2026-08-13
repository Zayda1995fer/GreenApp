import dotenv from 'dotenv';
import { Pool } from 'pg';

dotenv.config();

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL no configurada en .env');
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false // Requerido por Neon
  }
});

pool.on('connect', () => {
  console.log('✅ Conectado a Neon Postgres');
});

pool.on('error', (err) => {
  console.error('❌ Error de conexión DB:', err);
});