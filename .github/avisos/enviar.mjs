/**
 * Refugio · avisos para iPhone y navegador (Web Push)
 * Lo corre GitHub Actions (.github/workflows/avisos.yml):
 *  - cada hora: manda el versículo del día a quien le toca a esa hora (según su hora y sus temas)
 *  - a mano (Run workflow): manda un aviso de la iglesia a todos
 * Las suscripciones viven en Firestore (plan gratis de Firebase), colección "suscripciones".
 * Secretos en GitHub: FIREBASE_CUENTA (JSON de la cuenta de servicio), VAPID_PUBLICA, VAPID_PRIVADA.
 */
import * as webpush from 'web-push';
import { unzipSync } from 'fflate';
import { DatabaseSync } from 'node:sqlite';
import { createSign } from 'node:crypto';
import { writeFileSync, readFileSync } from 'node:fs';

const RECURSOS = 'https://armandoxuya.github.io/refugio/recursos/';
const BIBLIA = 'la-biblia-reina-valera-1909-con-numeros-strong'; // dominio público
const ABREV = 'RV1909';
const CORREO = 'mailto:casaderefugio9@gmail.com';
const TEMAS = {"dia":[[43,3,16],[19,23,1],[46,13,4],[45,8,28],[43,1,14],[45,8,38],[19,46,1],[23,40,31],[9,7,12],[19,18,2],[50,4,13],[24,29,11],[40,11,28],[19,91,1],[45,12,2],[58,11,1],[20,3,5],[6,1,9],[19,121,1],[43,14,6],[49,2,8],[62,4,8],[40,6,33],[47,5,17],[19,119,105],[23,41,10],[45,5,8],[51,3,23],[59,1,5],[66,21,4]],"fe":[[58,11,1],[58,11,6],[45,10,17],[41,11,24],[40,17,20],[49,2,8],[20,3,5],[59,1,6],[47,5,7],[48,2,20],[41,9,23],[43,11,25],[45,1,17],[62,5,4],[19,37,5],[23,26,3],[35,2,4],[42,1,37],[43,20,29],[60,1,8]],"consuelo":[[40,11,28],[19,34,18],[47,1,3],[47,1,4],[19,147,3],[23,41,10],[43,14,27],[66,21,4],[19,23,4],[19,46,1],[40,5,4],[23,43,2],[19,55,22],[60,5,7],[25,3,22],[43,16,33],[19,30,5],[45,8,18],[19,73,26],[23,40,1]],"fortaleza":[[50,4,13],[23,40,31],[6,1,9],[19,18,2],[47,12,9],[49,6,10],[16,8,10],[19,28,7],[23,40,29],[5,31,6],[19,27,1],[35,3,19],[55,1,7],[46,16,13],[23,12,2],[2,15,2],[19,118,14],[13,16,11],[19,46,1],[19,73,26]],"esperanza":[[24,29,11],[45,15,13],[45,8,28],[25,3,23],[19,42,11],[58,6,19],[45,5,5],[60,1,3],[19,33,22],[20,23,18],[19,39,7],[33,7,7],[45,12,12],[56,2,13],[19,130,5],[58,10,23],[47,4,17],[66,21,5],[19,62,5],[23,40,31]],"paz":[[43,14,27],[50,4,6],[50,4,7],[23,26,3],[45,5,1],[51,3,15],[19,4,8],[4,6,24],[4,6,26],[40,5,9],[53,3,16],[19,29,11],[23,9,6],[43,16,33],[19,119,165],[20,16,7],[45,8,6],[58,12,14],[23,32,17],[45,15,13]],"gratitud":[[52,5,18],[19,100,4],[19,107,1],[51,3,17],[19,103,2],[19,136,1],[49,5,20],[19,9,1],[51,2,7],[47,9,15],[19,118,24],[19,95,2],[58,12,28],[19,34,1],[13,16,34],[59,1,17],[19,92,1],[51,4,2],[19,28,7],[50,4,6]],"amor":[[43,3,16],[46,13,4],[62,4,8],[62,4,19],[45,5,8],[45,8,38],[43,15,13],[62,3,18],[43,13,34],[46,13,13],[49,3,17],[36,3,17],[24,31,3],[60,4,8],[51,3,14],[41,12,30],[45,13,10],[62,4,16],[25,3,22],[19,136,26]],"sabiduria":[[59,1,5],[20,3,5],[20,3,6],[20,1,7],[20,2,6],[19,119,105],[19,32,8],[20,9,10],[51,3,16],[19,90,12],[20,16,3],[20,4,7],[23,30,21],[20,16,9],[19,25,4],[21,3,1],[20,19,21],[45,12,2],[55,3,16],[19,1,1]]};
const LIBROS = ['Génesis','Éxodo','Levítico','Números','Deuteronomio','Josué','Jueces','Rut','1 Samuel','2 Samuel','1 Reyes','2 Reyes','1 Crónicas','2 Crónicas','Esdras','Nehemías','Ester','Job','Salmos','Proverbios','Eclesiastés','Cantares','Isaías','Jeremías','Lamentaciones','Ezequiel','Daniel','Oseas','Joel','Amós','Abdías','Jonás','Miqueas','Nahúm','Habacuc','Sofonías','Hageo','Zacarías','Malaquías','Mateo','Marcos','Lucas','Juan','Hechos','Romanos','1 Corintios','2 Corintios','Gálatas','Efesios','Filipenses','Colosenses','1 Tesalonicenses','2 Tesalonicenses','1 Timoteo','2 Timoteo','Tito','Filemón','Hebreos','Santiago','1 Pedro','2 Pedro','1 Juan','2 Juan','3 Juan','Judas','Apocalipsis'];

