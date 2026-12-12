/* RastroRAG-Core · núcleo y registro de versiones (M0)
 * Reindexación Adaptativa Simulando Tasas de Rezago y Obsolescencia
 * Retrieval Aging Simulator for Tracking Repository Obsolescence
 * MS26_E11 · Diego David Oñate Acuña · M&S 2026-II
 *
 * Cada versión del modelo es una función pura rhs(t, x, p) más su ficha
 * (ecuaciones, supuestos, cambios, fuente). Agregar una versión = un bloque
 * register({...}) nuevo; el Dashboard y los tests la leen desde REGISTRY.
 * Funciona en el navegador (window.RASTRO) y en Node (require).
 */
export const RASTRO = (() => {
  "use strict";

  // ---------- Submodelo de techo estático Q(k, N) (Atlas v0.1, ajuste de la curva) ----------
  // Q(k,N) = (a − b·log10(N/1000))·(1 − e^{−k/kr}) − λk ; Q* = máximo en k
  const TECHO = {
    texto: { a: 0.8270, b: 0.1001, kr: 3.0925, lam: 0.0064, nombre: "Texto plano" },
    ast:   { a: 0.8121, b: 0.0630, kr: 4.2121, lam: 0.0053, nombre: "AST" },
    grafo: { a: 0.7506, b: 0.0300, kr: 4.9186, lam: 0.0035, nombre: "Grafo de código" },
  };
  function techo(rep, N) {
    const P = TECHO[rep];
    const A = P.a - P.b * Math.log10(N / 1000);
    if (A <= 0) return { Qstar: 0, kopt: 0 };
    const r = (P.lam * P.kr) / A;
    if (r >= 1) return { Qstar: 0, kopt: 0 };
    const k = -P.kr * Math.log(r);
    return { Qstar: A * (1 - Math.exp(-k / P.kr)) - P.lam * k, kopt: k };
  }

  // ---------- Parámetros: nombre -> valor, unidad, mínimo, máximo, fuente ----------
  const PARAMS = {
    c:     { v: 0.05,  u: "1/día", min: 0.0004, max: 0.6,  log: true, nombre: "Tasa de cambio del código c",
             fuente: "supuesto v0.1 (0,05); medido en 5 repos: mediana 0,002" },
    theta: { v: 0.55,  u: "—",     min: 0.30,   max: 0.62, nombre: "Umbral de reindexación θ", fuente: "decisión" },
    gamma: { v: 0.40,  u: "—",     min: 0.20,   max: 0.60, nombre: "Sensibilidad al desfase γ", fuente: "supuesto (sin calibrar)" },
    tau:   { v: 1,     u: "días",  min: 0.5,    max: 30,   nombre: "Separación mínima entre reindexaciones τ", fuente: "presupuesto" },
    q0:    { v: 0.55,  u: "—",     min: 0.50,   max: 0.62, nombre: "Calidad mínima aceptable q0", fuente: "supuesto" },
    a:     { v: 2,     u: "1/día", min: 0.5,    max: 5,    nombre: "Ganancia de confianza a", fuente: "supuesto" },
    b:     { v: 0.2,   u: "1/día", min: 0.05,   max: 1,    nombre: "Saturación de confianza b", fuente: "supuesto" },
    eps:   { v: 1e-4,  u: "1/día", min: 0,      max: 1e-3, nombre: "Adopción espontánea ε", fuente: "supuesto" },
    I:     { v: 11.8,  u: "días",  min: 0.5,    max: 400,  log: true, nombre: "Periodo de calendario I (solo lit.)", fuente: "Cho y Garcia-Molina 2003" },
  };
  const CONTEXTO = { rep: "grafo", N: 1e5 };

  function defaults(ctx) {
    const p = {};
    for (const k in PARAMS) p[k] = PARAMS[k].v;
    const c = Object.assign({}, CONTEXTO, ctx || {});
    p.rep = c.rep; p.N = c.N; p.Qstar = techo(c.rep, c.N).Qstar;
    return p;
  }

  // ---------- Registro de versiones ----------
  const REGISTRY = {};
  function register(mv) { REGISTRY[mv.id] = mv; return mv; }

  const Q = (D, p) => p.Qstar * (1 - p.gamma * D);
  const fT = (T, Qv, p) => p.eps + T * (p.a * (Qv - p.q0) - p.b * T);
  const Dmax = (p) => (1 - p.theta / p.Qstar) / p.gamma;

  register({
    id: "v0", semver: "0.1.0", nombre: "Techo estático",
    estados: ["D", "T"],
    rhs: (t, x, p) => [0, fT(x[1], p.Qstar, p)],
    ecuaciones: "Q = Q*(k,N) = (a − b·log₁₀(N/1000))(1 − e^{−k/k_r}) − λk  (máximo en k)\ndT/dt = ε + T[a(Q* − q0) − bT]   (D = 0 siempre)",
    supuestos: ["El índice nunca envejece (D = 0).", "La calidad solo depende de la representación y del tamaño N.", "La ecuación de T se añade solo para poder comparar con v1 en el mismo motor."],
    cambios: "Versión inicial (Reporte V0): ajuste estático del techo de calidad por representación.",
    fuente: "propio",
    usa: ["gamma", "q0", "a", "b", "eps"],
  });

  register({
    id: "v1", semver: "1.0.0", nombre: "RastroRAG-Core (desfase D + confianza T, híbrido)",
    estados: ["D", "T"],
    rhs: (t, x, p) => [p.c * (1 - x[0]), fT(x[1], Q(x[0], p), p)],
    // evento: reindexar cuando Q ≤ θ (D ≥ Dmax) y han pasado al menos τ días
    evento: (t, x, xn, h, p, tl) => {
      const dm = Dmax(p);
      if (!(dm < 1)) return null;
      let tc = null;
      if (x[0] >= dm) tc = Math.max(t, tl + p.tau);
      else if (xn[0] >= dm) tc = Math.max(t + (h * (dm - x[0])) / (xn[0] - x[0]), tl + p.tau);
      return tc !== null && tc <= t + h ? tc : null;
    },
    reset: (x) => [0, x[1]],
    ecuaciones: "dD/dt = c(1 − D)\nQ = Q*(1 − γD)\ndT/dt = ε + T[a(Q − q0) − bT]\nD⁺ = 0  si  Q ≤ θ  y  t − t_último ≥ τ",
    supuestos: ["El código cambia a tasa constante c (Poisson por archivo).", "La calidad cae linealmente con el desfase D (γ sin calibrar).", "La confianza crece si Q > q0 y satura (logística).", "Reindexar es instantáneo y deja D = 0."],
    cambios: "Agrega la dinámica del desfase D, la confianza T y la regla de reindexación por umbral (sistema híbrido). Q* de v0 pasa a ser el techo.",
    fuente: "propio",
    usa: ["c", "theta", "gamma", "tau", "q0", "a", "b", "eps"],
  });

  register({
    id: "lit-ChoGarciaMolina-2003", semver: "1.0.0", nombre: "Frescura con refresco uniforme (literatura)",
    externa: true,
    estados: ["D", "T"],
    rhs: (t, x, p) => [p.c * (1 - x[0]), 0],
    evento: (t, x, xn, h, p, tl) => { const tc = tl + p.I; return tc <= t + h ? Math.max(tc, t) : null; },
    reset: (x) => [0, x[1]],
    ecuaciones: "Cambios de cada elemento: proceso de Poisson de tasa λ (= c)\nRefresco uniforme cada I días\nFrescura esperada F(t) = e^{−λ(t − t_último)} ;  D = 1 − F\nFrescura media F̄ = (1 − e^{−λI}) / (λI)",
    supuestos: ["Cada elemento cambia según un proceso de Poisson independiente.", "Refresco periódico por calendario, sin mirar el estado.", "Sin capa humana: no modela confianza ni adopción (T fija)."],
    cambios: "Versión externa: misma pérdida de frescura que v1, pero refresco por calendario y sin confianza.",
    fuente: "Cho, J. y Garcia-Molina, H. (2003). Effective page refresh policies for Web crawlers. ACM Transactions on Database Systems, 28(4), 390–426. https://doi.org/10.1145/958942.958945",
    usa: ["c", "I"],
  });

  // ---------- Integrador: RK4 de paso fijo con detección de eventos ----------
  function rk4(f, t, x, h, p) {
    const k1 = f(t, x, p);
    const k2 = f(t + h / 2, x.map((v, i) => v + (h / 2) * k1[i]), p);
    const k3 = f(t + h / 2, x.map((v, i) => v + (h / 2) * k2[i]), p);
    const k4 = f(t + h, x.map((v, i) => v + h * k3[i]), p);
    return x.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }

  function simular(id, p, x0, tf, h, opts) {
    const mv = REGISTRY[id];
    const o = Object.assign({ cada: 1 }, opts || {});
    let t = 0, x = x0.slice(), tl = 0, n = 0;
    const out = { t: [0], D: [x[0]], T: [x[1]], Q: [Q(x[0], p)], resets: [] };
    const push = () => { out.t.push(t); out.D.push(x[0]); out.T.push(x[1]); out.Q.push(Q(x[0], p)); };
    while (t < tf - 1e-12) {
      const hh = Math.min(h, tf - t);
      let xn = rk4(mv.rhs, t, x, hh, p);
      const tc = mv.evento ? mv.evento(t, x, xn, hh, p, tl) : null;
      if (tc !== null) {
        if (tc > t) x = rk4(mv.rhs, t, x, tc - t, p);
        t = tc; push();
        x = mv.reset(x, p); tl = t; out.resets.push(t); push();
        continue;
      }
      x = xn; t += hh; n++;
      if (n % o.cada === 0 || t >= tf - 1e-12) push();
    }
    return out;
  }

  // ---------- Resultados analíticos (Atlas v0.1) ----------
  function bisect(f, lo, hi, it) {
    let flo = f(lo);
    for (let i = 0; i < (it || 80); i++) {
      const m = 0.5 * (lo + hi), fm = f(m);
      if ((fm > 0) === (flo > 0)) { lo = m; flo = fm; } else hi = m;
    }
    return 0.5 * (lo + hi);
  }
  const Dbar = (u) => (u < 1e-9 ? u / 2 : 1 - (1 - Math.exp(-u)) / u); // desfase medio con cP = u

  function analitica(p) {
    const r = {};
    r.Qstar = p.Qstar;
    r.thetaB = p.Qstar * (1 - p.gamma);
    r.Dmax = Dmax(p);
    r.xq = (1 - p.q0 / p.Qstar) / p.gamma; // desfase medio que deja Q̄ = q0
    r.adopcionPosible = p.Qstar > p.q0;
    if (r.xq > 0 && r.xq < 1) {
      r.uT = bisect((u) => Dbar(u) - r.xq, 1e-9, 200);
      r.DmaxT = 1 - Math.exp(-r.uT);
      r.thetaT = p.Qstar * (1 - p.gamma * r.DmaxT);
      r.cStar = r.uT / p.tau;
      r.Pmax = r.uT / p.c;
    } else { r.uT = NaN; r.thetaT = NaN; r.cStar = NaN; r.Pmax = r.xq >= 1 ? Infinity : NaN; }
    r.thetaP = p.Qstar * (1 - p.gamma * (1 - Math.exp(-p.c * p.tau)));
    if (r.Dmax < 1 && r.Dmax > 0) {
      r.L = -Math.log(1 - r.Dmax);
      r.P = Math.max(r.L / p.c, p.tau);
      r.Dbar = Dbar(p.c * r.P);
      r.limitaPresupuesto = r.L / p.c < p.tau;
    } else if (r.Dmax >= 1) { r.L = Infinity; r.P = Infinity; r.Dbar = 1; r.limitaPresupuesto = false; }
    else { r.L = 0; r.P = p.tau; r.Dbar = Dbar(p.c * p.tau); r.limitaPresupuesto = true; }
    r.Qbar = p.Qstar * (1 - p.gamma * r.Dbar);
    r.mu = isFinite(r.P) ? Math.exp(p.a * r.P * (r.Qbar - p.q0)) : NaN;
    r.adopta = r.Qbar > p.q0;
    r.Tbar = r.adopta ? (p.a * (r.Qbar - p.q0)) / p.b : 0; // promedio aproximado (ε → 0)
    return r;
  }

  // Tasa de crecimiento numérica de ln T (exponente de Floquet) con ε = 0
  function crecimiento(p, h, periodos) {
    const q = Object.assign({}, p, { eps: 0 });
    const an = analitica(q);
    const P = isFinite(an.P) ? an.P : 200;
    const tf = P * (periodos || 6);
    const s = simular("v1", q, [0, 1e-8], tf, h || 0.05);
    const T1 = s.T[s.T.length - 1];
    return Math.log(T1 / 1e-8) / tf;
  }

  // Promedio de T en la ventana final
  function Tmedia(id, p, x0, tf, h, ventana) {
    const s = simular(id, p, x0, tf, h);
    let acc = 0, w = 0;
    for (let i = 1; i < s.t.length; i++) {
      if (s.t[i] < tf - ventana) continue;
      const dt = s.t[i] - s.t[i - 1];
      acc += 0.5 * (s.T[i] + s.T[i - 1]) * dt; w += dt;
    }
    return { media: acc / w, fin: s.T[s.T.length - 1], sim: s };
  }

  return { TECHO, techo, PARAMS, CONTEXTO, defaults, REGISTRY, register, simular, analitica, crecimiento, Tmedia, bisect, Dbar, Q };
})();
export default RASTRO;
