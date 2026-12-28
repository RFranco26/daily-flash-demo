/* Reglas del Daily Flash. Sin DOM: se puede probar en node. */
(function (root) {
const MESES = 'Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ');
// k: clave guardada · n: nombre · g: grupo · src: de dónde sale · $: importe
const CAMPOS = [
  {k:'pag', n:'Hab. pagando', g:'Habitaciones', src:'Final Audit'},
  {k:'cort',n:'Cortesías', g:'Habitaciones', src:'Final Audit'},
  {k:'usos',n:'Usos casa', g:'Habitaciones', src:'Final Audit'},
  {k:'ooo', n:'Fuera de servicio', g:'Habitaciones', src:'Final Audit'},
  {k:'hue', n:'Huéspedes', g:'Habitaciones', src:'Final Audit'},
  {k:'lle', n:'Llegadas', g:'Habitaciones', src:'Final Audit'},
  {k:'ing', n:'Ingreso hotel', g:'Ingresos', src:'Final Audit', $:1},
  {k:'evi', n:'Ingreso eventos', g:'Ingresos', src:'Final Audit', $:1},
  {k:'otr', n:'Otros ingresos', g:'Ingresos', src:'Final Audit', $:1},
  {k:'p1',  n:'Pronóstico hoy', g:'Pronóstico y grupos', src:'Forecast'},
  {k:'p2',  n:'Pronóstico mañana', g:'Pronóstico y grupos', src:'Forecast'},
  {k:'p3',  n:'Pronóstico pasado mañana', g:'Pronóstico y grupos', src:'Forecast'},
  {k:'gru', n:'Habitaciones grupos', g:'Pronóstico y grupos', src:'Forecast'},
  {k:'ext', n:'Hab. extranjero', g:'Captura manual', src:'International Guest'},
  {k:'nac', n:'Hab. nacional', g:'Captura manual', src:'Pagando − extranjero'},
  {k:'nsc', n:'No shows cobrados', g:'Captura manual', src:'Manual'},
  {k:'nsn', n:'No shows no cobrados', g:'Captura manual', src:'Manual'},
  {k:'cam', n:'Caminados', g:'Captura manual', src:'Manual'},
  {k:'pax', n:'Eventos PAX', g:'Captura manual', src:'Manual'},
];
const KEYS = CAMPOS.map(c => c.k);
const p2 = n => String(n).padStart(2, '0');
const mesId = (y, m) => y + '-' + p2(m);
const diasMes = (y, m) => new Date(y, m, 0).getDate();
const diaAnio = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 864e5);
const div = (a, b) => a == null || b == null || !b ? null : a / b;
const dif = (a, b) => a == null || b == null ? null : a - b;
const red = n => Math.round(n * 100) / 100;
const dia = (db, y, m, d) => db[mesId(y, m)]?.dias?.[d];

// Real o año anterior: suma de un campo. Los meses cerrados suman todo lo guardado, igual que el Excel.
function suma(db, y, m, k, hasta) {
  let s = 0; const D = db[mesId(y, m)]?.dias || {};
  for (const d in D) if (hasta == null || +d <= hasta) s += +D[d][k] || 0;
  return s;
}
function periodos(db, y, m, d, k) {
  const mtd = suma(db, y, m, k, d); let a = mtd;
  for (let i = 1; i < m; i++) a += suma(db, y, i, k);
  return [+dia(db, y, m, d)?.[k] || 0, mtd, a];
}
function periodosPpto(p, y, m, d, k) {
  const v = p?.[k]; if (!v) return [null, null, null];
  const h = (+v[m - 1] || 0) / diasMes(y, m); let a = h * d;
  for (let i = 0; i < m - 1; i++) a += +v[i] || 0;
  return [h, h * d, a];
}
function flash(db, ppto, y, m, d, H) {
  const noches = [H, H * d, H * diaAnio(y, m, d)];
  const R = {}, A = {}, P = {};
  for (const k of KEYS) { R[k] = periodos(db, y, m, d, k); A[k] = periodos(db, y - 1, m, d, k); }
  for (const k of ['pag', 'ing', 'evi', 'pax', 'otr']) P[k] = periodosPpto(ppto, y, m, d, k);
  const hay = Object.keys(db).some(id => id.startsWith((y - 1) + '-'));
  const der = S => {
    const z = f => [0, 1, 2].map(f);
    S.ocu = z(i => div(S.pag[i], noches[i]));
    S.tar = z(i => div(S.ing[i], S.pag[i]));
    S.efe = z(i => div(S.ing[i], S.ing[i] == null ? null : noches[i]));
    S.con = z(i => div(S.evi[i], S.pax[i]));
    S.tot = z(i => S.ing[i] == null ? null : S.ing[i] + S.evi[i] + S.otr[i]);
  };
  der(R); der(A); der(P);
  if (!hay) for (const k in A) A[k] = [null, null, null];
  R.hpr = [0, 1, 2].map(i => div(R.hue[i], R.pag[i]));
  R.est = [0, 1, 2].map(i => div(R.pag[i], R.lle[i]));
  R.vac = [0, 1, 2].map(i => noches[i] - R.pag[i] - R.usos[i] - R.cort[i] - R.ooo[i]);
  R.sum = noches;
  return {R, P, A, noches};
}

