/* Vista M4 · Control: objetivo de control J(θ), caso base frente a intervención y robustez.
 * Datos: p3_dashboard/data/control_J.json (escrito por scripts/control_J.mjs vía `npm run evidencia`). */
import CJ from "../../../data/control_J.json";
import LC from "../../../data/lazo_cerrado.json";

const $ = (s) => document.querySelector(s);
const f = (x, d = 2) => (x === null || x === undefined || !isFinite(x) ? "—" : x.toFixed(d).replace(".", ","));
const GAMMAS = ["0.2", "0.4", "0.8"];
const COLOR = { "0.2": "var(--c-cat-2, #8FB8AE)", "0.4": "var(--c-acento, #0E6B66)", "0.8": "var(--c-cat-3, #C2780F)" };

function grafica(el) {
  const W = Math.max(320, el.clientWidth || 640), H = 300, m = { l: 52, r: 18, t: 16, b: 40 };
  const ths = CJ.out["0.4"].rows.map((r) => r.th).filter((t) => t >= 0.45);
  const x0 = ths[0], x1 = ths.at(-1);
  const X = (t) => m.l + ((t - x0) / (x1 - x0)) * (W - m.l - m.r);
  const Y = (j) => H - m.b - (Math.min(j, 1.1) / 1.1) * (H - m.t - m.b);
  const linea = (g) => CJ.out[g].rows.filter((r) => r.th >= 0.45).map((r, i) => `${i ? "L" : "M"}${X(r.th).toFixed(1)} ${Y(r.J).toFixed(1)}`).join("");
  const rob = CJ.robusto.th, nom = 0.55, n04 = CJ.out["0.4"].rows;
  const jn = n04.find((r) => r.th === nom).J, jr = n04.find((r) => r.th === rob).J;
  const ticksX = ths.filter((t) => Math.round(t * 100) % 2 === 0);
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Costo total J según el nivel de alerta θ, para tres valores de γ">
    ${[0, 0.5, 1].map((j) => `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(j)}" y2="${Y(j)}" stroke="var(--c-borde,#DCE5E0)"/><text x="${m.l - 8}" y="${Y(j) + 4}" text-anchor="end" font-size="11" fill="var(--c-texto-2,#4E6660)">${f(j, 1)}</text>`).join("")}
    ${ticksX.map((t) => `<text x="${X(t)}" y="${H - m.b + 16}" text-anchor="middle" font-size="11" fill="var(--c-texto-2,#4E6660)">${f(t, 2)}</text>`).join("")}
    <text x="${W - m.r}" y="${H - 6}" text-anchor="end" font-size="11" fill="var(--c-texto-2,#4E6660)">nivel de alerta θ</text>
    <line x1="${X(rob)}" x2="${X(rob)}" y1="${m.t}" y2="${H - m.b}" stroke="var(--c-acento,#0E6B66)" stroke-dasharray="4 4"/>
    <line x1="${X(nom)}" x2="${X(nom)}" y1="${m.t}" y2="${H - m.b}" stroke="var(--c-texto-3,#84978F)" stroke-dasharray="2 4"/>
    ${GAMMAS.map((g) => `<path d="${linea(g)}" fill="none" stroke="${COLOR[g]}" stroke-width="${g === "0.4" ? 3 : 2}"><title>γ = ${g.replace(".", ",")}</title></path>`).join("")}
    <circle cx="${X(nom)}" cy="${Y(jn)}" r="6" fill="#fff" stroke="var(--c-texto,#10302A)" stroke-width="2"><title>Caso base θ = 0,55 · J = ${f(jn, 3)}</title></circle>
    <circle cx="${X(rob)}" cy="${Y(jr)}" r="7" fill="var(--c-acento,#0E6B66)"><title>Intervención θ = ${f(rob, 2)} · J = ${f(jr, 3)}</title></circle>
    <text x="${X(nom) - 8}" y="${m.t + 12}" text-anchor="end" font-size="12" fill="var(--c-texto-2,#4E6660)">base 0,55</text>
    <text x="${X(rob) + 8}" y="${m.t + 12}" font-size="12" font-weight="600" fill="var(--c-acento,#0E6B66)">robusto ${f(rob, 2)}</text>
  </svg>
  <p class="nota">${GAMMAS.map((g) => `<span style="color:${COLOR[g]};font-weight:600">━ γ = ${g.replace(".", ",")}</span>`).join(" · ")} (γ: cuánto empeora la calidad con la copia vieja; supuesto sin calibrar).</p>`;
}

export const control = {
  render() {
    const n = CJ.out["0.4"].rows, base = n.find((r) => r.th === 0.55), rob = n.find((r) => r.th === CJ.robusto.th);
    const pct = (a, b) => `${a > b ? "+" : "−"}${f(Math.abs((a - b) / b) * 100, 0)} %`;
    $("#ctl-objetivo").innerHTML = `<b>Objetivo de control.</b> Mantener la confianza del equipo con el menor costo de reindexar: minimizar
      <code>J = pérdida de confianza + ${f(CJ.LAM, 1)} · reindexaciones/día</code>, donde la pérdida es 1 − T̄/T*<sub>fresco</sub> (días 60–365).
      La perilla es el nivel de alerta θ; el peso ${f(CJ.LAM, 1)} lo fija cada líder según lo que le cuesta reindexar.`;
    grafica($("#ctl-graf"));
    $("#tbl-ctl").innerHTML = `<tr><th>Métrica (γ = 0,4)</th><th class="num">Caso base θ = 0,55</th><th class="num">Intervención θ = ${f(CJ.robusto.th, 2)}</th><th class="num">Cambio</th></tr>
      <tr><td>Confianza media T̄</td><td class="num">${f(base.Tbar, 3)}</td><td class="num">${f(rob.Tbar, 3)}</td><td class="num">${pct(rob.Tbar, base.Tbar)}</td></tr>
      <tr><td>Pérdida de confianza</td><td class="num">${f(base.perd, 3)}</td><td class="num">${f(rob.perd, 3)}</td><td class="num">${pct(rob.perd, base.perd)}</td></tr>
      <tr><td>Costo: reindexaciones por día</td><td class="num">${f(base.costo, 3)}</td><td class="num">${f(rob.costo, 3)}</td><td class="num">${pct(rob.costo, base.costo)}</td></tr>
      <tr><td><b>Costo total J</b></td><td class="num">${f(base.J, 3)}</td><td class="num"><b>${f(rob.J, 3)}</b></td><td class="num"><b>${pct(rob.J, base.J)}</b></td></tr>
      <tr><td colspan="4" class="nota">La intervención paga más reindexaciones a cambio de más confianza; el balance total mejora. Óptimo por γ: ${GAMMAS.map((g) => `θ* = ${f(CJ.out[g].best.th, 2)} con γ = ${g.replace(".", ",")}`).join(" · ")}. Regla robusta (min-máx sobre γ): θ = ${f(CJ.robusto.th, 2)}, peor J = ${f(CJ.robusto.Jmax, 3)}. Fuente: <code>data/control_J.json</code> · <code>npm run evidencia</code>.</td></tr>`;
    const nom = { "abierto_calendario_7d": "Lazo abierto · cada 7 días", "abierto_calendario_tau*": `Lazo abierto · cada τ* = ${f(LC.tau_star, 2)} días`, "cerrado_FPIC_N1": "Lazo cerrado · FPIC N = 1", "cerrado_FPIC_N2": "Lazo cerrado · FPIC N = 2", "cerrado_umbral_0.57": "Lazo cerrado · umbral 0,57 con git diff" };
    $("#tbl-lazo").innerHTML = `<tr><th>Estrategia (ráfagas ×6, misma condición inicial)</th><th class="num">J</th><th class="num">Reindexaciones</th><th class="num">Días sobre el límite</th><th>¿Se apaga la confianza?</th></tr>` +
      Object.keys(nom).map((k) => { const r = LC.comparacion[k]; return `<tr><td>${nom[k]}</td><td class="num">${f(r.J, 3)}</td><td class="num">${r.reindex}</td><td class="num">${f(r.dias_viejos, 0)}</td><td>${r.apagado ? '<span class="sem mal">sí</span>' : "no"}</td></tr>`; }).join("") +
      `<tr><td colspan="5" class="nota">Ley FPIC: τ(k) = (τ̂(k) + N·τ*)/(N + 1), con τ̂ estimado del desfase medido (ruido 10 %, retardo 1 día). Estabilidad: punto fijo del mapa de Poincaré T* = ${f(LC.estabilidad.T_punto_fijo, 3)}, pendiente λ = ${f(LC.estabilidad.pendiente_lambda, 2)} (estable). Histéresis k_h = 3: el piso sube de ${f(LC.histeresis[0].theta_T_sim, 3)} a ${f(LC.histeresis.at(-1).theta_T_sim, 3)}; el nivel 0,57 no se afecta. Fuente: <code>data/lazo_cerrado.json</code> · <code>p1_modelo/lazo_cerrado.py</code>.</td></tr>`;
  },
};
export default control;
