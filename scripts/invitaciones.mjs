// Genera la lista de enlaces privados de invitacion.
// Uso: node scripts/invitaciones.mjs            (por consola)
//      node scripts/invitaciones.mjs --csv      (exportar CSV)
//
// Los enlaces usan el token derivado de INVITATION_SECRET. Si cambias el
// secreto, los enlaces anteriores dejan de valer.

import { loadFamilies } from '../server/lib/sheets.js';
import { familyToken } from '../server/lib/token.js';

const BASE = process.env.PUBLIC_BASE_URL || 'http://localhost:3000';
const asCsv = process.argv.includes('--csv');

const families = await loadFamilies();

if (!families.length) {
  console.error('No se pudieron leer las familias de la hoja.');
  process.exit(1);
}

const rows = families.map((f) => {
  const token = familyToken(f.key);
  return {
    grupo: f.key,
    integrantes: f.members.join('; '),
    cupos: f.cupos,
    telefono: f.phone || '-',
    enlace: `${BASE}/?t=${token}`,
  };
});

if (asCsv) {
  const header = 'Grupo,Integrantes,Cupos,Telefono,Enlace';
  const body = rows
    .map((r) =>
      [r.grupo, r.integrantes, r.cupos, r.telefono, r.enlace]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    )
    .join('\n');
  console.log(`${header}\n${body}`);
} else {
  console.log(`Total: ${rows.length} grupos | ${rows.reduce((s, r) => s + r.cupos, 0)} cupos\n`);
  for (const r of rows) {
    console.log(`${r.grupo}  [${r.cupos} cupos]  ${r.telefono}`);
    console.log(`  ${r.enlace}`);
  }
}
