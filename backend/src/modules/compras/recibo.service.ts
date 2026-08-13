import puppeteer from 'puppeteer';

// ── Tipos ─────────────────────────────────────────────────────
interface ItemRecibo {
  nombre:          string;
  cantidad:        number;
  precio_unitario: number;
  subtotal:        number;
  tipo:            'producto' | 'servicio';
}

interface DatosRecibo {
  orden_id:    number;
  fecha:       string;
  cliente:     { nombre: string; apellido: string; email: string };
  items:       ItemRecibo[];
  subtotal:    number;
  impuestos:   number;
  total:       number;
  metodo_pago: string;
  notas?:      string;
  tipo:        'cliente' | 'vendedor';
}

// ── Template HTML del recibo ──────────────────────────────────
const generarHTML = (datos: DatosRecibo): string => {
  const esVendedor = datos.tipo === 'vendedor';

  const itemsHTML = datos.items.map(item => `
    <tr>
      <td>
        <span class="item-badge ${item.tipo === 'servicio' ? 'badge-svc' : 'badge-prod'}">
          ${item.tipo === 'servicio' ? '🛠' : '🌱'}
        </span>
        ${item.nombre}
      </td>
      <td class="center">${item.cantidad}</td>
      <td class="right">$${Number(item.precio_unitario).toFixed(2)}</td>
      <td class="right"><strong>$${Number(item.subtotal).toFixed(2)}</strong></td>
    </tr>
  `).join('');

  const metodoLabel: Record<string, string> = {
    efectivo:      '💵 Efectivo',
    tarjeta:       '💳 Tarjeta',
    transferencia: '🏦 Transferencia',
    otro:          '📋 Otro',
  };

  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;700&family=DM+Sans:wght@400;500;600&display=swap');

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'DM Sans', sans-serif;
      background: #f8fbf9;
      color: #1a2e1e;
      padding: 0;
    }

    .page {
      max-width: 680px;
      margin: 0 auto;
      background: #fff;
      min-height: 100vh;
      padding: 0;
    }

    /* ── Header ── */
    .header {
      background: linear-gradient(135deg, #0f3d1c 0%, #2f6d3c 100%);
      padding: 36px 48px 32px;
      color: #fff;
      position: relative;
      overflow: hidden;
    }
    .header::before {
      content: '';
      position: absolute; top: -60px; right: -60px;
      width: 220px; height: 220px; border-radius: 50%;
      background: rgba(255,255,255,0.05);
    }
    .header-top {
      display: flex; justify-content: space-between; align-items: flex-start;
      position: relative; z-index: 1;
    }
    .logo {
      font-family: 'Playfair Display', serif;
      font-size: 22px; font-weight: 700; color: #fff;
    }
    .logo span { font-size: 13px; display: block; color: rgba(255,255,255,0.6); font-family: 'DM Sans', sans-serif; font-weight: 400; margin-top: 2px; }
    .recibo-badge {
      background: ${esVendedor ? 'rgba(255,200,0,0.2)' : 'rgba(141,212,160,0.2)'};
      border: 1.5px solid ${esVendedor ? 'rgba(255,200,0,0.5)' : 'rgba(141,212,160,0.5)'};
      color: ${esVendedor ? '#ffd700' : '#8dd4a0'};
      padding: 5px 14px; border-radius: 100px;
      font-size: 11px; font-weight: 600; letter-spacing: 1.5px; text-transform: uppercase;
    }
    .header-bottom {
      margin-top: 28px; position: relative; z-index: 1;
      display: flex; justify-content: space-between; align-items: flex-end;
    }
    .orden-num {
      font-family: 'Playfair Display', serif;
      font-size: 28px; font-weight: 700; color: #fff;
    }
    .orden-fecha { font-size: 13px; color: rgba(255,255,255,0.65); margin-top: 4px; }
    .orden-estado {
      background: rgba(141,212,160,0.15);
      border: 1px solid rgba(141,212,160,0.4);
      color: #8dd4a0; padding: 6px 16px; border-radius: 100px;
      font-size: 12px; font-weight: 600;
    }

    /* ── Body ── */
    .body { padding: 36px 48px; }

    /* Info cliente */
    .info-grid {
      display: grid; grid-template-columns: 1fr 1fr;
      gap: 16px; margin-bottom: 32px;
    }
    .info-box {
      background: #f8fbf9; border: 1px solid #d4ead9;
      border-radius: 12px; padding: 16px;
    }
    .info-label {
      font-size: 10px; font-weight: 600; letter-spacing: 1.5px;
      text-transform: uppercase; color: #8aa08d; margin-bottom: 6px;
    }
    .info-value { font-size: 14px; font-weight: 600; color: #1a2e1e; }
    .info-sub { font-size: 12px; color: #4a5c4d; margin-top: 2px; }

    /* Tabla items */
    .section-title {
      font-family: 'Playfair Display', serif;
      font-size: 15px; font-weight: 700; color: #1e5c2c;
      margin-bottom: 14px; padding-bottom: 8px;
      border-bottom: 2px solid #d4ead9;
    }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    thead tr { background: #f8fbf9; }
    th {
      padding: 10px 12px; text-align: left;
      font-size: 10.5px; font-weight: 600; letter-spacing: 1.2px;
      text-transform: uppercase; color: #8aa08d;
      border-bottom: 1.5px solid #d4ead9;
    }
    th.center { text-align: center; }
    th.right  { text-align: right; }
    td {
      padding: 12px; font-size: 13.5px; color: #1a2e1e;
      border-bottom: 1px solid #edf6ef;
      vertical-align: middle;
    }
    td.center { text-align: center; }
    td.right  { text-align: right; }
    .item-badge {
      display: inline-block; font-size: 14px; margin-right: 6px;
    }
    tr:last-child td { border-bottom: none; }

    /* Totales */
    .totales {
      margin-left: auto; width: 260px;
      background: #f8fbf9; border: 1px solid #d4ead9;
      border-radius: 14px; padding: 18px 20px; margin-bottom: 28px;
    }
    .total-row {
      display: flex; justify-content: space-between;
      font-size: 13.5px; color: #4a5c4d; padding: 4px 0;
    }
    .total-final {
      display: flex; justify-content: space-between;
      font-size: 17px; font-weight: 700; color: #1a2e1e;
      padding-top: 10px; margin-top: 8px;
      border-top: 1.5px solid #d4ead9;
    }

    /* Notas */
    .notas-box {
      background: #f8fbf9; border: 1px solid #d4ead9;
      border-left: 3px solid #4a9960;
      border-radius: 10px; padding: 14px 16px; margin-bottom: 28px;
    }
    .notas-box p { font-size: 13px; color: #4a5c4d; margin: 0; }

    /* Footer */
    .footer {
      background: #f8fbf9; border-top: 1.5px solid #d4ead9;
      padding: 22px 48px; text-align: center;
    }
    .footer p { font-size: 12px; color: #8aa08d; line-height: 1.6; }
    .footer strong { color: #2f6d3c; }

    /* Solo vendedor */
    .vendedor-banner {
      background: linear-gradient(135deg, #1e5c2c, #4a9960);
      color: #fff; padding: 10px 48px;
      font-size: 12px; font-weight: 600; letter-spacing: 1px;
      text-transform: uppercase; text-align: center;
    }
  </style>
</head>
<body>
<div class="page">

  ${esVendedor ? '<div class="vendedor-banner">📋 Copia para el vendedor — uso interno</div>' : ''}

  <div class="header">
    <div class="header-top">
      <div class="logo">
        🌿 GreenApp
        <span>Viveros & Servicios Profesionales</span>
      </div>
      <span class="recibo-badge">${esVendedor ? 'Copia Vendedor' : 'Recibo de compra'}</span>
    </div>
    <div class="header-bottom">
      <div>
        <div class="orden-num">Orden #${datos.orden_id}</div>
        <div class="orden-fecha">${datos.fecha}</div>
      </div>
      <span class="orden-estado">✅ Confirmada</span>
    </div>
  </div>

  <div class="body">

    <div class="info-grid">
      <div class="info-box">
        <div class="info-label">Cliente</div>
        <div class="info-value">${datos.cliente.nombre} ${datos.cliente.apellido}</div>
        <div class="info-sub">${datos.cliente.email}</div>
      </div>
      <div class="info-box">
        <div class="info-label">Método de pago</div>
        <div class="info-value">${metodoLabel[datos.metodo_pago] ?? datos.metodo_pago}</div>
        <div class="info-sub">Pago total</div>
      </div>
    </div>

    <div class="section-title">Detalle del pedido</div>
    <table>
      <thead>
        <tr>
          <th>Artículo</th>
          <th class="center">Cant.</th>
          <th class="right">Precio</th>
          <th class="right">Subtotal</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHTML}
      </tbody>
    </table>

    <div class="totales">
      <div class="total-row"><span>Subtotal</span><span>$${Number(datos.subtotal).toFixed(2)}</span></div>
      <div class="total-row"><span>IVA (16%)</span><span>$${Number(datos.impuestos).toFixed(2)}</span></div>
      <div class="total-final"><span>Total</span><span>$${Number(datos.total).toFixed(2)}</span></div>
    </div>

    ${datos.notas ? `
    <div class="section-title">Notas</div>
    <div class="notas-box"><p>📝 ${datos.notas}</p></div>
    ` : ''}

  </div>

  <div class="footer">
    ${esVendedor
      ? `<p>Documento interno generado el ${datos.fecha}<br/>
         <strong>GreenApp</strong> — Para uso exclusivo del personal</p>`
      : `<p>Gracias por tu compra en <strong>GreenApp</strong> 🌿<br/>
         Para cualquier duda escríbenos. ¡Nos alegra que cuides tu jardín!</p>`
    }
  </div>

</div>
</body>
</html>`;
};

// ── Función principal ─────────────────────────────────────────
export const generarReciboPDF = async (datos: DatosRecibo): Promise<Buffer> => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    const html = generarHTML(datos);

    // ✅ CORRECCIÓN CLAVE (sin timeout)
    await page.setContent(html, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
    });

    return Buffer.from(pdf);
  } catch (error) {
    console.error('Error generando PDF:', error);
    throw error;
  } finally {
    await browser.close();
  }
};

export type { DatosRecibo, ItemRecibo };