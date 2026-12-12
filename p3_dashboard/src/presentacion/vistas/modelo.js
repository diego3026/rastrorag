/* Capa de PRESENTACIÓN · vistas del modelo: M2 panel, M3 simulación, M4 atlas, M5 versiones, M0 registro */
import UI from "../graficas.js";
import { estado, ESCENARIOS, aplicarEscenario, fijarParametro, fijarCaso } from "../../aplicacion/estado.js";
import { RASTRO, puntoOperacion, bifurcacion, compararVersiones } from "../../aplicacion/servicios.js";
import { aviso } from "../aviso.js";

const { C, f, fg, esc, chart } = UI;
const $ = (s) => document.querySelector(s);
const ORDEN = ["c", "theta", "gamma", "tau", "q0", "a", "b", "eps", "I"];
const AYUDA = {
  c: "Qué tan rápido cambia el código: fracción de archivos que queda vieja por día. Medida en 5 repositorios: 0,002.",
  theta: "Tu decisión: cuando la calidad cae hasta θ, se reindexa. Más alto = reindexar más seguido.",
  gamma: "Cuánto empeoran las respuestas por cada punto de desfase. Hoy es un supuesto: mídelo en Calibración.",
  tau: "Lo mínimo que debe pasar entre dos reindexaciones (presupuesto de cómputo o de tiempo).",
  q0: "La calidad mínima que el equipo acepta. Por debajo, la confianza empieza a caer.",
  a: "Qué tan rápido gana confianza el equipo cuando la calidad supera lo que espera.",
  b: "Freno de la confianza: impide que crezca sin límite.",
  eps: "Gente nueva que prueba el asistente aunque nadie se lo recomiende.",
  I: "Solo para el modelo de la literatura: cada cuántos días se refresca por calendario.",
};
const P = RASTRO.PARAMS;
const pos = (k, v) => (P[k].log ? (Math.log(v) - Math.log(P[k].min)) / (Math.log(P[k].max) - Math.log(P[k].min)) : (v - P[k].min) / (P[k].max - P[k].min));
const val = (k, s) => (P[k].log ? Math.exp(Math.log(P[k].min) + s * (Math.log(P[k].max) - Math.log(P[k].min))) : P[k].min + s * (P[k].max - P[k].min));
export const fmtP = (k, v) => (k === "eps" ? v.toExponential(1).replace(".", ",") : fg(v, 3));

// ---------- M2 · Panel de control ----------
export const panel = {
  montar() {
    $("#sliders").innerHTML = ORDEN.map((k) => `<div class="ctl"><label for="s-${k}"><span class="nombre">${P[k].nombre}<span class="ayuda-i" tabindex="0" role="note" aria-label="${AYUDA[k]}">i<span class="burbuja">${AYUDA[k]}</span></span></span><span class="val" id="v-${k}"></span></label>
      <input type="range" id="s-${k}" min="0" max="1000" step="1"><div class="rango"><span>${fmtP(k, P[k].min)}</span><span>${fmtP(k, P[k].max)}${P[k].u === "—" ? "" : " " + P[k].u}</span></div><div class="fuente" id="fu-${k}"></div></div>`).join("");
    ORDEN.forEach((k) => $("#s-" + k).addEventListener("input", (e) => fijarParametro(k, val(k, e.target.value / 1000))));
    $("#escenarios").innerHTML = ESCENARIOS.map((e) => `<button data-e="${e.id}">${e.nombre}</button>`).join("");
    document.querySelectorAll("#escenarios button").forEach((b) => b.addEventListener("click", () => { aplicarEscenario(b.dataset.e); aviso(`Escenario: ${b.textContent}`); }));
    $("#btn-restaurar").addEventListener("click", () => { aplicarEscenario("nominal"); aviso("Valores del Atlas restaurados"); });
    $("#sel-rep").addEventListener("change", (e) => fijarCaso(e.target.value, estado.ctx.N));
    $("#sel-N").addEventListener("change", (e) => fijarCaso(estado.ctx.rep, +e.target.value));
  },
  render() {
    const p = estado.p;
    ORDEN.forEach((k) => {
      $("#s-" + k).value = Math.round(pos(k, p[k]) * 1000);
      $("#v-" + k).textContent = fmtP(k, p[k]) + (P[k].u === "—" ? "" : " " + P[k].u);
      $("#fu-" + k).innerHTML = estado.fuentes[k] ? `<b>Calibrado con tus datos</b>` : "";
    });
    $("#sel-rep").value = estado.ctx.rep; $("#sel-N").value = String(estado.ctx.N);
    $("#lbl-qstar").textContent = f(p.Qstar, 4);
    $("#lbl-qfuente").textContent = estado.fuentes.Qstar ? "(calibrado)" : "";
    document.querySelectorAll("#escenarios button").forEach((b) => b.classList.toggle("activo", b.dataset.e === estado.escenario));
  },
};

