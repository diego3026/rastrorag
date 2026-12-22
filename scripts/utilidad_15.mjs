// Utilidad en las 15 ventanas medidas (5 repos × 3 fechas t0): días con el índice sobre Dmax en 180 días,
// regla por umbral frente a calendario con el MISMO número de reindexaciones. Escribe data/utilidad_15.json.
// Entradas: data/utilidad/<repo>_<t0>_{historial,archivos}.txt (generadas con los comandos de «Cargar datos»).
import { readFileSync, writeFileSync } from "node:fs";
import R from "../p1_modelo/rastro_core.js";
import P from "../p3_dashboard/src/datos/parsers.js";
import Pol from "../p3_dashboard/src/dominio/politicas.js";
const an = R.analitica(R.defaults());
const rd = (f) => readFileSync(new URL(`../data/utilidad/${f}`, import.meta.url), "utf8");
const out = [];
for (const repo of ["requests", "flask", "fastapi", "commons-lang", "django"])
  for (const t0 of ["2025-06-01", "2025-09-01", "2025-12-01"]) {
    const pr = Pol.preparar(P.gitLog(rd(`${repo}_${t0}_historial.txt`)), P.lsTree(rd(`${repo}_${t0}_archivos.txt`)), null, t0);
    const c = Pol.comparar(pr, an.Dmax, 1, null, 180);
    out.push({ repo, t0, umbral: c.umbral.diasEncima, calendario: c.calendario.diasEncima, reindex: c.umbral.reindexaciones, reindexCal: c.calendario.reindexaciones, raw: c });
  }
const resumen = out.map(({ raw, ...r }) => r);
writeFileSync(new URL("../data/utilidad_15.json", import.meta.url), JSON.stringify({ Dmax: an.Dmax, horizonte: 180, ventanas: resumen }, null, 1));
console.table(resumen);
const tot = resumen.reduce((a, r) => ({ u: a.u + r.umbral, k: a.k + r.calendario }), { u: 0, k: 0 });
const mejor = resumen.filter((r) => r.umbral < r.calendario).length, igual = resumen.filter((r) => r.umbral === r.calendario).length, peor = resumen.length - mejor - igual;
const j = JSON.parse(readFileSync(new URL("../data/utilidad_15.json", import.meta.url), "utf8"));
j.total = { umbral: tot.u, calendario: tot.k, mejor, igual, peor };
writeFileSync(new URL("../data/utilidad_15.json", import.meta.url), JSON.stringify(j, null, 1));
console.log(`Total días sobre Dmax: umbral ${tot.u} vs calendario ${tot.k} · mejor en ${mejor}, igual en ${igual}, peor en ${peor} de ${resumen.length}`);
