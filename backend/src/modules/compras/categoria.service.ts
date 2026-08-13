import { pool } from '../../config/database';
import { Categoria, Subcategoria, TipoServicio } from './compras.types';

export class CategoriaService {

  // Todas las categorías activas con sus subcategorías anidadas
  async getCategoriasConSubcategorias(): Promise<(Categoria & { subcategorias: Subcategoria[] })[]> {
    const [categoriasRes, subcategoriasRes] = await Promise.all([
      pool.query(
        'SELECT * FROM categorias WHERE activa = true ORDER BY orden ASC, nombre ASC'
      ),
      pool.query(
        'SELECT * FROM subcategorias WHERE activa = true ORDER BY orden ASC, nombre ASC'
      ),
    ]);

    return categoriasRes.rows.map((cat: Categoria) => ({
      ...cat,
      subcategorias: subcategoriasRes.rows.filter(
        (sub: Subcategoria) => sub.categoria_id === cat.id
      ),
    }));
  }

  // Subcategorías de una categoría específica
  async getSubcategoriasByCategoria(categoriaId: number): Promise<Subcategoria[]> {
    const result = await pool.query(
      `SELECT * FROM subcategorias
       WHERE categoria_id = $1 AND activa = true
       ORDER BY orden ASC, nombre ASC`,
      [categoriaId]
    );
    return result.rows;
  }

  // Tipos de servicio (para filtros del catálogo de servicios)
  async getTiposServicio(): Promise<TipoServicio[]> {
    const result = await pool.query(
      'SELECT * FROM tipos_servicio WHERE activo = true ORDER BY nombre ASC'
    );
    return result.rows;
  }
}