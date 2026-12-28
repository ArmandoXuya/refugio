/**
 * Refugio · estadísticas anónimas
 * Lo corre GitHub Actions (.github/workflows/estadisticas.yml) cada lunes y cuando quieras (Run workflow).
 * Cuenta las instalaciones (colección "instalaciones" de Firebase) y escribe el resumen en la página
 * del Run, en GitHub › Actions › "Estadísticas Refugio" › el último run. Nada se publica.
 */
import { createSign } from 'node:crypto';
import { appendFileSync, readFileSync } from 'node:fs';

const PRUEBA = process.env.PRUEBA_LOCAL; // JSON con instalaciones (solo para probar sin Firebase)
const cuenta = PRUEBA ? null : JSON.parse(process.env.FIREBASE_CUENTA ?? '{}');
const BASE = cuenta ? `https://firestore.googleapis.com/v1/projects/${cuenta.project_id}/databases/(default)/documents` : '';
let token = '';

async function pedirToken() {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const ahora = Math.floor(Date.now() / 1000);
  const cuerpo = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: cuenta.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: ahora, exp: ahora + 3600 })}`;
  const firma = createSign('RSA-SHA256').update(cuerpo).sign(cuenta.private_key, 'base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${cuerpo}.${firma}`,
  });
  const j = await r.json();
  if (!j.access_token) throw new Error('No se pudo entrar a Firebase: ' + JSON.stringify(j));
  token = j.access_token;
}

const valor = (f) => (f ? (f.stringValue ?? f.integerValue ?? f.doubleValue ?? f.booleanValue ?? null) : null);

async function todos(coleccion) {
  const lista = [];
  let pagina = '';
  do {
    const r = await fetch(`${BASE}/${coleccion}?pageSize=300${pagina ? '&pageToken=' + pagina : ''}`, { headers: { authorization: 'Bearer ' + token } });
    const j = await r.json();
    for (const d of j.documents ?? []) {
      const o = {};
      for (const [k, v] of Object.entries(d.fields ?? {})) o[k] = valor(v);
      lista.push(o);
    }
    pagina = j.nextPageToken ?? '';
  } while (pagina);
  return lista;
}

const NOMBRES = {
  android: '🤖 Android (APK)', iphone: '🍎 iPhone (navegador)', 'iphone-instalada': '🍎 iPhone (en pantalla de inicio)',
  'web-android': '🌐 Android (navegador)', 'web-android-instalada': '🌐 Android (web instalada)',
  'web-escritorio': '💻 Compu (navegador)', 'web-escritorio-instalada': '💻 Compu (app instalada)',
};

function hace(dias) {
  const d = new Date();
  d.setDate(d.getDate() - dias);
  return d.toISOString().slice(0, 10);
}

async function main() {
  let inst, subs = [];
  if (PRUEBA) inst = JSON.parse(readFileSync(PRUEBA, 'utf8'));
  else {
    await pedirToken();
    inst = await todos('instalaciones');
    subs = await todos('suscripciones');
  }
  const activos = (d) => inst.filter((x) => (x.ultima ?? '') >= hace(d)).length;
  const porPlat = {}, porVer = {};
  for (const x of inst) {
    porPlat[x.plataforma] = (porPlat[x.plataforma] ?? 0) + 1;
    if ((x.ultima ?? '') >= hace(30)) porVer[x.version] = (porVer[x.version] ?? 0) + 1;
  }
  const nuevos7 = inst.filter((x) => (x.primera ?? '') >= hace(7)).length;
  const fieles = inst.filter((x) => Number(x.dias ?? 0) >= 7).length;

  const md = [
    `# 📊 Refugio · ${new Date().toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })}`,
    '',
    '| | Personas |', '|---|---:|',
    `| **Instalaciones en total** | **${inst.length}** |`,
    `| Usaron Refugio hoy o ayer | ${activos(1)} |`,
    `| Usaron Refugio esta semana | ${activos(7)} |`,
    `| Usaron Refugio este mes | ${activos(30)} |`,
    `| Nuevos esta semana | ${nuevos7} |`,
    `| La han abierto 7 días o más | ${fieles} |`,
    `| Con avisos web activados | ${subs.length} |`,
    '',
    '## Por plataforma', '', '| Plataforma | Instalaciones |', '|---|---:|',
    ...Object.entries(porPlat).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${NOMBRES[k] ?? k} | ${v} |`),
    '',
    '## Versión que usan (activos del mes)', '', '| Versión | Personas |', '|---|---:|',
    ...Object.entries(porVer).sort((a, b) => b[0].localeCompare(a[0], undefined, { numeric: true })).map(([k, v]) => `| ${k} | ${v} |`),
    '',
    '_Anónimo: cada instalación es un número al azar. No hay nombres, correos ni ubicaciones._',
  ].join('\n');
  console.log(md);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
}

main().catch((e) => { console.error(e); process.exit(1); });
