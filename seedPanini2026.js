require('dotenv').config();

const cheerio = require('cheerio');
const sequelize = require('./src/config/database');
const {
  Equipo,
  Lamina,
  ColeccionLamina,
  Intercambio,
  Notificacion
} = require('./src/models');

const SOURCE_URL = 'https://cartophilic-info-exch.blogspot.com/2026/03/panini-fifa-world-cup-2026-mexusacan-09_030880692.html?m=1';

const SPECIAL_SECTIONS = {
  'We Are Panini': { nombre: 'We Are Panini', sigla: 'PANINI' },
  'FIFA World Cup 2026': { nombre: 'FIFA World Cup 2026', sigla: 'FWC' },
  'Host Countries and Cities': { nombre: 'Host Countries and Cities', sigla: 'HOST' },
  'FIFA World Cup History': { nombre: 'FIFA World Cup History', sigla: 'HIST' }
};

const clean = (value) =>
  String(value || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function escapeLikePlainText(text) {
  return clean(text)
    .replace(/\s+-\s+Printed in album$/i, '')
    .replace(/\s+-\s+FIFA World Cup.*$/i, '')
    .trim();
}

function inferTipo(nombre) {
  const lower = nombre.toLowerCase();

  if (lower.includes('emblem')) return 'escudo';
  if (lower.includes('team photo')) return 'especial';
  if (lower.includes('official')) return 'especial';
  if (lower.includes('panini logo')) return 'especial';

  return 'jugador';
}

function inferPosicion(nombre, tipo) {
  const lower = nombre.toLowerCase();

  if (tipo === 'escudo') return 'Escudo';
  if (lower.includes('team photo')) return 'Foto de equipo';
  if (tipo === 'especial') return 'Especial';

  return 'Jugador';
}

function isSectionTitle(line, nextLine) {
  if (!line || !nextLine) return false;
  if (/^PARALLEL:/i.test(line)) return false;
  if (/^UPDATE /i.test(line)) return false;
  if (/^\d+ stickers?$/i.test(line)) return false;
  if (/^(NNO|NNIO|[A-Z]{2,4}|FWC|CC\d*)[- ]?\d*\./.test(line)) return false;

  return /^\d+ stickers?$/i.test(nextLine);
}

async function findOrCreateEquipo(sectionName, codePrefix) {
  const special = SPECIAL_SECTIONS[sectionName];

  const nombre = special ? special.nombre : sectionName;
  const sigla = special ? special.sigla : codePrefix;

  const [equipo] = await Equipo.findOrCreate({
    where: { sigla },
    defaults: {
      nombre,
      sigla,
      grupo: null,
      bandera: null,
      activo: true
    }
  });

  await equipo.update({
    nombre,
    sigla,
    activo: true
  });

  return equipo;
}

function parseStickerLine(line) {
  const normalized = clean(line);

  if (/Printed in album/i.test(normalized)) return null;
  if (/^(NNO|NNIO)\./i.test(normalized)) return null;

  const paniniMatch = normalized.match(/^(00)\.\s+(.+)$/);
  if (paniniMatch) {
    return {
      codigo: '00',
      prefix: 'PANINI',
      nombre: escapeLikePlainText(paniniMatch[2])
    };
  }

  const standardMatch = normalized.match(/^([A-Z]{2,4}|FWC)-(\d+)\.\s+(.+)$/);
  if (!standardMatch) return null;

  const prefix = standardMatch[1];
  const codigo = `${standardMatch[1]}-${standardMatch[2]}`;
  const nombre = escapeLikePlainText(
    standardMatch[3].replace(/\s*\([^)]*\)\s*$/g, '')
  );

  return {
    codigo,
    prefix,
    nombre
  };
}

async function main() {
  console.log('Conectando a la base de datos...');
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });

  const reset = process.argv.includes('--reset');

  if (reset) {
    console.log('Reiniciando datos del catálogo y datos dependientes...');

    await Notificacion.destroy({
      where: {},
      truncate: true,
      cascade: true,
      restartIdentity: true
    });

    await Intercambio.destroy({
      where: {},
      truncate: true,
      cascade: true,
      restartIdentity: true
    });

    await ColeccionLamina.destroy({
      where: {},
      truncate: true,
      cascade: true,
      restartIdentity: true
    });

    await Lamina.destroy({
      where: {},
      truncate: true,
      cascade: true,
      restartIdentity: true
    });

    await Equipo.destroy({
      where: {},
      truncate: true,
      cascade: true,
      restartIdentity: true
    });
  }

  console.log('Descargando checklist...');
  const response = await fetch(SOURCE_URL);

  if (!response.ok) {
    throw new Error(`No se pudo descargar el checklist. HTTP ${response.status}`);
  }

