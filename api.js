/* Versión de demostración: datos inventados y guardado en este navegador (sin servidor).
   En la instalación real este archivo se cambia por el que habla con la API. */
(function () {
  "use strict";
  const CLAVE = "daily-flash-demo-1", H = FLASH_CONFIG.habitaciones, p2 = DF.p2;
  // azar con semilla: todos ven las mismas cifras el mismo día
  const azar = n => { let t = (n + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hoy = new Date(), Y = hoy.getFullYear(), fin = new Date(Y, hoy.getMonth(), hoy.getDate() - 3);
  function dia(f, cr) {
    const s = f.getFullYear() * 1000 + Math.round((f - new Date(f.getFullYear(), 0, 0)) / 864e5), z = k => azar(s * 31 + k), w = f.getDay();
    const cort = z(1) < .08 ? 1 : 0, ooo = Math.floor(z(2) * 5);
    const pag = Math.min(H - cort - ooo, Math.round(H * (.42 + .16 * (w > 1 && w < 5) + .12 * (w > 4) + .3 * z(3)) * cr));
    const ext = Math.round(pag * .08 * z(4)), pax = z(5) < .2 ? 15 + Math.round(z(6) * 40) : 0, red = DF.red;
    return { pag, hue: Math.round(pag * (1.35 + .5 * z(7))), usos: 0, cort, nsc: Math.floor(z(8) * 3), nsn: Math.floor(z(9) * 2), ooo, cam: 0,
      nac: pag - ext, ext, gru: Math.round(pag * .3 * z(10)), ing: red(pag * (1350 + 400 * z(11)) * cr), lle: Math.round(pag * (.35 + .25 * z(12))),
      p1: pag, p2: Math.round(H * (.4 + .5 * z(13))), p3: Math.round(H * (.35 + .45 * z(14))), pax, evi: pax * 320, otr: red(800 + 3500 * z(15)) };
  }
  function inventa() {
    const d = { dias: {}, presupuesto: {}, config: { hotel: { hab: H } } };
    for (let f = new Date(Y - 1, 0, 1); f <= fin || f.getFullYear() < Y; f.setDate(f.getDate() + 1)) {
      const m = DF.mesId(f.getFullYear(), f.getMonth() + 1);
      (d.dias[m] ??= { dias: {} }).dias[f.getDate()] = dia(f, f.getFullYear() < Y ? .92 : 1);
    }
    const M = [...Array(12)].map((_, i) => i + 1), pag = M.map(m => Math.round(H * DF.diasMes(Y, m) * (.62 + .1 * azar(m))));
    d.presupuesto[Y] = { pag, ing: pag.map(n => n * 1500), evi: M.map(() => 60000), pax: M.map(() => 190), otr: M.map(() => 78000) };
    return d;
  }
  let datos, oyentes = [];
  try { datos = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { /* sin almacenamiento */ }
  datos ??= inventa();
  const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { /* solo en memoria */ } };
  const avisa = () => oyentes.forEach(([c, f]) => f({ empty: false, metadata: { fromCache: false },
    docs: Object.entries(datos[c]).map(([id, d]) => ({ id, data: () => structuredClone(d) })) }));
  async function escribe(ruta, b) {
    const [c, id] = ruta.split("/");
    if (c === "dias") { const m = datos.dias[id] ??= { dias: {} }; for (const d in b.dias) m.dias[d] = { ...m.dias[d], ...b.dias[d] }; }
    else if (c === "config") datos.config[id] = { map: { ...datos.config[id]?.map, ...b.map } };
    else datos[c][id] = structuredClone(b);
    guarda(); avisa();
  }
  // Final Audit inventado, con la misma forma que el de HotelKey, para el siguiente día sin capturar
  async function ejemplo() {
    await new Promise((ok, no) => { if (window.XLSX) return ok(); const s = document.createElement("script"); s.src = "xlsxlib.js"; s.onload = ok; s.onerror = no; document.head.append(s); });
    let f = new Date(fin); do f.setDate(f.getDate() + 1); while (datos.dias[DF.mesId(f.getFullYear(), f.getMonth() + 1)]?.dias[f.getDate()]?.pag != null);
    const x = dia(f, 1), en = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[f.getMonth()];
    const enc = [, "Charge Type Name", "Charge Type Code", "Actual Today", "Adjusted", "Adjusted Transferred", "Net Today"], r = (n, c, v) => [1, n, c, v, 0, 0, v];
    const fa = [["Hotel de demostración", , , , , , , , , , `Date: ${en} ${f.getDate()}, ${f.getFullYear()}`], [], ["Final Audit"], [],
      [, "Room Revenue"], enc, r("ACCOMMODATION", "RR", x.ing), [, "Totals", "", x.ing, 0, 0, x.ing], [],
      [, "Charges"], enc, r("FUNCTION/MEETING LUNCH - FOOD", "4010", x.evi), r("GUEST LAUNDRY", "5100", x.otr), [, "Totals", "", x.evi + x.otr, 0, 0, x.evi + x.otr], [],
      [, "Statistical Counts"], [, "Type", "Actual Today"], ...[["Vacant Rooms", H - x.pag - x.cort - x.ooo], ["Total Guests", x.hue], ["Arrivals", x.lle], ["Zero Rate Rooms", x.cort], ["Total Sold Rooms", x.pag + x.cort], ["Out of Order", x.ooo], ["House Rooms", 0]].map(q => [1, ...q]), [, "Totals"]];
    const w = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(w, XLSX.utils.aoa_to_sheet(fa), "Report");
    const t = new DataTransfer(); t.items.add(new File([XLSX.write(w, { type: "array", bookType: "xlsx" })], "Final Audit de ejemplo.xlsx"));
    location.hash = "captura";
    const i = document.getElementById("file"); i.files = t.files; i.dispatchEvent(new Event("change", { bubbles: true }));
  }
  document.getElementById("d-ej").onclick = ejemplo;
  document.getElementById("d-re").onclick = () => { datos = inventa(); try { localStorage.removeItem(CLAVE); } catch (e) { /* nada */ } avisa(); };
  window.FlashAPI = {
    clavePpto: true,
    pistaClave: "En esta demostración la clave es 1234. En la instalación real la valida el servidor.",
    async entraPpto(c) { if (c !== "1234") throw new Error("Clave incorrecta. En esta demostración es 1234."); },
    guardaPpto: (y, datos) => escribe("presupuesto/" + y, datos),
    abrir: async () => ({
      doc: ruta => ({ get: async () => ({ exists: true }), update: b => escribe(ruta, b), set: b => escribe(ruta, b) }),
      collection: c => ({ onSnapshot(f) { oyentes.push([c, f]); setTimeout(avisa); } })
    }),
    reporte: async () => {},
    descargas: { async save({ filename, data }) {
      const a = document.createElement("a"); a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data]));
      a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    } }
  };
})();
