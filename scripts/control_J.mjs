// Objetivo de control (Ficha T2 v2): minimizar J = pérdida de confianza + λ·costo de reindexar.
// pérdida = 1 − T̄/T*_fresco (confianza perdida frente a un índice siempre fresco), costo = reindexaciones por día.
import R from "../p1_modelo/rastro_core.js";
const base = R.defaults(), H = 365, LAM = Number(process.argv[2] || 0.5);
function evalua(p, th) {
  const q = { ...p, theta: th };
  const s = R.simular("v1", q, [0, 0.1], H, 0.05);
  let acc = 0, t0 = 60; for (let i = 1; i < s.t.length; i++) if (s.t[i - 1] >= t0) acc += 0.5 * (s.T[i] + s.T[i - 1]) * (s.t[i] - s.t[i - 1]);
  const Tbar = acc / (H - t0);
  const A = q.a * (q.Qstar - q.q0), Tf = (A + Math.sqrt(A * A + 4 * q.b * q.eps)) / (2 * q.b);
  const perd = Math.max(0, 1 - Tbar / Tf), costo = s.resets.length / H;
  return { th, perd, costo, J: perd + LAM * costo, Tbar };
}
const out = {};
for (const g of [0.2, 0.4, 0.8]) {
  const p = { ...base, gamma: g };
  const rows = []; for (let th = 0.40; th <= 0.6001; th += 0.01) rows.push(evalua(p, +th.toFixed(2)));
  const best = rows.reduce((a, b) => (b.J < a.J ? b : a));
  out[g] = { rows, best };
  console.log(`γ=${g}  θ*=${best.th}  J=${best.J.toFixed(3)}  pérdida=${best.perd.toFixed(3)}  reindex/día=${best.costo.toFixed(3)}`);
}
// regla robusta: θ que minimiza el peor J sobre γ
const ths = out[0.4].rows.map(r => r.th);
const worst = ths.map((th, i) => ({ th, Jmax: Math.max(...[0.2, 0.4, 0.8].map(g => out[g].rows[i].J)) }));
const rob = worst.reduce((a, b) => (b.Jmax < a.Jmax ? b : a));
console.log(`robusto (min-max sobre γ): θ=${rob.th}  peor J=${rob.Jmax.toFixed(3)}`);
const nom = out[0.4].rows.find(r => r.th === 0.55);
console.log(`nominal θ=0,55 con γ=0,4: J=${nom.J.toFixed(3)} pérdida=${nom.perd.toFixed(3)} reindex/día=${nom.costo.toFixed(3)}`);
import("node:fs").then(fs => fs.writeFileSync("data/control_J.json", JSON.stringify({ LAM, out, robusto: rob }, null, 1)));
