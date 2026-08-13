import { pool } from './src/config/database'; // Adjust path if needed

async function seed() {
  try {
    console.log("Iniciando inyección de horarios...");
    
    await pool.query('DELETE FROM horarios_disponibles;');
    
    // 0 = Domingo, 1 = Lunes, ..., 6 = Sábado.
    for (let i = 0; i <= 6; i++) {
        // Horario regular para todos los días: 09:00 a 18:00
        await pool.query(
          `INSERT INTO horarios_disponibles (dia_semana, hora_inicio, hora_fin, activo) VALUES ($1, $2, $3, $4)`,
           [i, '09:00:00', '18:00:00', true]
        );
    }
    
    console.log("¡Horarios inyectados exitosamente (de Lunes a Domingo, 9am - 6pm)!");
    process.exit(0);
  } catch (error) {
    console.error("Error al inyectar horarios:", error);
    process.exit(1);
  }
}

seed();