// ---------- plan de lectura (mismo reparto que la app: shared/planes.ts) ----------
const CAPS = [50,40,27,36,34,24,21,4,31,24,22,25,29,36,10,13,10,42,150,31,12,8,66,52,5,48,12,14,3,9,1,4,7,3,3,3,2,14,4,28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22];
const capsDe = (a, b) => { const r = []; for (let l = a; l <= b; l++) for (let c = 1; c <= CAPS[l - 1]; c++) r.push([l, c]); return r; };
const repartir = (caps, dias) => Array.from({ length: dias }, (_, i) => caps.slice(Math.floor((i * caps.length) / dias), Math.floor(((i + 1) * caps.length) / dias)));
function diasDelPlan(id) {
  if (id === 'evangelios-30') return repartir(capsDe(40, 43), 30);
  if (id === 'nt-90') return repartir(capsDe(40, 66), 90);
  if (id === 'salmos-proverbios-31') return repartir(capsDe(19, 19), 31).map((s, i) => [...s, [20, i + 1]]);
  if (id === 'biblia-365') return repartir(capsDe(1, 66), 365);
  // planes cortos y medianos (deben ser iguales a src/app/shared/planes.ts de la app)
  const escogidos = {
    'consuelo-14': [[19, 23], [19, 27], [19, 34], [19, 37], [19, 40], [19, 46], [19, 62], [19, 73], [19, 84], [19, 91], [19, 103], [19, 121], [19, 139], [19, 145]],
    'heroes-14': [[1, 6], [1, 12], [1, 22], [1, 50], [2, 3], [2, 14], [6, 6], [7, 7], [8, 1], [9, 17], [11, 18], [17, 4], [27, 6], [58, 11]],
  };
  if (escogidos[id]) return escogidos[id].map((c) => [c]);
  const rangos = {
    'carcel-15': [[...capsDe(49, 51), ...capsDe(57, 57)], 15], 'romanos-16': [capsDe(45, 45), 16], 'juan-21': [capsDe(43, 43), 21],
    'hechos-28': [capsDe(44, 44), 28], 'proverbios-31': [capsDe(20, 20), 31], 'menores-35': [capsDe(28, 39), 35],
    'evangelios-hechos-45': [capsDe(40, 44), 45], 'pentateuco-60': [capsDe(1, 5), 60], 'sabiduria-60': [capsDe(18, 22), 60],
    'historicos-120': [capsDe(6, 17), 120],
  };
  if (rangos[id]) return repartir(...rangos[id]);
  return [];
}
function textoLectura(caps) {
  const g = [];
  for (const [l, c] of caps) {
    const u = g[g.length - 1];
    if (u && u.l === l && u.h + 1 === c) u.h = c; else g.push({ l, d: c, h: c });
  }
  return g.map((x) => `${LIBROS[x.l - 1]} ${x.d}${x.h > x.d ? '-' + x.h : ''}`).join(' · ');
}
/**
 * plan = "id|díaEnCurso|fecha|hecho" (lo manda la app cada vez que cambia). Marcar se hace en la app,
 * así que mientras no la abra, sigue tocándole el mismo día. Si hoy ya completó, hoy no se le recuerda.
 */
