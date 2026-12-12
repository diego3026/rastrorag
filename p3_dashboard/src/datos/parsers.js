/* Capa de DATOS · lectura de archivos del usuario (todo ocurre en el navegador; nada se envía)
 * Formatos aceptados:
 *  1. Desfase  CSV  «dias,D[,serie]»          o el JSON de la medición (data/medicion_c.json)
 *  2. Calidad  CSV  «D,Q»                     (Q = calidad de recuperación, p. ej. recall@k, entre 0 y 1)
 *  3. Git      texto de  git log --first-parent --reverse --name-status --format="@@%H|%ad" --date=short -- "*.py"
 *              más (opcional) la lista  git ls-tree -r --name-only <commit_t0>
 *  4. Escenario JSON exportado por esta aplicación
 */
export const RRAG_PARSERS = (() => {
  "use strict";
  function filasCSV(texto) {
    const lin = texto.replace(/\r/g, "").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
    if (!lin.length) throw new Error("El archivo está vacío.");
    const sep = lin[0].includes(";") && !lin[0].includes(",") ? ";" : lin[0].includes("\t") ? "\t" : ",";
    const cab = lin[0].split(sep).map((s) => s.trim().toLowerCase());
    const filas = lin.slice(1).map((l) => l.split(sep).map((s) => s.trim()));
    return { cab, filas };
  }
  const num = (s) => { const v = parseFloat(String(s).replace(",", ".")); return v; };
  function col(cab, nombres) { for (const n of nombres) { const i = cab.indexOf(n); if (i >= 0) return i; } return -1; }

  function desfaseCSV(texto) {
    const t = texto.trim();
    if (t.startsWith("[")) { // JSON de la medición
      const arr = JSON.parse(t);
      return arr.map((r) => ({ nombre: `${r.repo} ${r.t0}`, puntos: r.curva.map((D, i) => ({ t: i, D })) }));
    }
    const { cab, filas } = filasCSV(texto);
    const it = col(cab, ["dias", "días", "t", "delta", "dia", "día"]), iD = col(cab, ["d", "desfase"]), is = col(cab, ["serie", "repo", "nombre"]);
    if (it < 0 || iD < 0) throw new Error("Faltan columnas: se esperan «dias» y «D».");
    const series = {};
    filas.forEach((f) => { const k = is >= 0 ? f[is] : "datos"; (series[k] = series[k] || []).push({ t: num(f[it]), D: num(f[iD]) }); });
    const out = Object.entries(series).map(([nombre, puntos]) => ({ nombre, puntos: puntos.filter((p) => isFinite(p.t) && isFinite(p.D)) }));
    out.forEach((s) => { if (s.puntos.some((p) => p.D < 0 || p.D > 1)) throw new Error(`En «${s.nombre}» hay D fuera de [0, 1].`); });
    return out;
  }

  function calidadCSV(texto) {
    const { cab, filas } = filasCSV(texto);
    const iD = col(cab, ["d", "desfase"]), iQ = col(cab, ["q", "calidad", "recall", "precision", "precisión"]);
    if (iD < 0 || iQ < 0) throw new Error("Faltan columnas: se esperan «D» y «Q».");
    const P = filas.map((f) => ({ D: num(f[iD]), Q: num(f[iQ]) })).filter((p) => isFinite(p.D) && isFinite(p.Q));
    if (P.some((p) => p.Q < 0 || p.Q > 1 || p.D < 0 || p.D > 1)) throw new Error("D y Q deben estar entre 0 y 1.");
    return P;
  }

  function gitLog(texto) {
    const commits = []; let cur = null;
    texto.replace(/\r/g, "").split("\n").forEach((l) => {
      if (l.startsWith("@@")) { const [h, f] = l.slice(2).split("|"); cur = { hash: h.trim(), fecha: (f || "").trim(), cambios: [] }; commits.push(cur); return; }
      if (!cur || !l.trim()) return;
      const p = l.split("\t");
      const st = p[0].trim();
      if (/^[AMDTRC]\d*$/.test(st)) cur.cambios.push({ estado: st[0], ruta: p[1], nueva: p[2] });
    });
    if (!commits.length) throw new Error("No encontré commits: usa el formato --format=\"@@%H|%ad\" con --name-status.");
    if (commits.some((c) => !/^\d{4}-\d{2}-\d{2}$/.test(c.fecha))) throw new Error("Las fechas deben venir como AAAA-MM-DD (usa --date=short).");
    return commits;
  }
  function lsTree(texto) { return texto.replace(/\r/g, "").split("\n").map((l) => l.trim()).filter(Boolean); }

  function escenario(texto) {
    const o = JSON.parse(texto);
    if (!o || typeof o !== "object" || !o.parametros) throw new Error("No es un escenario de RastroRAG (falta «parametros»).");
    return o;
  }
  return { desfaseCSV, calidadCSV, gitLog, lsTree, escenario, filasCSV };
})();
export default RRAG_PARSERS;
