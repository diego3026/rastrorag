/* Capa de APLICACIÓN · casos de uso
 * Orquesta el dominio (modelo, estadística, políticas) y los datos; devuelve resultados listos para las vistas.
 * No toca el DOM.
 */
import RASTRO from "../../../p1_modelo/rastro_core.js";
import RASTRO_TESTS from "../../../tests/rastro_tests.js";
import RASTRO_TESTS_DATOS from "../../../tests/rastro_tests_datos.js";
import E from "../dominio/estadistica.js";
import Pol from "../dominio/politicas.js";
import P from "../datos/parsers.js";
import { EJEMPLOS, MEDICION } from "../datos/ejemplos.js";

const cache = new Map();
const memo = (clave, fn) => { if (!cache.has(clave)) { if (cache.size > 60) cache.clear(); cache.set(clave, fn()); } return cache.get(clave); };
const claveP = (p) => JSON.stringify(p);

export function pasoYHorizonte(an) {
  const P0 = isFinite(an.P) ? an.P : 300;
  const tf = Math.min(4000, Math.max(200, 8 * P0));
  const h = Math.min(0.5, Math.max(0.02, Math.min(P0, tf) / 200));
  return { tf, h };
}

// Caso de uso 1 · simular el punto de operación
export function puntoOperacion(p) {
  return memo("op" + claveP(p), () => {
    const an = RASTRO.analitica(p);
    const { tf, h } = pasoYHorizonte(an);
    const t0 = performance.now();
    const s = RASTRO.simular("v1", p, [0, 0.1], tf, h);
    const ms = performance.now() - t0;
    let Dnum = NaN, Pnum = NaN;
    if (s.resets.length >= 3) {
      const a = s.resets[1], b = s.resets[s.resets.length - 1]; let acc = 0;
      for (let i = 1; i < s.t.length; i++) if (s.t[i - 1] >= a && s.t[i] <= b) acc += 0.5 * (s.D[i] + s.D[i - 1]) * (s.t[i] - s.t[i - 1]);
      Dnum = acc / (b - a); Pnum = (b - a) / (s.resets.length - 2);
    }
    let Tm = 0, w = 0; for (let i = 1; i < s.t.length; i++) if (s.t[i] > tf / 2) { const dt = s.t[i] - s.t[i - 1]; Tm += 0.5 * (s.T[i] + s.T[i - 1]) * dt; w += dt; }
    return { an, s, tf, h, ms, Dnum, Pnum, Tm: Tm / w };
  });
}

// Caso de uso 2 · diagrama de bifurcación en θ (analítico + puntos de simulación completa)
export function bifurcacion(p, conNumerico) {
  const ths = []; for (let th = 0.30; th <= 0.62001; th += 0.0025) ths.push(th);
  const curva = ths.map((th) => RASTRO.analitica({ ...p, theta: th }).Tbar);
  const pts = conNumerico ? memo("bif" + claveP({ ...p, theta: 0 }), () => {
    const out = [];
    for (let th = 0.32; th <= 0.62001; th += 0.02) {
      const q = { ...p, theta: th }; const { tf, h } = pasoYHorizonte(RASTRO.analitica(q));
      out.push({ x: th, y: RASTRO.Tmedia("v1", q, [0, 0.1], tf, h, tf / 2).media });
    }
    return out;
  }) : [];
  return { ths, curva, pts };
}

// Caso de uso 3 · comparar dos versiones del registro
export function compararVersiones(p, va, vb, igualarI) {
  const op = puntoOperacion(p);
  const q = { ...p }; if (igualarI && isFinite(op.an.P)) q.I = op.an.P;
  return { sa: RASTRO.simular(va, q, [0, 0.1], op.tf, op.h), sb: RASTRO.simular(vb, q, [0, 0.1], op.tf, op.h), tf: op.tf };
}

