// Sensibilidad uno-a-la-vez ±20 % de los parámetros del modelo v1 sobre las conclusiones del pitch.
// Conclusiones: (1) con θ = 0,55 el equipo adopta el asistente; (2) días máximos sin reindexar (Pmax);
// (3) desfase máximo tolerable Dmax («1 de cada 4 archivos»); (4) umbral de abandono θ_T. Escribe data/sensibilidad_20.json.
import { writeFileSync } from "node:fs";
import R from "../p1_modelo/rastro_core.js";
const p0 = R.defaults(), a0 = R.analitica(p0);
const pars = ["c", "gamma", "q0", "a", "b", "theta", "Qstar"];
const filas = [];
for (const k of pars) for (const f of [0.8, 1.2]) {
  const p = { ...p0, [k]: p0[k] * f }; const a = R.analitica(p);
  filas.push({ parametro: k, cambio: f === 0.8 ? "−20 %" : "+20 %", valor: +p[k].toFixed(4),
    adopta: a.adopta, Pmax: +a.Pmax.toFixed(2), Dmax: +a.Dmax.toFixed(3), thetaT: +a.thetaT.toFixed(3),
    cambiaConclusion: a.adopta !== a0.adopta });
}
const nominal = { adopta: a0.adopta, Pmax: +a0.Pmax.toFixed(2), Dmax: +a0.Dmax.toFixed(3), thetaT: +a0.thetaT.toFixed(3) };
writeFileSync(new URL("../data/sensibilidad_20.json", import.meta.url), JSON.stringify({ nominal, filas }, null, 1));
console.log("nominal", nominal); console.table(filas);
