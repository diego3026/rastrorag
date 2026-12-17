/* RastroRAG · tests de verificación ×2 y contra artefactos (S3*)
 * Los usa el Dashboard (insignia «Verificado ×2») y Node:  node tests/test_verificacion_x2.js
 */
export const RASTRO_TESTS = (R) => {
  "use strict";
  const res = [];
  const add = (id, nombre, ok, detalle) => res.push({ id, nombre, ok: !!ok, detalle });
  const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
  const p0 = R.defaults();
  const an = R.analitica(p0);

  // T1 · Techo: Q* de grafo con N = 1e5 coincide con el Atlas (0,6098)
  add("T1", "Techo Q*(grafo, 1e5) = 0,6098 (Atlas v0.1)", Math.abs(p0.Qstar - 0.6098) < 1e-4,
      `Q* = ${p0.Qstar.toFixed(5)}`);

  // T2 · Verificación ×2 del periodo: numérico (eventos) vs analítico P = max(L/c, τ)
  const s = R.simular("v1", p0, [0, 0.3], 8 * an.P, 0.05);
  const gaps = s.resets.slice(1).map((t, i) => t - s.resets[i]);
  const Pnum = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  add("T2", "Periodo numérico = analítico (error < 1e-3)", rel(Pnum, an.P) < 1e-3,
      `P analítico ${an.P.toFixed(4)} d · numérico ${Pnum.toFixed(4)} d · error ${rel(Pnum, an.P).toExponential(2)}`);

  // T3 · Verificación ×2 del umbral transcrítico θ_T: bisección sobre la simulación completa
  const g = (th) => R.crecimiento(Object.assign({}, p0, { theta: th }), 0.05, 6);
  const thNum = R.bisect(g, 0.46, 0.54, 30);
  add("T3", "θ_T numérico = analítico 0,501 (error < 5e-3)", rel(thNum, an.thetaT) < 5e-3,
      `θ_T analítico ${an.thetaT.toFixed(4)} · numérico ${thNum.toFixed(4)} · error ${rel(thNum, an.thetaT).toExponential(2)}`);

  // T4 · Contra artefactos: paso h y h/2 dan el mismo θ_T y el mismo periodo
  const g2 = (th) => R.crecimiento(Object.assign({}, p0, { theta: th }), 0.025, 6);
  const thNum2 = R.bisect(g2, 0.46, 0.54, 30);
  add("T4", "Paso h vs h/2: θ_T no cambia (diferencia < 1e-3)", Math.abs(thNum - thNum2) < 1e-3,
      `h = 0,05 → ${thNum.toFixed(4)} · h = 0,025 → ${thNum2.toFixed(4)}`);

  // T5 · Contra artefactos: tres condiciones iniciales → mismo régimen (adopción con θ = 0,55)
  const ics = [[0, 0.01], [0.3, 0.3], [0.4, 0.8]];
  const ms = ics.map((x0) => R.Tmedia("v1", p0, x0, 600, 0.05, 6 * an.P).media);
  const spread = (Math.max(...ms) - Math.min(...ms)) / Math.max(...ms);
  add("T5", "Tres condiciones iniciales → mismo T medio (dispersión < 1 %)", spread < 0.01,
      `T medio: ${ms.map((m) => m.toFixed(4)).join(" · ")}`);

  // T6 · Contra artefactos: barrido de ida y vuelta en θ sin histéresis
  const ths = []; for (let th = 0.46; th <= 0.5801; th += 0.01) ths.push(+th.toFixed(3));
  let T = 0.01; const ida = {}, vuelta = {};
  for (const th of ths) { const r = R.Tmedia("v1", Object.assign({}, p0, { theta: th }), [0, T], 400, 0.05, 100); ida[th] = r.media; T = r.fin; }
  for (const th of ths.slice().reverse()) { const r = R.Tmedia("v1", Object.assign({}, p0, { theta: th }), [0, T], 400, 0.05, 100); vuelta[th] = r.media; T = r.fin; }
  const dmax = Math.max(...ths.map((th) => Math.abs(ida[th] - vuelta[th])));
  add("T6", "Barrido de ida y vuelta en θ: sin histéresis (diferencia < 0,02)", dmax < 0.02,
      `máxima diferencia ${dmax.toExponential(2)}`);

  // T7 · Registro: cada versión corre sin error con sus valores por defecto
  const malas = Object.keys(R.REGISTRY).filter((id) => {
    const r = R.simular(id, p0, [0, 0.1], 100, 0.05);
    return r.T.some((v) => !isFinite(v)) || r.D.some((v) => !isFinite(v));
  });
  add("T7", "Registro: todas las versiones corren con sus valores por defecto", malas.length === 0,
      `${Object.keys(R.REGISTRY).length} versiones · fallan: ${malas.length ? malas.join(", ") : "ninguna"}`);

  // T8 · Lámina A7: días máximos entre reindexaciones (grafo 1e5 = 11,8 ; texto 1e5 = nunca)
  const pg = R.analitica(R.defaults({ rep: "grafo", N: 1e5 })).Pmax;
  const pt = R.analitica(R.defaults({ rep: "texto", N: 1e5 }));
  add("T8", "Lámina A7: grafo 1e5 = 11,8 días; texto 1e5 = nunca adopta", Math.abs(pg - 11.85) < 0.05 && !pt.adopcionPosible,
      `grafo 1e5: ${pg.toFixed(2)} d · texto 1e5: Q* = ${pt.Qstar.toFixed(3)} < q0`);

  // T9 · Registro sano: v0, v1 y la versión externa, cada una con su ficha completa
  const req = ["id", "semver", "nombre", "rhs", "ecuaciones", "supuestos", "cambios", "fuente", "usa"];
  const ids = Object.keys(R.REGISTRY);
  const incompletas = ids.filter((id) => req.some((k) => R.REGISTRY[id][k] === undefined));
  add("T9", "Registro sano: v0, v1 y versión externa con ficha completa", ["v0", "v1", "lit-ChoGarciaMolina-2003"].every((i) => ids.includes(i)) && incompletas.length === 0,
      `${ids.length} versiones · incompletas: ${incompletas.length ? incompletas.join(", ") : "ninguna"}`);

  // T10 · Selector: A = B da diferencia cero y una versión fantasma aparece sola en el registro
  const a1 = R.simular("v1", p0, [0, 0.1], 60, 0.05), a2 = R.simular("v1", p0, [0, 0.1], 60, 0.05);
  const dAB = Math.max(...a1.T.map((v, i) => Math.abs(v - a2.T[i])));
  R.register(Object.assign({}, R.REGISTRY.v1, { id: "v-test", semver: "0.0.0" }));
  const aparece = Object.keys(R.REGISTRY).includes("v-test");
  const sf = R.simular("v-test", p0, [0, 0.1], 60, 0.05);
  const dF = Math.max(...sf.T.map((v, i) => Math.abs(v - a1.T[i])));
  delete R.REGISTRY["v-test"];
  add("T10", "Selector: A = B da diferencia cero y la versión fantasma aparece sola", dAB < 1e-12 && aparece && dF < 1e-12,
      `A = B: ${dAB.toExponential(1)} · fantasma registrada: ${aparece ? "sí" : "no"}, igual a v1: ${dF.toExponential(1)}`);

  // T11 · Reproducción de la literatura: frescura media con refresco uniforme (Cho y Garcia-Molina, 2003)
  // F̄ = (1 − e^{−λI}) / (λI). La versión externa simulada debe reproducirla.
  const casos = [[0.05, 10], [0.002, 120], [0.0156, 30]];
  const errs = casos.map(([c, I]) => {
    const q = Object.assign({}, p0, { c, I });
    const s = R.simular("lit-ChoGarciaMolina-2003", q, [0, 0.1], 6 * I, Math.min(0.05, I / 400));
    let acc = 0; for (let i = 1; i < s.t.length; i++) if (s.t[i] <= 6 * I && s.t[i - 1] >= I) acc += 0.5 * ((1 - s.D[i]) + (1 - s.D[i - 1])) * (s.t[i] - s.t[i - 1]);
    const Fnum = acc / (5 * I), Fpub = (1 - Math.exp(-c * I)) / (c * I);
    return Math.abs(Fnum - Fpub) / Fpub;
  });
  add("T11", "Reproducción de Cho y Garcia-Molina (2003): frescura media simulada = publicada (error < 1e-3)", Math.max(...errs) < 1e-3,
      `errores relativos: ${errs.map((e) => e.toExponential(1)).join(" · ")}`);

  return res;
};
export default RASTRO_TESTS;