function lecturaPlan(plan, fechaHoy) {
  const [id, dia, fecha, hecho] = String(plan ?? '').split('|');
  const dias = diasDelPlan(id);
  const i = Number(dia);
  if (!dias.length || !fecha || !(i >= 0) || i >= dias.length) return '';
  if (fecha === fechaHoy && hecho === '1') return '';
  return `📖 Tu plan, día ${i + 1}: ${textoLectura(dias[i])}`;
}

const PRUEBA = process.env.PRUEBA_LOCAL; // ruta a un JSON con suscripciones (solo para probar sin Firebase)
const titulo = (process.env.AVISO_TITULO ?? '').trim();
const mensaje = (process.env.AVISO_MENSAJE ?? '').trim();
const esAviso = !!mensaje;

// ---------- Firestore (con la cuenta de servicio) ----------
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

async function suscripciones() {
  if (PRUEBA) return JSON.parse(readFileSync(PRUEBA, 'utf8'));
  const lista = [];
  let pagina = '';
  do {
    const r = await fetch(`${BASE}/suscripciones?pageSize=300${pagina ? '&pageToken=' + pagina : ''}`, { headers: { authorization: 'Bearer ' + token } });
    const j = await r.json();
    for (const d of j.documents ?? []) {
      const f = d.fields ?? {};
      lista.push({ nombre: d.name, endpoint: valor(f.endpoint), p256dh: valor(f.p256dh), auth: valor(f.auth), hora: valor(f.hora) ?? '06:00', offset: Number(valor(f.offset) ?? 360), temas: valor(f.temas) ?? 'dia', plan: valor(f.plan) ?? '', ultimoEnvio: valor(f.ultimoEnvio) ?? '' });
    }
    pagina = j.nextPageToken ?? '';
  } while (pagina);
  return lista;
}

async function marcarEnviado(s, fecha) {
  if (PRUEBA) return (s.ultimoEnvio = fecha);
  await fetch(`https://firestore.googleapis.com/v1/${s.nombre}?updateMask.fieldPaths=ultimoEnvio`, {
    method: 'PATCH',
    headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
    body: JSON.stringify({ fields: { ultimoEnvio: { stringValue: fecha } } }),
  });
}

async function borrar(s) {
  if (PRUEBA) return;
  await fetch(`https://firestore.googleapis.com/v1/${s.nombre}`, { method: 'DELETE', headers: { authorization: 'Bearer ' + token } });
}

// ---------- versículo del día (mismas listas y mismo día que la app) ----------
let db = null;
async function abrirBiblia() {
  if (process.env.BIBLIA_LOCAL) return (db = new DatabaseSync(process.env.BIBLIA_LOCAL, { readOnly: true }));
  const cat = await (await fetch(RECURSOS + 'catalogo.json')).json();
  const item = cat.find((x) => x.id === BIBLIA);
  if (!item) return;
  const zip = unzipSync(new Uint8Array(await (await fetch(RECURSOS + item.archivo)).arrayBuffer()));
  const [nombre, bytes] = Object.entries(zip).find(([n]) => /\.(mybible|bbli)$/i.test(n)) ?? [];
  if (!nombre) return;
  writeFileSync('/tmp/biblia.db', bytes);
  db = new DatabaseSync('/tmp/biblia.db', { readOnly: true });
}

