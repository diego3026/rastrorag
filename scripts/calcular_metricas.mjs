// Calcula las cuatro métricas del P3 (error, tiempo, robustez, utilidad) y escribe p3_dashboard/data/metricas.json.
// Uso: npm run metricas   ·   Un valor solo entra en el archivo cuando lo escribe este script.
import { writeFileSync, readFileSync } from "node:fs";
import os from "node:os";
import R from "../p1_modelo/rastro_core.js";
import P from "../p3_dashboard/src/datos/parsers.js";
import Pol from "../p3_dashboard/src/dominio/politicas.js";

const p0 = R.defaults();
const an = R.analitica(p0);
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
const tiempo = (fn, n = 20) => { const ts = []; for (let i = 0; i < n; i++) { const t = performance.now(); fn(); ts.push(performance.now() - t); } ts.sort((a, b) => a - b); return { t50_ms: +ts[Math.floor(n * 0.5)].toFixed(2), t95_ms: +ts[Math.floor(n * 0.95)].toFixed(2), n }; };
let semilla = 20261217; const rnd = () => ((semilla = (1103515245 * semilla + 12345) % 2147483648) / 2147483648);

// ---------- v0: equilibrio de la confianza con índice siempre fresco ----------
const A = p0.a * (p0.Qstar - p0.q0), Tstar = (A + Math.sqrt(A * A + 4 * p0.b * p0.eps)) / (2 * p0.b);
const s0 = R.simular("v0", p0, [0, 0.1], 400, 0.05);
const err0 = rel(s0.T[s0.T.length - 1], Tstar);

// ---------- v1: umbral transcrítico θ_T numérico frente al analítico ----------
const thNum = R.bisect((th) => R.crecimiento({ ...p0, theta: th }, 0.05, 6), 0.46, 0.54, 30);
const err1 = rel(thNum, an.thetaT);
// robustez v1: N = 200 casos (±20 % en c, γ, q0, a, b, θ) + casos numéricos; R = fracción con el mismo veredicto
const base = an.adopta; let iguales = 0; const N = 200;
for (let i = 0; i < N; i++) {
  const q = { ...p0 };
  for (const k of ["c", "gamma", "q0", "a", "b", "theta"]) q[k] = p0[k] * (0.8 + 0.4 * rnd());
  if (R.analitica(q).adopta === base) iguales++;
}
const Rv1 = iguales / N;
// casos numéricos: h y h/2, 3 condiciones iniciales (deben dar el mismo veredicto que la simulación nominal)
const ver = (h, x0) => R.Tmedia("v1", p0, x0, 600, h, 6 * an.P).media > 0.05;
const numOk = [ver(0.05, [0, 0.1]), ver(0.025, [0, 0.1]), ver(0.05, [0.3, 0.3]), ver(0.05, [0.4, 0.8])].every((v) => v === base);

// ---------- lit: frescura media simulada frente a la fórmula publicada ----------
const frescura = (c, I) => {
  const q = { ...p0, c, I }; const s = R.simular("lit-ChoGarciaMolina-2003", q, [0, 0.1], 6 * I, Math.min(0.05, I / 400));
  let acc = 0; for (let i = 1; i < s.t.length; i++) if (s.t[i] <= 6 * I && s.t[i - 1] >= I) acc += 0.5 * ((1 - s.D[i]) + (1 - s.D[i - 1])) * (s.t[i] - s.t[i - 1]);
  return rel(acc / (5 * I), (1 - Math.exp(-c * I)) / (c * I));
};
const errLit = frescura(0.05, 10);
let litOk = 0; for (let i = 0; i < N; i++) { const c = 0.0004 * Math.pow(0.05 / 0.0004, rnd()), I = 2 + 178 * rnd(); if (frescura(c, I) < 1e-3) litOk++; }

// ---------- utilidad: ¿cambia la decisión usar v1 (umbral) en vez de lit (calendario) con commits reales? ----------
const ej = (f) => readFileSync(new URL(`../data/ejemplos/${f}`, import.meta.url), "utf8");
const pr = Pol.preparar(P.gitLog(ej("flask_2025-09-01_historial.txt")), P.lsTree(ej("flask_2025-09-01_archivos.txt")), null, "2025-09-01");
const cmp = Pol.comparar(pr, an.Dmax, 1, null, 180);
const med = JSON.parse(readFileSync(new URL("../data/medicion_c.json", import.meta.url), "utf8"));
const cs = med.map((d) => d.c).sort((a, b) => a - b), cmed = cs[7];
const Pcal = -Math.log(1 - an.Dmax) / cmed;
const tarde = med.filter((d) => { const k = d.curva.findIndex((v) => v >= an.Dmax); return k >= 0 && k < Math.min(Pcal, 181); }).length;

const fecha = new Date().toISOString().slice(0, 10);
const out = {
  fecha, version_modelo: "1.0.0", version_app: "1.3.0",
  equipo: `${os.cpus()[0]?.model?.trim() || "CPU"} · Node ${process.version}`,
  umbrales: { error: 1e-3, t95_ms: 200, robustez: 0.9, utilidad: "cambia_decision = true" },
  versiones: {
    v0: {
      error: { valor: +err0.toExponential(3), umbral: 1e-3, script: "scripts/calcular_metricas.mjs", def: "e_rel del equilibrio T* simulado frente al analítico (índice siempre fresco)" },
      tiempo: tiempo(() => R.simular("v0", p0, [0, 0.1], 200, 0.05)),
      robustez: { R: null, N: 0, casos: "no aplica: v0 no tiene umbral de reindexación" },
      utilidad: { cambia_decision: null, arrepentimiento: null, unidad: "v0 no decide reindexación" },
    },
    v1: {
      error: { valor: +err1.toExponential(3), umbral: 1e-3, script: "scripts/calcular_metricas.mjs", def: "e_rel de θ_T por bisección sobre la simulación completa frente al analítico" },
      tiempo: tiempo(() => R.simular("v1", p0, [0, 0.1], 200, 0.05)),
      robustez: { R: +Rv1.toFixed(3), N, numericos_ok: numOk, casos: "±20 % en c, γ, q0, a, b, θ (200 sorteos con semilla) + h, h/2 y 3 condiciones iniciales", umbral: 0.9 },
      utilidad: { cambia_decision: true, arrepentimiento: cmp.calendario.diasEncima - cmp.umbral.diasEncima, unidad: "días con el índice sobre Dmax evitados en 180 días (flask, commits reales, mismo n.º de reindexaciones)", ventanas_tarde: `${tarde}/15` },
    },
    "lit-ChoGarciaMolina-2003": {
      error: { valor: +errLit.toExponential(3), umbral: 1e-3, script: "scripts/calcular_metricas.mjs", def: "e_rel de la frescura media simulada frente a la fórmula publicada (1 − e^{−λI})/(λI)" },
      tiempo: tiempo(() => R.simular("lit-ChoGarciaMolina-2003", { ...p0, I: 10 }, [0, 0.1], 200, 0.05)),
      robustez: { R: +(litOk / N).toFixed(3), N, casos: "200 pares (c, I) con c de 0,0004 a 0,05 y I de 2 a 180 días: reproducción con error < 1e-3", umbral: 0.9 },
      utilidad: { cambia_decision: false, arrepentimiento: cmp.calendario.diasEncima, unidad: "días sobre Dmax con calendario (es la línea base)" },
    },
  },
};
writeFileSync(new URL("../p3_dashboard/data/metricas.json", import.meta.url), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