function alertas(x, H) {
  const a = [], n = k => +x[k] || 0, has = k => x[k] != null && x[k] !== '';
  if (!x) return a;
  const c = n('pag') + n('cort') + n('usos') + n('ooo');
  if (c > H) a.push(`El cuadre da ${c} habitaciones y el hotel tiene ${H}.`);
  if (has('hue') && has('pag') && n('hue') < n('pag')) a.push(`Hay menos huéspedes (${n('hue')}) que habitaciones pagando (${n('pag')}).`);
  if (n('gru') > n('pag') + n('cort')) a.push(`Grupos (${n('gru')}) supera las habitaciones vendidas; quizá son personas.`);
  if (has('ext') && has('nac') && n('nac') + n('ext') !== n('pag')) a.push(`Nacional + extranjero (${n('nac') + n('ext')}) no da las habitaciones pagando (${n('pag')}).`);
  if (n('evi') > 0 && !n('pax')) a.push('Hay ingreso de eventos y falta el PAX.');
  return a;
}

const MON = {jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12,ene:1,abr:4,ago:8,dic:12};
function fecha(v) {
  if (v instanceof Date && !isNaN(v)) { const q = new Date(v.getTime() + 432e5); return [q.getFullYear(), q.getMonth() + 1, q.getDate()]; }
  const s = String(v ?? ''); let m;
  if ((m = s.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})/))) return [+m[1], +m[2], +m[3]];
  if ((m = s.match(/([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/)) && MON[m[1].toLowerCase()]) return [+m[3], MON[m[1].toLowerCase()], +m[2]];
  if ((m = s.match(/\b(\d{1,2})[\s-]([A-Za-z]{3})[a-z]*[\s,-]+(\d{4})/)) && MON[m[2].toLowerCase()]) return [+m[3], MON[m[2].toLowerCase()], +m[1]];
  if ((m = s.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})/))) return +m[1] > 12 ? [+m[3], +m[2], +m[1]] : [+m[3], +m[1], +m[2]];
  return null;
}
const iso = f => f[0] + '-' + p2(f[1]) + '-' + p2(f[2]);
const txt = v => String(v ?? '').replace(/\s+/g, ' ').trim();
const num = v => typeof v === 'number' ? v : (parseFloat(String(v ?? '').replace(/[$,\s]/g, '')) || 0);

