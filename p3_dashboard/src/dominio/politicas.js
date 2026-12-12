/* Capa de DOMINIO · evaluación de políticas de reindexación con el historial real de git
 * Se reproduce día a día qué archivos del índice quedaron desactualizados desde la última
 * reindexación y se comparan dos políticas:
 *   - UMBRAL:     reindexar cuando D ≥ Dmax (y han pasado al menos τ días)  ← la de RastroRAG
 *   - CALENDARIO: reindexar cada I días                                      ← la de Cho y Garcia-Molina
 * Denominador: archivos presentes en t0 (git ls-tree). Archivos nuevos no cuentan como desfase.
 */
export const RRAG_POL = (() => {
  "use strict";
  const dia = (s) => Math.round(Date.parse(s + "T00:00:00Z") / 86400000);

  function preparar(commits, archivos, Nmanual, t0) {
    const d0 = t0 ? dia(t0) : dia(commits[0].fecha);
    if (!isFinite(d0)) throw new Error("Fecha t0 inválida (usa AAAA-MM-DD).");
    const universo = archivos && archivos.length ? new Set(archivos) : null;
    const N = universo ? universo.size : Nmanual;
    if (!N || N <= 0) throw new Error("Falta el número de archivos del índice (carga git ls-tree o escribe N).");
    const porDia = new Map();
    commits.forEach((c) => {
      const k = dia(c.fecha) - d0;
      if (k < 0) return;
      const s = porDia.get(k) || new Set();
      c.cambios.forEach((x) => { if (x.estado !== "A") { if (!universo || universo.has(x.ruta)) s.add(x.ruta); } });
      porDia.set(k, s);
    });
    const ultimo = Math.max(...porDia.keys());
    return { porDia, N, dias: Math.max(0, ultimo), t0: t0 || commits[0].fecha, universo: !!universo };
  }

  // Curva sin reindexar: D(Δ)
  function curva(prep, horizonte) {
    const H = Math.max(prep.dias, horizonte || 0), vistos = new Set(), out = [];
    for (let t = 0; t <= H; t++) { (prep.porDia.get(t) || []).forEach((r) => vistos.add(r)); out.push({ t, D: vistos.size / prep.N }); }
    return out;
  }

  function simular(prep, politica, horizonte) {
    const H = Math.max(prep.dias, horizonte || 0);
    let viejos = new Set(), ultima = 0;
    const serie = [], reind = [];
    for (let t = 0; t <= H; t++) {
      (prep.porDia.get(t) || []).forEach((r) => viejos.add(r));
      let D = viejos.size / prep.N;
      const toca = politica.tipo === "umbral" ? D >= politica.Dmax && t - ultima >= politica.tau : t > 0 && t - ultima >= politica.I;
      if (toca) { reind.push({ t, D }); viejos = new Set(); ultima = t; D = 0; }
      serie.push({ t, D });
    }
    return { serie, reind };
  }

  function comparar(prep, Dmax, tau, Icalendario, horizonte) {
    const u = simular(prep, { tipo: "umbral", Dmax, tau }, horizonte);
    const n = u.reind.length;
    const H = Math.max(prep.dias, horizonte || 0);
    const I = Icalendario || (n > 0 ? H / n : H + 1);
    const k = simular(prep, { tipo: "calendario", I }, horizonte);
    const met = (r) => {
      // desfase visto por el usuario justo antes de cada reindexación (máximo) y días por encima de Dmax
      let encima = 0, maxD = 0, suma = 0;
      const pre = r.serie.map((s, i) => { const re = r.reind.find((x) => x.t === s.t); return re ? re.D : s.D; });
      pre.forEach((d) => { if (d > Dmax + 1e-12) encima++; maxD = Math.max(maxD, d); suma += d; });
      return { reindexaciones: r.reind.length, diasEncima: encima, maxD, Dmedio: suma / pre.length, pre };
    };
    return { umbral: Object.assign(u, met(u)), calendario: Object.assign(k, met(k)), I, horizonte: H };
  }
  return { preparar, curva, simular, comparar };
})();
export default RRAG_POL;
