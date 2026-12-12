/* Capa de PRESENTACIÓN · vistas de datos: carga, calibración y políticas sobre commits reales */
import UI from "../graficas.js";
import almacen from "../../datos/almacen.js";
import { aviso } from "../aviso.js";
import { estado, cambiar, fijarParametro, exportarEscenario, importarEscenario } from "../../aplicacion/estado.js";
import { RASTRO, EJEMPLOS, MEDICION, leer, seriesDesfase, calibrar, politicas, puntoOperacion } from "../../aplicacion/servicios.js";

const { C, f, fg, esc, chart } = UI;
const $ = (s) => document.querySelector(s);
const msg = (id, ok, texto) => { $(id).innerHTML = `<div class="msg ${ok ? "ok" : "err"}">${esc(texto)}</div>`; };

// ---------- Datos ----------
export const datos = {
  montar() {
    // arrastrar y soltar sobre las zonas de carga
    document.querySelectorAll(".carga").forEach((z) => {
      const inp = z.querySelector("input[type=file]");
      z.addEventListener("dragover", (e) => { e.preventDefault(); z.classList.add("sobre"); });
      z.addEventListener("dragleave", () => z.classList.remove("sobre"));
      z.addEventListener("drop", (e) => { e.preventDefault(); z.classList.remove("sobre"); if (e.dataTransfer.files[0]) manejar(z.dataset.tipo, e.dataTransfer.files[0]); });
      inp.addEventListener("change", () => inp.files[0] && manejar(z.dataset.tipo, inp.files[0]));
    });
    $("#ej-medicion").addEventListener("click", () => cargarDesfase(JSON.stringify(MEDICION), "medicion_c.json"));
    $("#ej-calidad").addEventListener("click", () => cargarCalidad(EJEMPLOS.calidad, "calidad_SINTETICA.csv"));
    $("#ej-flask").addEventListener("click", () => usarGit(EJEMPLOS.flask));
    $("#ej-requests").addEventListener("click", () => usarGit(EJEMPLOS.requests));
    $("#btn-procesar-git").addEventListener("click", procesarGit);
    $("#btn-copiar-cmd").addEventListener("click", async () => { try { await navigator.clipboard.writeText($("#cmd-git").textContent); msg("#msg-git", true, "Comandos copiados."); } catch (e) { msg("#msg-git", false, "No pude copiar: selecciónalos a mano."); } });
    $("#btn-exp-esc").addEventListener("click", async () => { const r = await almacen.exportar("escenario_rastrorag.json", exportarEscenario(), "application/json"); msg("#msg-esc", true, r === "copiado" ? "Escenario descargado y copiado al portapapeles." : "Escenario descargado."); });
    $("#f-escenario").addEventListener("change", async (e) => {
      try { importarEscenario(leer.escenario(await almacen.leerArchivo(e.target.files[0]))); msg("#msg-esc", true, "Escenario cargado: los parámetros ya cambiaron en todas las secciones."); }
      catch (err) { msg("#msg-esc", false, err.message); }
    });
    $("#btn-borrar-datos").addEventListener("click", () => { cambiar((s) => { s.datos = { desfase: [], calidad: null, git: null }; }); msg("#msg-esc", true, "Datos cargados borrados de este navegador."); });
  },
  render() {
    const ds = estado.datos.desfase;
    $("#tbl-desfase").innerHTML = ds.length ? `<tr><th>serie</th><th class="num">puntos</th><th class="num">D final</th><th></th></tr>` +
      ds.map((s, i) => `<tr><td>${esc(s.nombre)}</td><td class="num">${s.puntos.length}</td><td class="num">${f(s.puntos[s.puntos.length - 1].D, 3)}</td><td><button class="btn fantasma" data-quitar="${i}">Quitar</button></td></tr>`).join("") : "";
    document.querySelectorAll("[data-quitar]").forEach((b) => b.addEventListener("click", () => cambiar((s) => s.datos.desfase.splice(+b.dataset.quitar, 1))));
    const q = estado.datos.calidad;
    $("#res-calidad").textContent = q ? `Cargados ${q.puntos.length} pares (D, Q) de «${q.nombre}». Ve a Calibración para estimar γ.` : "";
    const g = estado.datos.git;
    if (g && !$("#msg-git").innerHTML) msg("#msg-git", true, `Historial en memoria: ${g.nombre} desde ${g.t0}. Ve a Políticas o Calibración.`);
  },
};
let gitTmp = { gitlog: null, lstree: null, nombre: "mi repositorio" };
async function manejar(tipo, archivo) {
  try {
    const txt = await almacen.leerArchivo(archivo);
    if (tipo === "desfase") cargarDesfase(txt, archivo.name);
    else if (tipo === "calidad") cargarCalidad(txt, archivo.name);
    else if (tipo === "gitlog") { gitTmp.gitlog = txt; gitTmp.nombre = archivo.name.replace(/\.[^.]+$/, ""); const c = leer.git(txt, null, null, 1); if (!$("#in-t0").value) $("#in-t0").value = c.t0; msg("#msg-git", true, `Historial leído: ${c.commits} commits. Ahora carga archivos.txt y pulsa «Procesar historial».`); }
    else if (tipo === "lstree") { gitTmp.lstree = txt; msg("#msg-git", true, `Lista de archivos leída: ${txt.split("\n").filter(Boolean).length} archivos.`); }
  } catch (e) { msg(tipo === "desfase" ? "#msg-desfase" : tipo === "calidad" ? "#msg-calidad" : "#msg-git", false, e.message); }
}
function cargarDesfase(txt, nombre) {
  try { const series = leer.desfase(txt); cambiar((s) => { s.datos.desfase = s.datos.desfase.concat(series); }); msg("#msg-desfase", true, `«${nombre}»: ${series.length} serie(s) cargada(s).`); aviso("Desfase cargado: ya puedes calibrar c"); }
  catch (e) { msg("#msg-desfase", false, e.message); }
}
function cargarCalidad(txt, nombre) {
  try { const puntos = leer.calidad(txt); cambiar((s) => { s.datos.calidad = { nombre, puntos }; }); msg("#msg-calidad", true, `«${nombre}»: ${puntos.length} pares (D, Q).`); aviso("Calidad cargada: ya puedes calibrar γ"); }
  catch (e) { msg("#msg-calidad", false, e.message); }
}
function usarGit(ej) { gitTmp = { gitlog: ej.gitlog, lstree: ej.lstree, nombre: ej.nombre }; $("#in-t0").value = ej.t0; $("#in-N").value = ""; procesarGit(); }
function procesarGit() {
  try {
    if (!gitTmp.gitlog) throw new Error("Primero carga historial.txt (o usa un ejemplo).");
    const r = leer.git(gitTmp.gitlog, gitTmp.lstree, $("#in-t0").value, $("#in-N").value);
    cambiar((s) => { s.datos.git = { nombre: gitTmp.nombre, gitlog: gitTmp.gitlog, lstree: gitTmp.lstree, t0: r.t0, N: $("#in-N").value || null }; });
    aviso(`Historial de ${gitTmp.nombre} listo`); msg("#msg-git", true, `${gitTmp.nombre}: ${r.commits} commits, ${r.N} archivos en el índice, ${r.dias} días desde ${r.t0}. Listo para Políticas y Calibración.`);
  } catch (e) { msg("#msg-git", false, e.message); }
}