// 'hotel' | 'eventos' | 'otros' | 'no' | undefined (hay que preguntar)
function categoria(cod, extra) {
  if (extra?.[cod]) return extra[cod];
  const C = root.FLASH_CONFIG.codigos;
  if (C[cod]) return C[cod];
  for (const p in C) if (p.endsWith('*') && cod.length === 4 && cod.startsWith(p.slice(0, -1))) return C[p];
}
function clasifica(cargos, cuartos, extra) {
  const t = {hotel: cuartos, eventos: 0, otros: 0, no: 0}, faltan = [];
  for (const c of cargos) { const g = categoria(c.cod, extra); if (g) t[g] += c.neto; else faltan.push(c); }
  return {ing: red(t.hotel), evi: red(t.eventos), otr: red(t.otros), faltan};
}
function leeFinalAudit(f) { // f: filas (arreglo de arreglos)
  if (!f.slice(0, 15).some(r => r?.some(c => txt(c) === 'Final Audit'))) return null;
  let fe = null;
  for (const r of f.slice(0, 8)) for (const c of r || []) if (/^Date:/i.test(txt(c))) fe = fecha(txt(c).slice(5));
  if (!fe) throw Error('El Final Audit no trae la fecha del reporte.');
  const ini = t => f.findIndex(r => txt(r?.[1]) === t);
  const lee = t => {
    const i = ini(t); if (i < 0) throw Error('Falta la sección ' + t + ' en el Final Audit.');
    const h = f[i + 1].map(txt), cn = h.indexOf('Net Today'), cc = h.indexOf('Charge Type Code'), out = []; let tot = null;
    for (let j = i + 2; j < f.length; j++) {
      const r = f[j] || [];
      if (txt(r[1]) === 'Totals') { tot = num(r[cn]); break; }
      if (txt(r[cc])) out.push({cod: txt(r[cc]), nom: txt(r[1]), neto: num(r[cn])});
    }
    if (tot == null || Math.abs(tot - out.reduce((s, x) => s + x.neto, 0)) > 0.02) throw Error('Los renglones de ' + t + ' no suman su total.');
    return {tot, out};
  };
  const rr = lee('Room Revenue'), ch = lee('Charges');
  const s = ini('Statistical Counts'), hs = f[s + 1].map(txt).indexOf('Actual Today'), st = {};
  for (let j = s + 2; j < f.length && txt(f[j]?.[1]) !== 'Totals'; j++) st[txt(f[j]?.[1])] = num(f[j]?.[hs]);
  const q = n => { if (!(n in st)) throw Error('No encontré "' + n + '" en el Final Audit.'); return st[n]; };
  const z = q('Zero Rate Rooms');
  return {tipo: 'Final Audit', fecha: iso(fe), cuartos: rr.tot, cargos: ch.out.filter(c => c.neto),
    vacias: st['Vacant Rooms'],
    datos: {pag: q('Total Sold Rooms') - z, cort: z, usos: st['House Rooms'] ?? st['House Use Rooms'] ?? 0,
      ooo: q('Out of Order'), hue: q('Total Guests'), lle: q('Arrivals')}};
}
function leeForecast(f) {
  let cg = -1, cs = -1, hr = -1;
  f.slice(0, 40).forEach((r, i) => (r || []).forEach((c, j) => {
    const t = txt(c).toLowerCase();
    if (cg < 0 && t.includes('group rooms picked up')) { cg = j; hr = Math.max(hr, i); }
    if (cs < 0 && t.includes('total rooms sold allocated')) { cs = j; hr = Math.max(hr, i); }
  }));
  if (cg < 0 || cs < 0) return null;
  const filas = {};
  for (const r of f.slice(hr + 1)) {
    let fe = null; for (const c of (r || []).slice(0, 4)) if ((fe = fecha(c))) break;
    if (fe && !(iso(fe) in filas)) filas[iso(fe)] = {gru: num(r[cg]), sold: num(r[cs])};
  }
  return Object.keys(filas).length ? {tipo: 'Occupancy Forecast', filas} : null;
}
const suma1 = (s, n) => { const [y, m, d] = s.split('-').map(Number), q = new Date(y, m - 1, d + n); return iso([q.getFullYear(), q.getMonth() + 1, q.getDate()]); };
function deForecast(fc, s) {
  const o = {}, a = fc.filas[s], b = fc.filas[suma1(s, 1)], c = fc.filas[suma1(s, 2)];
  if (a) { o.gru = a.gru; o.p1 = a.sold; } if (b) o.p2 = b.sold; if (c) o.p3 = c.sold;
  return o;
}
root.DF = {MESES, CAMPOS, KEYS, p2, mesId, diasMes, diaAnio, dia, suma, flash, alertas, categoria, clasifica, leeFinalAudit, leeForecast, deForecast, suma1, iso, red};
})(typeof window === 'undefined' ? globalThis : window);