// ---------- M3 · Simulación ----------
export const simulacion = {
  render() {
    const p = estado.p, op = puntoOperacion(p), { an, s, tf, h, ms, Tm } = op;
    const v = $("#veredicto");
    if (!an.adopcionPosible) { v.className = "veredicto no"; v.innerHTML = `Con ${RASTRO.TECHO[p.rep].nombre} y N = ${p.N.toLocaleString("es-CO")} el techo Q* = ${f(p.Qstar, 3)} ya está por debajo de q0 = ${f(p.q0, 2)}: <u>ninguna política de reindexación salva la adopción</u>. Hay que cambiar de representación.`; }
    else if (an.adopta) { v.className = "veredicto si"; v.innerHTML = `El equipo sigue usando el asistente. Se reindexa cada ${f(an.P, 1)} días (${f(365 / an.P, 1)} veces al año)${an.limitaPresupuesto ? ", limitado por el presupuesto τ" : ""}. Margen: se puede espaciar hasta <b>${f(an.Pmax, 1)} días</b> (θ hasta ${f(an.thetaT, 3)}).`; }
    else { v.className = "veredicto no"; v.innerHTML = `La confianza colapsa: la calidad media Q̄ = ${f(an.Qbar, 3)} queda por debajo de q0 = ${f(p.q0, 2)}. ${an.limitaPresupuesto ? `El presupuesto obliga a esperar ${f(p.tau, 1)} días y con c = ${fg(p.c)} eso ya es demasiado (c* = ${fg(an.cStar)}).` : `Hay que subir el umbral θ por encima de ${f(an.thetaT, 3)} (reindexar cada ${f(an.Pmax, 1)} días o menos).`}`; }
    const kp = [[f(an.P, 1) + " d", "Días entre reindexaciones P"], [f(an.Pmax, 1) + " d", "Máximo de días que tolera la adopción"], [f(an.Dbar, 3), "Desfase medio D̄"],
      [f(an.Qbar, 3), "Calidad media Q̄ (q0 = " + f(p.q0, 2) + ")"], [f(an.mu, 3), "Multiplicador de Floquet μ (>1 adopta)"], [f(Tm, 3), "Confianza media T (simulada)"]];
    $("#kpis").innerHTML = kp.map(([a, b]) => `<div class="kpi"><div class="v">${a}</div><div class="l">${b}</div></div>`).join("");
    const ylimQ = [Math.min(0.3, p.Qstar * (1 - p.gamma)) - 0.01, Math.max(0.66, p.Qstar + 0.02)];
    chart($("#ch-q"), { titulo: "Calidad de recuperación Q(t)", xlim: [0, tf], ylim: ylimQ, xlabel: "días", ylabel: "Q", series: [{ x: s.t, y: s.Q, color: C.azul }],
      hlineas: [{ y: p.theta, color: C.ambar, label: "θ (reindexar)" }, { y: p.q0, color: C.rosa, label: "q0" }], leyenda: [{ color: C.azul, label: "Q(t) v1" }, { color: C.ambar, label: "umbral θ" }, { color: C.rosa, label: "calidad mínima q0" }] });
    chart($("#ch-t"), { titulo: "Confianza del equipo T(t)", xlim: [0, tf], ylim: [0, Math.max(0.1, ...s.T) * 1.1], xlabel: "días", ylabel: "T", series: [{ x: s.t, y: s.T, color: C.violeta }] });
    chart($("#ch-fase"), { titulo: "Plano de fase (D, T)", xlim: [0, Math.max(0.05, Math.min(1, Math.max(...s.D) * 1.1))], ylim: [0, Math.max(0.1, ...s.T) * 1.1], xlabel: "desfase D", ylabel: "T",
      series: [{ x: s.D, y: s.T, color: C.azul, ancho: 1.3 }], vlineas: [{ x: an.Dmax, color: C.ambar, label: "Dmax" }], puntos: [{ x: s.D[s.D.length - 1], y: s.T[s.T.length - 1], color: C.tinta, label: "final" }] });
    chart($("#ch-d"), { titulo: "Desfase del índice D(t)", xlim: [0, tf], ylim: [0, 1], xlabel: "días", ylabel: "D", series: [{ x: s.t, y: s.D, color: C.ambar }], hlineas: [{ y: an.Dmax, color: C.ambar, label: "Dmax = " + f(an.Dmax, 3) }] });
    $("#metodo").innerHTML = `Método: Runge-Kutta 4 de paso fijo h = <span class="num">${fg(h)}</span> días con detección de eventos (cruce de D = Dmax por interpolación lineal; error de periodo &lt; 1e-5). Horizonte ${f(tf, 0)} días · condición inicial (D, T) = (0; 0,1) · ${s.t.length.toLocaleString("es-CO")} puntos · ${s.resets.length} reindexaciones · cómputo ${f(ms, 1)} ms.`;
  },
};

