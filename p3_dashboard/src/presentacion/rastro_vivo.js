/* Capa de PRESENTACIÓN · «Rastro vivo»
 * El índice dibujado como el rastro de una arriera: cada punto es un archivo indexado.
 * A medida que pasa el tiempo, la fracción D(t) de puntos (elegidos al azar, como los cambios
 * reales del código) se apaga; en cada reindexación el rastro se renueva con un destello de resina.
 * Los datos salen de la simulación real del modelo (no es una animación decorativa).
 */
import { estado, fijarParametro } from "../aplicacion/estado.js";
import { puntoOperacion } from "../aplicacion/servicios.js";

const N = 64;
let cv, ctx, ancho = 0, alto = 0, dpr = 1, raf = null, t0 = null, pausado = false, datos = null, orden = null, curva = [];
const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s) => document.querySelector(s);

function permutacion() {
  let x = 20261219; const r = () => ((x = (1103515245 * x + 12345) % 2147483648) / 2147483648);
  const o = [...Array(N).keys()].map((i) => ({ i, k: r() })).sort((a, b) => a.k - b.k);
  const rank = new Array(N); o.forEach((e, j) => (rank[e.i] = j / N)); return rank;
}
function geometria() {
  const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
  ancho = r.width; alto = r.height; cv.width = ancho * dpr; cv.height = alto * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // camino ondulado de izquierda a derecha, como un sendero de hormigas
  curva = [];
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1), x = 28 + u * (ancho - 56);
    const y = alto * 0.58 + Math.sin(u * Math.PI * 2.2 + 0.6) * alto * 0.16 + Math.sin(u * Math.PI * 7) * alto * 0.035;
    curva.push({ x, y });
  }
}
function preparar() {
  const op = puntoOperacion(estado.p);
  datos = { s: op.s, tf: op.tf, an: op.an, dur: Math.max(9000, Math.min(16000, op.tf * 40)) };
}
function valorEn(t) {
  const s = datos.s; let lo = 0, hi = s.t.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s.t[m] < t) lo = m; else hi = m; }
  return { D: s.D[lo], T: s.T[lo], Q: s.Q[lo] };
}
function dibujar(ahora) {
  if (!datos) return;
  if (t0 === null) t0 = ahora;
  const fr = ((ahora - t0) % datos.dur) / datos.dur, t = fr * datos.tf, v = valorEn(t), p = estado.p;
  // ¿hubo reindexación hace poco? (para el destello)
  const ultimo = datos.s.resets.filter((r) => r <= t).pop();
  const desde = ultimo !== undefined ? (t - ultimo) / datos.tf * datos.dur : Infinity; // ms desde el reinicio
  ctx.clearRect(0, 0, ancho, alto);
  // sendero tenue
  ctx.beginPath(); curva.forEach((c, i) => (i ? ctx.lineTo(c.x, c.y) : ctx.moveTo(c.x, c.y)));
  ctx.strokeStyle = "rgba(191,213,206,0.10)"; ctx.lineWidth = 14; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke();
  const bajo = v.Q < p.q0;
  curva.forEach((c, i) => {
    const viejo = orden[i] < v.D;
    const brillo = viejo ? 0.16 : 0.55 + 0.45 * Math.min(1, v.T / 0.35);
    ctx.beginPath(); ctx.arc(c.x, c.y, viejo ? 3.2 : 5.2, 0, Math.PI * 2);
    ctx.fillStyle = viejo ? `rgba(191,213,206,${brillo})` : bajo ? `rgba(210,75,90,${brillo})` : `rgba(64,196,184,${brillo})`;
    ctx.fill();
  });
  // destello de reindexación (resina) que recorre el sendero
  if (desde < 900) {
    const k = desde / 900, idx = Math.min(N - 1, Math.floor(k * N)), c = curva[idx];
    ctx.beginPath(); ctx.arc(c.x, c.y, 10 + 18 * k, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(224,161,58,${1 - k})`; ctx.lineWidth = 3; ctx.stroke();
    for (let j = 0; j <= idx; j++) { const q = curva[j]; ctx.beginPath(); ctx.arc(q.x, q.y, 6, 0, Math.PI * 2); ctx.fillStyle = `rgba(224,161,58,${0.5 * (1 - k)})`; ctx.fill(); }
  }
  // barra de tiempo
  ctx.fillStyle = "rgba(191,213,206,0.15)"; ctx.fillRect(16, alto - 10, ancho - 32, 3);
  ctx.fillStyle = "#E0A13A"; ctx.fillRect(16, alto - 10, (ancho - 32) * fr, 3);
  datos.s.resets.forEach((r) => { const x = 16 + (ancho - 32) * (r / datos.tf); ctx.fillStyle = "rgba(224,161,58,0.7)"; ctx.fillRect(x - 0.5, alto - 14, 1, 11); });
  $("#hud-dia").textContent = `Día ${Math.floor(t)}`;
  $("#hud-d").textContent = `${Math.round(v.D * 100)} % del índice desactualizado`;
  $("#hud-t").textContent = bajo ? "Calidad por debajo de lo que el equipo acepta" : `Confianza del equipo ${v.T.toFixed(2).replace(".", ",")}`;
  if (!pausado && !reducido) raf = requestAnimationFrame(dibujar);
}

export const rastroVivo = {
  montar() {
    cv = $("#rastro-canvas"); ctx = cv.getContext("2d"); orden = permutacion();
    new ResizeObserver(() => { geometria(); if (pausado || reducido) dibujar(performance.now()); }).observe(cv);
    const btn = $("#rv-play");
    if (reducido) { pausado = true; btn.textContent = "▶"; btn.setAttribute("aria-label", "Reproducir animación"); }
    btn.addEventListener("click", () => {
      pausado = !pausado; btn.textContent = pausado ? "▶" : "❚❚"; btn.setAttribute("aria-label", pausado ? "Reproducir animación" : "Pausar animación");
      if (!pausado) { cancelAnimationFrame(raf); raf = requestAnimationFrame(dibujar); }
    });
    $("#rv-theta").addEventListener("input", (e) => fijarParametro("theta", +e.target.value));
    document.querySelectorAll("#rastro-vivo .seg button").forEach((b) => b.addEventListener("click", () => fijarParametro("c", +b.dataset.c)));
  },
  render() {
    const p = estado.p;
    $("#rv-theta").value = p.theta; $("#rv-theta-v").textContent = p.theta.toFixed(3).replace(".", ",");
    document.querySelectorAll("#rastro-vivo .seg button").forEach((b) => b.classList.toggle("activo", Math.abs(+b.dataset.c - p.c) < 1e-9));
    preparar(); t0 = null;
    if (!ancho) geometria();
    cancelAnimationFrame(raf);
    if (pausado || reducido) dibujar(performance.now() + datos.dur * 0.37); else raf = requestAnimationFrame(dibujar);
  },
  detener() { cancelAnimationFrame(raf); },
};