let html = await response.text();

// Convertimos etiquetas HTML comunes en saltos de línea reales.
// Esto es clave porque el checklist del blog usa muchos <br>.
html = html
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<\/p>/gi, '\n')
  .replace(/<\/div>/gi, '\n')
  .replace(/<\/li>/gi, '\n');

const $ = cheerio.load(html);

const articleText =
  $('.post-body.entry-content').first().text() ||
  $('.post-body').first().text() ||
  $('article').first().text() ||
  $('body').text();

const lines = articleText
  .split(/\r?\n/)
  .map(clean)
  .filter(Boolean);

console.log('Primeras líneas detectadas:');
console.log(lines.slice(0, 40));

console.log('Buscando inicio y fin del checklist...');

const start = lines.findIndex((line) =>
  /^We Are Panini$/i.test(line)
);

const end = lines.findIndex((line, index) =>
  index > start &&
  (
    /^Extra Sticker - Purple$/i.test(line) ||
    /^Extra Stickers? - Purple$/i.test(line) ||
    /^Coca Cola - Version 1/i.test(line) ||
    /Coca Cola - Version 1/i.test(line)
  )
);

if (start === -1 || end === -1 || end <= start) {
  console.log('start:', start);
  console.log('end:', end);

  console.log('Líneas que contienen "Panini":');
  console.log(lines.filter((line) => /Panini/i.test(line)).slice(0, 20));

  console.log('Líneas que contienen "Extra":');
  console.log(lines.filter((line) => /Extra/i.test(line)).slice(0, 20));

  console.log('Líneas que contienen "Coca":');
  console.log(lines.filter((line) => /Coca/i.test(line)).slice(0, 20));

  throw new Error(
    'No se pudo detectar correctamente el bloque principal del checklist.'
  );
}

  const checklistLines = lines.slice(start, end);

  let currentSection = null;
  let numeroGlobal = 1;
  let creadas = 0;
  let actualizadas = 0;
  const errores = [];

  for (let i = 0; i < checklistLines.length; i += 1) {
    const line = checklistLines[i];
    const nextLine = checklistLines[i + 1];

    if (isSectionTitle(line, nextLine)) {
      currentSection = line;
      continue;
    }

    const parsed = parseStickerLine(line);
    if (!parsed) continue;
    if (parsed.prefix === 'KAS' && currentSection === 'Saudi Arabia') {
        parsed.prefix = 'KSA';
        parsed.codigo = parsed.codigo.replace('KAS-', 'KSA-');
    }
    try {
      if (!currentSection) {
        currentSection = parsed.prefix;
      }

      const currentEquipo = await findOrCreateEquipo(
        currentSection,
        parsed.prefix
      );

      const tipo_lamina = inferTipo(parsed.nombre);
      const posicion = inferPosicion(parsed.nombre, tipo_lamina);

      const [lamina, creada] = await Lamina.findOrCreate({
        where: { numero: numeroGlobal },
        defaults: {
          numero: numeroGlobal,
          codigo: parsed.codigo,
          nombre_jugador: parsed.nombre,
          posicion,
          tipo_lamina,
          equipo_id: currentEquipo.id,
          activo: true
        }
      });

      if (creada) {
        creadas += 1;
      } else {
        await lamina.update({
          codigo: parsed.codigo,
          nombre_jugador: parsed.nombre,
          posicion,
          tipo_lamina,
          equipo_id: currentEquipo.id,
          activo: true
        });
        actualizadas += 1;
      }

      numeroGlobal += 1;

      if (numeroGlobal % 50 === 0) {
      console.log(`Procesadas ${numeroGlobal - 1} láminas...`);
      }
    } catch (error) {
      errores.push({
        line,
        error: error.message
      });
    }
  }

  const totalLaminas = await Lamina.count();
  const totalEquipos = await Equipo.count();

  console.log('Seeder finalizado.');
  console.log(`Equipos/secciones en BD: ${totalEquipos}`);
  console.log(`Láminas en BD: ${totalLaminas}`);
  console.log(`Creadas: ${creadas}`);
  console.log(`Actualizadas: ${actualizadas}`);

  if (errores.length > 0) {
    console.log('Algunas líneas no se insertaron:');
    console.table(errores.slice(0, 20));
  }

  if (totalLaminas !== 980) {
    console.warn(
      `Advertencia: se esperaban 980 láminas base, pero se encontraron ${totalLaminas}. Revisa el parseo o cambios en la fuente.`
    );
  }

  await sequelize.close();
}

main().catch(async (error) => {
  console.error('Error ejecutando el seeder:', error);

  try {
    await sequelize.close();
  } catch (_) {}

  process.exit(1);
});