// ---------- M4 · Atlas ----------
export const atlas = {
  render(conNumerico) {
    const p = estado.p, op = puntoOperacion(p), an = op.an, b = bifurcacion(p, conNumerico);
    const ymax = Math.max(0.1, ...b.curva, op.Tm, ...b.pts.map((q) => q.y)) * 1.15;
    chart($("#ch-bif"), { titulo: "A2 · Bifurcación no suave en θ: confianza media frente al umbral", xlim: [0.30, 0.62], ylim: [0, ymax], xlabel: "umbral de reindexación θ", ylabel: "T medio",
      series: [{ x: b.ths, y: b.curva, color: C.azul }],
      vlineas: [{ x: an.thetaB, color: C.tenue, label: "θ_B (frontera)" }, { x: an.thetaT, color: C.rosa, label: "θ_T (transcrítica)", fila: 1 }, { x: an.thetaP, color: C.ambar, label: "θ_P (presupuesto)", fila: 2 }],
      puntos: b.pts.map((q) => ({ x: q.x, y: q.y, color: C.azul, relleno: "#fff", r: 3.2 })).concat([{ x: p.theta, y: op.Tm, color: C.ambar, r: 6, label: "operación" }]),
      leyenda: [{ color: C.azul, label: "analítica (aproximación promediada)" }, { color: C.azul, label: "○ simulación completa", dash: 1 }, { color: C.ambar, label: "punto de operación" }] });
    // A4 · plano (c, θ)
    const celdas = [], nx = 70, ny = 48, l0 = Math.log10(0.0003), l1 = 0;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const c0 = 10 ** (l0 + (i / nx) * (l1 - l0)), c1 = 10 ** (l0 + ((i + 1) / nx) * (l1 - l0)), t0 = 0.30 + (j / ny) * 0.32, t1 = 0.30 + ((j + 1) / ny) * 0.32;
      celdas.push({ x0: c0, x1: c1, y0: t0, y1: t1, color: RASTRO.analitica({ ...p, c: Math.sqrt(c0 * c1), theta: (t0 + t1) / 2 }).adopta ? "#0E6B6622" : "#D24B5A1A" });
    }
    const cs = []; for (let k = 0; k <= 200; k++) cs.push(10 ** (l0 + (k / 200) * (l1 - l0)));
    chart($("#ch-plano"), { titulo: "A4 · Plano de dos parámetros (c, θ)", xlog: true, xlim: [0.0003, 1], ylim: [0.30, 0.62], xlabel: "tasa de cambio del código c (1/día, escala log)", ylabel: "θ",
      celdas, bandas: [{ eje: "x", a: 0.0012, b: 0.0031, color: "#E0A13A33" }],
      series: [{ x: cs, y: cs.map((c) => RASTRO.analitica({ ...p, c }).thetaP), color: C.ambar, dash: "6 4" }, { x: cs, y: cs.map(() => an.thetaB), color: C.tenue, dash: "3 3", ancho: 1.2 }],
      vlineas: [{ x: an.cStar, color: C.rosa, label: "c*" }, { x: 0.05, color: C.tenue, label: "supuesto 0,05", fila: 2 }],
      puntos: [{ x: p.c, y: p.theta, color: C.tinta, r: 5.5, label: "operación" }],
      leyenda: [{ color: "#0E6B66", label: "región de adopción" }, { color: "#D24B5A", label: "abandono" }, { color: C.ambar, label: "θ_P(c) y banda de c medido (P25–P75)" }, { color: C.tenue, label: "θ_B" }] });
    // A3 · plano (q0, θ) suave
    const cel3 = [], qx = 50, qy = 48;
    for (let i = 0; i < qx; i++) for (let j = 0; j < qy; j++) {
      const a0 = 0.50 + (i / qx) * 0.12, a1 = 0.50 + ((i + 1) / qx) * 0.12, t0 = 0.36 + (j / qy) * 0.26, t1 = 0.36 + ((j + 1) / qy) * 0.26;
      cel3.push({ x0: a0, x1: a1, y0: t0, y1: t1, color: RASTRO.analitica({ ...p, q0: (a0 + a1) / 2, theta: (t0 + t1) / 2 }).adopta ? "#0E6B6622" : "#D24B5A1A" });
    }
    const qs = []; for (let q = 0.50; q <= 0.6201; q += 0.002) qs.push(q);
    chart($("#ch-q0"), { titulo: "A3 · Codim 2 suave (q0, θ): cuanto más exige el equipo, más seguido hay que reindexar", xlim: [0.50, 0.62], ylim: [0.36, 0.62], xlabel: "q0: calidad mínima que exige el equipo", ylabel: "θ",
      celdas: cel3, series: [{ x: qs, y: qs.map((q) => RASTRO.analitica({ ...p, q0: q }).thetaT), color: C.tinta }], puntos: [{ x: p.q0, y: p.theta, color: C.ambar, r: 5.5, label: "operación" }],
      leyenda: [{ color: C.tinta, label: "θ_T(q0): Q̄ = q0" }, { color: "#0E6B66", label: "adopción" }, { color: "#D24B5A", label: "abandono" }] });
    $("#laminas").innerHTML = [["A1", "Codim-1 suave en q0 (transcrítica)", "MS26_E11_Atlas_A1_A2_codim1.m"], ["A2", "Codim-1 no suave en θ (frontera)", "MS26_E11_Atlas_A1_A2_codim1.m"], ["A3", "Codim-2 suave (q0, θ) · error ×2 = 1e-3", "MS26_E11_Atlas_A3_codim2_suave.m"],
      ["A4", "Plano (c, θ) codim-2", "MS26_E11_Atlas_A4_codim2.m"], ["A5", "Galería de regímenes", "MS26_E11_Atlas_A5_galeria.m"], ["A7", "Lámina Faro: días máximos", "MS26_E11_Atlas_A7_faro.m"]]
      .map(([i, n, fl]) => `<span title="${fl}"><b>${i}</b> v1 · ${n}</span>`).join("");
  },
};