function textoDe(l, c, v) {
  if (!db) return '';
  const r = db.prepare('SELECT Scripture AS t FROM Bible WHERE Book = ? AND Chapter = ? AND Verse = ?').get(l, c, v);
  return String(r?.t ?? '')
    .replace(/<TS>[\s\S]*?<Ts>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function listaDe(temas) {
  const elegidos = String(temas).split(',').map((t) => t.trim()).filter((t) => TEMAS[t]);
  const ts = elegidos.length && !elegidos.includes('dia') ? elegidos : ['dia'];
  if (ts.length === 1) return TEMAS[ts[0]];
  const out = [];
  const vistos = new Set();
  const largo = Math.max(...ts.map((t) => TEMAS[t].length));
  for (let i = 0; i < largo; i++)
    for (const t of ts) {
      const r = TEMAS[t][i];
      if (r && !vistos.has(r.join('.'))) vistos.add(r.join('.')), out.push(r);
    }
  return out;
}

/** Hora y día local de la persona (offset = getTimezoneOffset del teléfono, en minutos) */
function local(offset) {
  const d = new Date(Date.now() - offset * 60000);
  const fecha = d.toISOString().slice(0, 10);
  return { fecha, hora: d.getUTCHours(), dia: Math.floor(Date.parse(fecha) / 864e5) };
}

function versiculoPara(s) {
  const { dia } = local(s.offset);
  const lista = listaDe(s.temas);
  for (let k = 0; k < lista.length; k++) {
    const [l, c, v] = lista[(dia + k) % lista.length];
    const t = textoDe(l, c, v);
    if (t || !db) return { ref: `${LIBROS[l - 1]} ${c}:${v}`, texto: t };
  }
  return null;
}

// ---------- envío ----------
async function main() {
  if (!PRUEBA) {
    if (!cuenta.client_email) throw new Error('Falta el secreto FIREBASE_CUENTA');
    await pedirToken();
  }
  webpush.setVapidDetails(CORREO, process.env.VAPID_PUBLICA, process.env.VAPID_PRIVADA);
  const subs = await suscripciones();
  if (!esAviso) await abrirBiblia();
  let enviados = 0, saltados = 0, borrados = 0, errores = 0;

  for (const s of subs) {
    if (!s.endpoint || !s.p256dh || !s.auth) continue;
    let carga;
    const { fecha, hora } = local(s.offset);
    if (esAviso) {
      carga = { titulo: titulo || 'Ministerios Casa de Refugio', cuerpo: mensaje, url: './' };
    } else {
      // GitHub lo corre una vez por hora: 5:45 → sale con la de las 6
      const [H, M] = String(s.hora).split(':').map(Number);
      const h = ((H || 0) + ((M || 0) >= 30 ? 1 : 0)) % 24;
      // le toca si ya es su hora (con hasta 3 h de margen por si GitHub se atrasó) y hoy no se le ha mandado
      const toca = hora >= h && hora - h <= 3 && s.ultimoEnvio !== fecha;
      if (!toca) { saltados++; continue; }
      const vd = versiculoPara(s);
      if (!vd) { saltados++; continue; }
      const plan = lecturaPlan(s.plan, fecha);
      const verso = vd.texto ? `${vd.texto.slice(0, 200)}${vd.texto.length > 200 ? '…' : ''} (${ABREV})` : 'Toca para leerlo en Refugio';
      carga = { titulo: `Versículo del día · ${vd.ref}`, cuerpo: plan ? `${verso}\n${plan}` : verso, url: './' };
    }
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(carga), { TTL: 6 * 3600 });
      enviados++;
      if (!esAviso) await marcarEnviado(s, fecha);
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) { await borrar(s); borrados++; } // ya no existe (borró la app)
      else { errores++; console.log('⚠️', e.statusCode ?? '', String(e.body ?? e.message).slice(0, 160)); }
    }
  }
  console.log(`${esAviso ? 'Aviso de la iglesia' : 'Versículo del día'}: ${enviados} enviados · ${saltados} no les tocaba · ${borrados} borrados · ${errores} con error (de ${subs.length})`);
}

main().catch((e) => { console.error(e); process.exit(1); });
