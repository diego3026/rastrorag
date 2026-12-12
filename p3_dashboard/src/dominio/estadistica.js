/* Capa de DOMINIO · estadística de calibración (sin dependencias de interfaz)
 * - ajustarC:     D(Δ) = 1 − e^{−cΔ}                (mínimos cuadrados, búsqueda dorada en log c)
 * - ajustarDinf:  D(Δ) = D∞ (1 − e^{−kΔ})           (fracción estable de archivos)
 * - ajustarGamma: Q = Q* (1 − γ D)                   (regresión lineal + bootstrap del IC 95 %)
 * - rafagas:      saltos diarios de D mayores que un umbral
 */
export const RRAG_EST = (() => {
  "use strict";
  const sse = (pts, f) => pts.reduce((s, p) => s + (p.D - f(p.t)) ** 2, 0);
  function dorada(fn, a, b, it) {
    const g = (Math.sqrt(5) - 1) / 2; let c = b - g * (b - a), d = a + g * (b - a), fc = fn(c), fd = fn(d);
    for (let i = 0; i < (it || 80); i++) { if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = fn(c); } else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = fn(d); } }
    return (a + b) / 2;
  }
  function r2(pts, f) {
    const m = pts.reduce((s, p) => s + p.D, 0) / pts.length;
    const st = pts.reduce((s, p) => s + (p.D - m) ** 2, 0);
    return st > 0 ? 1 - sse(pts, f) / st : NaN;
  }
  function ajustarC(pts) {
    const P = pts.filter((p) => isFinite(p.t) && isFinite(p.D) && p.t >= 0);
    if (P.length < 3) throw new Error("Se necesitan al menos 3 puntos (días, D).");
    const lc = dorada((l) => sse(P, (t) => 1 - Math.exp(-Math.exp(l) * t)), Math.log(1e-6), Math.log(5));
    const c = Math.exp(lc), f = (t) => 1 - Math.exp(-c * t);
    return { c, rmse: Math.sqrt(sse(P, f) / P.length), r2: r2(P, f), n: P.length, f };
  }
  function ajustarDinf(pts) {
    const P = pts.filter((p) => isFinite(p.t) && isFinite(p.D) && p.t >= 0);
    if (P.length < 4) throw new Error("Se necesitan al menos 4 puntos.");
    let best = null;
    for (let Di = 0.02; Di <= 1.0001; Di += 0.01) {
      const lk = dorada((l) => sse(P, (t) => Di * (1 - Math.exp(-Math.exp(l) * t))), Math.log(1e-6), Math.log(5), 60);
      const k = Math.exp(lk), e = sse(P, (t) => Di * (1 - Math.exp(-k * t)));
      if (!best || e < best.e) best = { Dinf: Math.min(1, Di), k, e };
    }
    const f = (t) => best.Dinf * (1 - Math.exp(-best.k * t));
    return { Dinf: best.Dinf, k: best.k, rmse: Math.sqrt(best.e / P.length), r2: r2(P, f), f };
  }
  function ols(P) {
    const n = P.length, mx = P.reduce((s, p) => s + p.D, 0) / n, my = P.reduce((s, p) => s + p.Q, 0) / n;
    let sxx = 0, sxy = 0; P.forEach((p) => { sxx += (p.D - mx) ** 2; sxy += (p.D - mx) * (p.Q - my); });
    const b1 = sxy / sxx, b0 = my - b1 * mx;
    return { b0, b1 };
  }
  function ajustarGamma(pts, nboot, semilla) {
    const P = pts.filter((p) => isFinite(p.D) && isFinite(p.Q));
    if (P.length < 4) throw new Error("Se necesitan al menos 4 pares (D, Q).");
    const { b0, b1 } = ols(P);
    if (!(b0 > 0)) throw new Error("La calidad con D = 0 sale no positiva: revisa los datos.");
    const gamma = -b1 / b0;
    const my = P.reduce((s, p) => s + p.Q, 0) / P.length;
    const st = P.reduce((s, p) => s + (p.Q - my) ** 2, 0), se = P.reduce((s, p) => s + (p.Q - b0 - b1 * p.D) ** 2, 0);
    // bootstrap reproducible (generador congruencial con semilla)
    let x = semilla || 12345; const rnd = () => ((x = (1103515245 * x + 12345) % 2147483648) / 2147483648);
    const gs = [];
    for (let i = 0; i < (nboot || 1000); i++) {
      const m = P.map(() => P[Math.floor(rnd() * P.length)]);
      const vD = m.reduce((s, p) => s + p.D, 0) / m.length;
      if (m.every((p) => Math.abs(p.D - vD) < 1e-12)) continue;
      const r = ols(m); if (r.b0 > 0) gs.push(-r.b1 / r.b0);
    }
    gs.sort((a, b) => a - b);
    const q = (r) => gs[Math.min(gs.length - 1, Math.max(0, Math.round(r * (gs.length - 1))))];
    return { Qstar: b0, gamma, r2: st > 0 ? 1 - se / st : NaN, n: P.length, ic: [q(0.025), q(0.975)], ancho: q(0.975) - q(0.025) };
  }
  function rafagas(pts, umbral) {
    const P = pts.slice().sort((a, b) => a.t - b.t), out = [];
    for (let i = 1; i < P.length; i++) { const dD = P[i].D - P[i - 1].D, dt = P[i].t - P[i - 1].t; if (dt <= 1.0001 && dD >= (umbral || 0.1)) out.push({ dia: P[i].t, salto: dD }); }
    return out;
  }
  return { ajustarC, ajustarDinf, ajustarGamma, rafagas, dorada };
})();
export default RRAG_EST;