// ---------- M5 · Versiones · M0 · Registro ----------
export const versiones = {
  montar(alCambiar) {
    const ids = Object.keys(RASTRO.REGISTRY);
    $("#sel-va").innerHTML = ids.map((i) => `<option ${i === "v1" ? "selected" : ""}>${i}</option>`).join("");
    $("#sel-vb").innerHTML = ids.map((i) => `<option ${i === "lit-ChoGarciaMolina-2003" ? "selected" : ""}>${i}</option>`).join("");
    ["#sel-va", "#sel-vb", "#chk-igualar"].forEach((s) => $(s).addEventListener("change", alCambiar));
    $("#tbl-registro").innerHTML = `<tr><th>id</th><th>semver</th><th>nombre</th><th>parámetros que usa</th><th>fuente</th></tr>` +
      Object.values(RASTRO.REGISTRY).map((mv) => `<tr><td class="mono">${mv.id}</td><td class="mono">${mv.semver}</td><td>${mv.nombre}</td><td class="mono" style="font-size:12px">${mv.usa.join(", ")}</td><td style="font-size:12px">${mv.fuente}</td></tr>`).join("");
  },
  render() {
    const p = estado.p, va = $("#sel-va").value, vb = $("#sel-vb").value;
    const { sa, sb, tf } = compararVersiones(p, va, vb, $("#chk-igualar").checked);
    chart($("#ch-cmp-q"), { titulo: "Calidad Q(t): A frente a B", xlim: [0, tf], ylim: [Math.min(0.3, p.Qstar * (1 - p.gamma)) - 0.01, Math.max(0.66, p.Qstar + 0.02)], xlabel: "días", ylabel: "Q",
      series: [{ x: sa.t, y: sa.Q, color: C.azul }, { x: sb.t, y: sb.Q, color: C.violeta, dash: "6 3" }], hlineas: [{ y: p.q0, color: C.rosa, label: "q0" }], leyenda: [{ color: C.azul, label: "A · " + va }, { color: C.violeta, label: "B · " + vb }] });
    chart($("#ch-cmp-t"), { titulo: "Confianza T(t): A frente a B", xlim: [0, tf], ylim: [0, Math.max(0.1, ...sa.T, ...sb.T) * 1.1], xlabel: "días", ylabel: "T",
      series: [{ x: sa.t, y: sa.T, color: C.azul }, { x: sb.t, y: sb.T, color: C.violeta, dash: "6 3" }], leyenda: [{ color: C.azul, label: "A · " + va }, { color: C.violeta, label: "B · " + vb }] });
    const ficha = (id) => { const mv = RASTRO.REGISTRY[id]; return `<div><h3>${id} · ${mv.nombre} <span class="badge ${mv.externa ? "gris" : "azul"}">${mv.semver}</span></h3><pre class="eq">${esc(mv.ecuaciones)}</pre><div class="nota"><b>Cambios:</b> ${mv.cambios}</div><div class="nota"><b>Supuestos:</b> ${mv.supuestos.join(" ")}</div><div class="nota"><b>Fuente:</b> ${mv.fuente}</div></div>`; };
    $("#cmp-fichas").innerHTML = ficha(va) + ficha(vb);
  },
};
