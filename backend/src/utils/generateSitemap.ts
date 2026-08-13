/**
 * generateSitemap.ts
 * ─────────────────────────────────────────────────────────────
 * Genera sitemap.xml incluyendo URLs dinámicas de productos
 * y servicios consultando directamente la base de datos.
 *
 * Uso:
 *   npx ts-node src/utils/generateSitemap.ts
 *
 * O agrega en package.json:
 *   "generate:sitemap": "ts-node src/utils/generateSitemap.ts"
 */

import { pool } from '../config/database';
import * as fs  from 'fs';
import * as path from 'path';

const BASE_URL     = process.env.SITE_URL ?? 'https://greenvivero.com';
const SITEMAP_PATH = path.join(__dirname, '../../../frontend/public/sitemap.xml');
const HOY          = new Date().toISOString().split('T')[0];

// ── URLs estáticas ────────────────────────────────────────────
const URLS_ESTATICAS = [
  { loc: '/',                       changefreq: 'weekly',  priority: '1.0' },
  { loc: '/login',                  changefreq: 'monthly', priority: '0.7' },
  { loc: '/compras',                changefreq: 'daily',   priority: '0.9' },
  { loc: '/compras?tab=servicios',  changefreq: 'daily',   priority: '0.9' },
  { loc: '/compras/checkout',       changefreq: 'monthly', priority: '0.5' },
  { loc: '/compras/mis-ordenes',    changefreq: 'weekly',  priority: '0.6' },
  { loc: '/mapa-del-sitio',         changefreq: 'monthly', priority: '0.4' },
  { loc: '/502',                    changefreq: 'yearly',  priority: '0.1' },
];

// ── Generar bloque <url> ──────────────────────────────────────
const urlEntry = (loc: string, changefreq: string, priority: string, lastmod = HOY) => `
  <url>
    <loc>${BASE_URL}${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;

async function generateSitemap() {
  console.log('🗺️  Generando sitemap.xml...');

  try {
    // ── Consultar productos activos ───────────────────────────
    const productosRes = await pool.query(`
      SELECT id, updated_at
      FROM productos
      WHERE activo = true AND deleted_at IS NULL
      ORDER BY id
    `);

    // ── Consultar servicios activos ───────────────────────────
    const serviciosRes = await pool.query(`
      SELECT id, updated_at
      FROM servicios
      WHERE activo = true AND deleted_at IS NULL
      ORDER BY id
    `);

    console.log(`   ✅ ${productosRes.rows.length} productos encontrados`);
    console.log(`   ✅ ${serviciosRes.rows.length} servicios encontrados`);

    // ── Construir XML ─────────────────────────────────────────
    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
`;

    // Estáticas
    xml += '\n  <!-- ── Páginas estáticas ── -->';
    for (const u of URLS_ESTATICAS) {
      xml += urlEntry(u.loc, u.changefreq, u.priority);
    }

    // Productos dinámicos
    xml += '\n\n  <!-- ── Productos dinámicos ── -->';
    for (const p of productosRes.rows) {
      const lastmod = p.updated_at
        ? new Date(p.updated_at).toISOString().split('T')[0]
        : HOY;
      xml += urlEntry(`/compras/producto/${p.id}`, 'weekly', '0.8', lastmod);
    }

    // Servicios dinámicos
    xml += '\n\n  <!-- ── Servicios dinámicos ── -->';
    for (const s of serviciosRes.rows) {
      const lastmod = s.updated_at
        ? new Date(s.updated_at).toISOString().split('T')[0]
        : HOY;
      xml += urlEntry(`/compras/servicio/${s.id}`, 'weekly', '0.8', lastmod);
    }

    xml += '\n</urlset>\n';

    // ── Guardar archivo ───────────────────────────────────────
    fs.writeFileSync(SITEMAP_PATH, xml, 'utf-8');
    console.log(`\n✅ sitemap.xml generado en: ${SITEMAP_PATH}`);
    console.log(`   Total URLs: ${URLS_ESTATICAS.length + productosRes.rows.length + serviciosRes.rows.length}`);

  } catch (error) {
    console.error('❌ Error generando sitemap:', error);
  } finally {
    await pool.end();
  }
}

generateSitemap();