// ---------- Calibración ----------
export const calibracion = {
  montar(alCambiar) { $("#sel-serie").addEventListener("change", alCambiar); },
  render() {
    const series = seriesDesfase(estado.datos), sel = $("#sel-serie"), prev = sel.value;
    sel.innerHTML = series.length ? series.map((s, i) => `<option value="${i}">${esc(s.nombre)}</option>`).join("") : `<option>— carga datos de desfase o un historial git —</option>`;
    if (prev && +prev < series.length) sel.value = prev;
    const s = series[+sel.value || 0];
    let cC = null;
    if (s) {
      try {
        const r = calibrar.c(s.puntos); cC = r.poisson.c;
        const T = Math.max(...s.puntos.map((p) => p.t)), xs = []; for (let t = 0; t <= T; t += T / 200) xs.push(t);
        chart($("#ch-cal-c"), { titulo: "Desfase medido y ajustes", xlim: [0, T], ylim: [0, 1], xlabel: "días desde t0", ylabel: "D",
          series: [{ x: s.puntos.map((p) => p.t), y: s.puntos.map((p) => p.D), color: C.ambar, escalon: true }, { x: xs, y: xs.map(r.poisson.f), color: C.tinta, ancho: 2 }, { x: xs, y: xs.map(r.dinf.f), color: C.violeta, dash: "6 3" }],
          vlineas: r.rafagas.map((q) => ({ x: q.dia, color: C.rosa, label: "ráfaga" })),
          leyenda: [{ color: C.ambar, label: "medido" }, { color: C.tinta, label: "Poisson 1 − e^{−cΔ}" }, { color: C.violeta, label: "D∞ (1 − e^{−kΔ})" }] });
        $("#res-c").innerHTML = `<div class="kpis"><div class="kpi"><div class="v">${fg(r.poisson.c, 3)}</div><div class="l">c ajustado (1/día) · RMSE ${f(r.poisson.rmse, 3)}</div></div>
          <div class="kpi"><div class="v">${f(r.dinf.Dinf, 2)}</div><div class="l">fracción que llega a cambiar D∞ · RMSE ${f(r.dinf.rmse, 3)}</div></div>
          <div class="kpi"><div class="v">${r.rafagas.length}</div><div class="l">ráfagas (saltos ≥ 0,10 en un día)</div></div></div>
          <div class="fila"><button class="btn primario" id="usar-c">Usar c = ${fg(r.poisson.c, 3)} en el modelo</button></div>
          <div class="nota">${r.rafagas.length ? `Hay ráfagas: el modelo de Poisson las promedia. Por eso conviene reindexar por umbral medido y no por calendario (ver Políticas).` : `Sin ráfagas grandes en esta serie.`}</div>`;
        $("#usar-c").addEventListener("click", () => { fijarParametro("c", r.poisson.c, "calibrado"); aviso(`c = ${fg(r.poisson.c, 3)} aplicado al modelo`); });
      } catch (e) { $("#res-c").innerHTML = `<div class="msg err">${esc(e.message)}</div>`; }
    } else { $("#ch-cal-c").innerHTML = ""; $("#res-c").innerHTML = `<div class="veredicto info">Carga una serie en <a href="#datos">Datos</a>.</div>`; }

    const q = estado.datos.calidad; let g = null;
    if (q) {
      try {
        g = calibrar.gamma(q.puntos);
        chart($("#ch-cal-g"), { titulo: `Calidad frente a desfase · ${q.nombre}`, xlim: [0, Math.max(0.1, ...q.puntos.map((p) => p.D)) * 1.05], ylim: [Math.min(...q.puntos.map((p) => p.Q)) - 0.02, Math.max(...q.puntos.map((p) => p.Q)) + 0.02], xlabel: "desfase D", ylabel: "Q",
          series: [{ x: [0, 1], y: [g.Qstar, g.Qstar * (1 - g.gamma)], color: C.tinta, ancho: 2 }], puntos: q.puntos.map((p) => ({ x: p.D, y: p.Q, color: C.azul, r: 3, op: 0.8 })),
          leyenda: [{ color: C.azul, label: "medido" }, { color: C.tinta, label: "Q = Q*(1 − γD)" }] });
        const cumple = g.ancho < 0.15;
        $("#res-g").innerHTML = `<div class="kpis"><div class="kpi"><div class="v">${f(g.gamma, 3)}</div><div class="l">γ · IC 95 % [${f(g.ic[0], 3)}; ${f(g.ic[1], 3)}]</div></div>
          <div class="kpi"><div class="v">${f(g.Qstar, 3)}</div><div class="l">Q* (calidad con índice fresco)</div></div><div class="kpi"><div class="v">${f(g.r2, 2)}</div><div class="l">R² · ${g.n} pares</div></div></div>
          <div class="veredicto ${cumple ? "si" : "info"}">Criterio del Hito 1 (ancho del IC &lt; 0,15): ${cumple ? "cumplido" : "aún no"} (ancho = ${f(g.ancho, 3)}).${/SINTETICA/i.test(q.nombre) ? " Ojo: son datos sintéticos de ejemplo, no cuentan como evidencia." : ""}</div>
          <div class="fila"><button class="btn primario" id="usar-g">Usar γ y Q* en el modelo</button></div>`;
        $("#usar-g").addEventListener("click", () => { fijarParametro("gamma", g.gamma, "calibrado"); fijarParametro("Qstar", g.Qstar, "calibrado"); aviso(`γ = ${f(g.gamma, 3)} y Q* = ${f(g.Qstar, 3)} aplicados al modelo`); });
      } catch (e) { $("#res-g").innerHTML = `<div class="msg err">${esc(e.message)}</div>`; }
    } else { $("#ch-cal-g").innerHTML = ""; $("#res-g").innerHTML = `<div class="veredicto info">Carga un CSV de calidad (D, Q) en <a href="#datos">Datos</a>. Así se mide γ, el parámetro que hoy es supuesto.</div>`; }

    // Efecto sobre la decisión
    const p = estado.p, base = RASTRO.analitica(RASTRO.defaults(estado.ctx));
    const conCal = RASTRO.analitica({ ...p, ...(cC ? { c: cC } : {}), ...(g ? { gamma: g.gamma, Qstar: g.Qstar } : {}) });
    $("#tbl-efecto").innerHTML = `<tr><th>Resultado</th><th class="num">Nominal (supuestos)</th><th class="num">Con lo calibrado</th></tr>` +
      [["c (1/día)", fg(0.05), fg(cC ?? p.c)], ["γ", f(0.4, 3), f(g ? g.gamma : p.gamma, 3)], ["θ_T (umbral crítico)", f(base.thetaT, 3), f(conCal.thetaT, 3)],
        ["Dmax crítico", f(base.DmaxT, 3), f(conCal.DmaxT, 3)], ["Días máximos entre reindexaciones", f(base.Pmax, 1), f(conCal.Pmax, 1)]]
        .map((r) => `<tr><td>${r[0]}</td><td class="num">${r[1]}</td><td class="num">${r[2]}</td></tr>`).join("");
  },
};