// Caso de uso 4 · cargar datos (validación incluida)
export const leer = {
  desfase: (txt) => P.desfaseCSV(txt),
  calidad: (txt) => P.calidadCSV(txt),
  git: (gitlog, lstree, t0, N) => {
    const commits = P.gitLog(gitlog);
    const archivos = lstree ? P.lsTree(lstree) : null;
    const prep = Pol.preparar(commits, archivos, N ? +N : null, t0 || null);
    return { commits: commits.length, N: prep.N, dias: prep.dias, t0: prep.t0, universo: prep.universo };
  },
  escenario: (txt) => P.escenario(txt),
};

// Caso de uso 5 · series de desfase disponibles (cargadas + derivada del historial git)
export function seriesDesfase(datos) {
  const out = (datos.desfase || []).map((s) => ({ ...s, origen: "CSV/JSON" }));
  const g = prepGit(datos.git);
  if (g) out.unshift({ nombre: `${datos.git.nombre} (git, desde ${g.t0})`, puntos: Pol.curva(g, 180), origen: "git" });
  return out;
}
export function prepGit(git) {
  if (!git) return null;
  return memo("git" + git.nombre + git.t0 + git.N + git.gitlog.length, () => {
    try { return Pol.preparar(P.gitLog(git.gitlog), git.lstree ? P.lsTree(git.lstree) : null, git.N ? +git.N : null, git.t0 || null); } catch (e) { return null; }
  });
}

// Caso de uso 6 · calibrar
export const calibrar = {
  c: (puntos) => ({ poisson: E.ajustarC(puntos), dinf: E.ajustarDinf(puntos), rafagas: E.rafagas(puntos, 0.1) }),
  gamma: (puntos) => E.ajustarGamma(puntos, 1000),
};

// Caso de uso 7 · comparar políticas sobre commits reales
export function politicas(git, Dmax, tau, I) {
  const g = prepGit(git); if (!g) return null;
  const r = Pol.comparar(g, Dmax, tau, I || null, 180);
  // estado "hoy" con la política por umbral: desfase desde la última reindexación al final del historial
  const ult = r.umbral.serie[r.umbral.serie.length - 1];
  return { ...r, prep: g, hoy: ult };
}

// Caso de uso 8 · pruebas automáticas
export function correrPruebas() {
  return {
    modelo: RASTRO_TESTS(RASTRO),
    datos: RASTRO_TESTS_DATOS(E, P, Pol, { flask: EJEMPLOS.flask, calidad: EJEMPLOS.calidad }),
  };
}

// Caso de uso 9 · medición de c de los 5 repos (M6)
export function resumenMedicion() {
  const cs = MEDICION.map((d) => d.c).sort((a, b) => a - b);
  const q = (r) => { const i = r * (cs.length - 1), lo = Math.floor(i), hi = Math.ceil(i); return cs[lo] + (cs[hi] - cs[lo]) * (i - lo); };
  return { cmed: q(0.5), c25: q(0.25), c75: q(0.75), rmse: MEDICION.map((d) => d.rmse).sort((a, b) => a - b)[7] };
}

export function robustez(p) {
  const base = RASTRO.analitica(p).adopta; let igual = 0, tot = 0;
  for (let g = 0.2; g <= 0.6001; g += 0.05) for (const q0 of [0.53, 0.54, 0.55, 0.56, 0.57]) for (const c of [0.0004, 0.0012, 0.002, 0.0031, 0.0156, 0.05]) {
    tot++; if (RASTRO.analitica({ ...p, gamma: g, q0, c }).adopta === base) igual++;
  }
  return { igual, tot };
}

export function medirTiempo(p) {
  const op = puntoOperacion(p); const ts = [];
  for (let i = 0; i < 20; i++) { const t0 = performance.now(); RASTRO.simular("v1", p, [0, 0.1], op.tf, op.h); ts.push(performance.now() - t0); }
  ts.sort((a, b) => a - b); return (ts[9] + ts[10]) / 2;
}

export { RASTRO, MEDICION, EJEMPLOS };
