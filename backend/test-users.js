const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function main() {
  try {
    const roles = await pool.query('SELECT * FROM roles');
    console.log("ROLES:", roles.rows);
    const users = await pool.query('SELECT u.id, u.nombre, u.apellido, u.email, r.nombre as rol, r.id as rol_id FROM usuarios u JOIN roles r ON u.rol_id = r.id ORDER BY u.id ASC');
    console.log("USERS:", users.rows.length);
  } catch (e) {
    console.error("ERROR DB:", e);
  } finally {
    pool.end();
  }
}
main();