// ---------- Políticas ----------
const pol = { Dmax: null, tau: 1, I: 0 };
export const politicasVista = {
  montar(alCambiar) {
    $("#s-dmax").addEventListener("input", (e) => { pol.Dmax = +e.target.value; alCambiar(); });
    $("#s-tau2").addEventListener("input", (e) => { pol.tau = +e.target.value; alCambiar(); });
    $("#s-ical").addEventListener("input", (e) => { pol.I = +e.target.value; alCambiar(); });
  },
  render() {
    const g = estado.datos.git;
    $("#pol-vacio").hidden = !!g; $("#pol-cont").hidden = !g;
    if (!g) return;
    const an = puntoOperacion(estado.p).an;
    const Dm = pol.Dmax ?? Math.min(0.9, Math.max(0.02, an.Dmax > 0 && an.Dmax < 1 ? an.Dmax : isFinite(an.DmaxT) ? an.DmaxT : 0.45));
    $("#s-dmax").value = Dm; $("#v-dmax").textContent = f(Dm, 3); $("#f-dmax").textContent = `Por defecto: el Dmax de tu umbral θ actual (${f(an.Dmax, 3)}). El crítico, que deja Q̄ = q0, es ${f(an.DmaxT, 3)}.`;
    $("#s-tau2").value = pol.tau; $("#v-tau2").textContent = pol.tau + " d";
    $("#s-ical").value = pol.I; $("#v-ical").textContent = pol.I ? pol.I + " d" : "auto";
    const r = politicas(g, Dm, pol.tau, pol.I);
    if (!r) { $("#pol-veredicto").className = "veredicto no"; $("#pol-veredicto").textContent = "No pude procesar el historial cargado."; return; }
    const u = r.umbral, k = r.calendario, mejor = u.diasEncima < k.diasEncima;
    $("#pol-veredicto").className = "veredicto " + (mejor ? "si" : "info");
    $("#pol-veredicto").innerHTML = `${esc(g.nombre)} (${r.prep.N} archivos, desde ${r.prep.t0}): con ${u.reindexaciones} reindexación(es), la regla por umbral deja el índice <b>${u.diasEncima} día(s)</b> por encima de Dmax; el calendario cada ${f(r.I, 0)} días, con ${k.reindexaciones}, lo deja <b>${k.diasEncima} día(s)</b>.`;
    const kp = [[u.reindexaciones, "reindexaciones · umbral"], [k.reindexaciones, "reindexaciones · calendario"], [u.diasEncima, "días sobre Dmax · umbral"], [k.diasEncima, "días sobre Dmax · calendario"], [f(u.maxD, 3), "D máximo · umbral"], [f(k.maxD, 3), "D máximo · calendario"]];
    $("#pol-kpis").innerHTML = kp.map(([a, b]) => `<div class="kpi"><div class="v">${a}</div><div class="l">${b}</div></div>`).join("");
    const xs = u.serie.map((s) => s.t);
    chart($("#ch-pol"), { titulo: "Desfase del índice día a día con cada política (commits reales)", h: 280, xlim: [0, r.horizonte], ylim: [0, Math.max(Dm * 1.3, u.maxD, k.maxD) * 1.08], xlabel: `días desde ${r.prep.t0}`, ylabel: "D",
      series: [{ x: xs, y: k.pre, color: C.violeta, escalon: true, ancho: 1.6 }, { x: xs, y: u.pre, color: C.azul, escalon: true, ancho: 2 }],
      hlineas: [{ y: Dm, color: C.ambar, label: "Dmax" }],
      vlineas: u.reind.map((x) => ({ x: x.t, color: C.azul, op: 0.5 })).concat(k.reind.map((x) => ({ x: x.t, color: C.violeta, op: 0.35 }))),
      leyenda: [{ color: C.azul, label: "umbral (RastroRAG)" }, { color: C.violeta, label: "calendario (Cho y Garcia-Molina)" }, { color: C.ambar, label: "Dmax" }] });
    const reindexar = r.hoy.D >= Dm;
    $("#pol-alerta").innerHTML = `<b>Sombra digital · al final del historial:</b> desde la última reindexación ha cambiado el ${f(r.hoy.D * 100, 1)} % del índice. ${reindexar ? "<b>Recomendación: reindexar ahora.</b>" : "No hace falta reindexar todavía."} Con tu repositorio, repite los comandos de git en Datos y esta alerta se calcula con tus commits.`;
  },
};
