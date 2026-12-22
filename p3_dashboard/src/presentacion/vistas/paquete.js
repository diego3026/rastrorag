/* Capa de PRESENTACIÓN · vistas del Paquete: inicio, M6 literatura, M7 métricas, M8 roadmap, M9 ciencia abierta, arquitectura */
import UI from "../graficas.js";
import { estado } from "../../aplicacion/estado.js";
import { RASTRO, MEDICION, puntoOperacion, resumenMedicion, robustez, medirTiempo, correrPruebas } from "../../aplicacion/servicios.js";
import IDENTIDAD from "../../../data/identidad.json";
import METRICAS from "../../../data/metricas.json";
import TRL from "../../../data/trl.json";
import U15 from "../../../data/utilidad_15.json";
import SENS from "../../../data/sensibilidad_20.json";
export { IDENTIDAD };

const { C, f, fg, esc, chart } = UI;
const $ = (s) => document.querySelector(s);

export const MODULOS = [["M0", "ok", "Registro con 3 versiones"], ["M1", "ok", "Identidad e insignias"], ["M2", "ok", "Controles y escenarios"], ["M3", "ok", "Simulación con método visible"],
  ["M4", "ok", "A2, A3 y A4 en vivo; A1–A7 con script"], ["M5", "ok", "Comparador de versiones"], ["M6", "ok", "Literatura + datos medidos"], ["M7", "ok", "metricas.json + 16 pruebas"],
  ["M8", "ok", "TRL y Roadmap v0→v3"], ["M9", "ok", "Repositorio público; DOI en trámite"], ["D", "ok", "Carga de datos, calibración y políticas"]];

export const inicio = {
  montar() {
    const I = IDENTIDAD;
    document.querySelector(".decl").textContent = I.pregunta_faro;
    document.querySelector(".lead").textContent = I.proposito;
    const t = document.querySelectorAll(".tres > div p");
    t[0].textContent = I.usuario + "."; t[1].textContent = I.decision + ".";
    document.querySelector(".marca b").textContent = I.paquete;
    document.querySelector(".marca small").textContent = I.dashboard;
    document.getElementById("cab-usuario").textContent = I.usuario_corto || I.usuario;
    document.getElementById("cab-decision").textContent = I.decision_corta || I.decision;
    document.getElementById("cab-trl").textContent = `TRL ${TRL.actual}`;
  },
  render() {
    const an = puntoOperacion(estado.p).an, m = resumenMedicion();
    const k = [[f(an.thetaT, 3), "umbral crítico θ_T: por debajo la confianza colapsa"], [f(an.Pmax, 1) + " d", "días máximos entre reindexaciones (escenario actual)"],
      [fg(m.cmed, 2), "c medida en 5 repos (1/día), 25 veces menor que lo supuesto"], ["7/15", "ventanas reales donde el calendario llegó tarde"]];
    $("#inicio-kpis").innerHTML = k.map(([a, b]) => `<div class="kpi grande"><div class="v">${a}</div><div class="l">${b}</div></div>`).join("");
    $("#estado-modulos").innerHTML = MODULOS.map(([mm, e, t]) => `<span class="${e}">${mm} ${e === "ok" ? "●" : "◐"} ${t}</span>`).join("");
  },
};

export const literatura = {
  render() {
    const lit = RASTRO.REGISTRY["lit-ChoGarciaMolina-2003"], an = puntoOperacion(estado.p).an, m = resumenMedicion();
    $("#lit-ficha").innerHTML = `<div class="nota">Versión externa del registro: <b>lit-ChoGarciaMolina-2003</b>. ${lit.fuente}</div>
      <div class="grid2"><div><pre class="eq">${esc(lit.ecuaciones)}</pre></div><div class="nota" style="margin-top:6px"><b>Qué comparte con RastroRAG:</b> la frescura media con refresco cada P días es la misma, 1 − D̄ = (1 − e^{−cP})/(cP): la parte de desfase de v1 reproduce un modelo publicado. <b>Qué agrega RastroRAG:</b> la capa humana (confianza T y abandono) y la regla por umbral; Cho y Garcia-Molina refrescan por calendario y miden solo frescura.</div></div>`;
    const dias = MEDICION[0].curva.map((_, i) => i), col = { requests: C.azul, flask: C.verde, fastapi: C.rosa, "commons-lang": C.violeta, django: C.ambar };
    const pois = (c) => dias.map((t) => 1 - Math.exp(-c * t));
    const series = MEDICION.map((d) => ({ x: dias, y: d.curva, color: col[d.repo] || C.tenue, ancho: 1.2, op: 0.75 }))
      .concat([{ x: dias, y: pois(m.c25), color: C.tinta, dash: "2 3", ancho: 1.2 }, { x: dias, y: pois(m.c75), color: C.tinta, dash: "2 3", ancho: 1.2 }, { x: dias, y: pois(m.cmed), color: C.tinta, ancho: 2.4 }]);
    chart($("#ch-datos"), { titulo: "Desfase medido D(Δ) frente al modelo de Poisson", xlim: [0, 180], ylim: [0, 1], xlabel: "días desde que se congeló el índice", ylabel: "D", series,
      hlineas: an.Dmax < 1 ? [{ y: an.Dmax, color: C.ambar, label: "Dmax actual = " + f(an.Dmax, 3) }] : [],
      leyenda: Object.entries(col).map(([k, c]) => ({ color: c, label: k })).concat([{ color: C.tinta, label: "1 − e^{−cΔ}, c mediana (P25–P75 punteadas)" }]) });
    const Dm = an.Dmax, Pcal = Dm < 1 && Dm > 0 ? -Math.log(1 - Dm) / m.cmed : Infinity;
    let cruzan = 0; const prim = [];
    MEDICION.forEach((d) => { const k = d.curva.findIndex((v) => v >= Dm); if (k >= 0 && k < Math.min(Pcal, 181)) { cruzan++; prim.push(k); } });
    $("#datos-resumen").innerHTML = `<div class="kpis"><div class="kpi"><div class="v">${fg(m.cmed, 2)}</div><div class="l">c mediana (1/día) · P25 ${fg(m.c25, 2)} · P75 ${fg(m.c75, 2)}</div></div>
      <div class="kpi"><div class="v">${f((m.cmed / 0.05) * 100, 0)} %</div><div class="l">del valor supuesto en v0 (0,05)</div></div><div class="kpi"><div class="v">${f(m.rmse, 3)}</div><div class="l">RMSE mediano del ajuste de Poisson</div></div>
      <div class="kpi"><div class="v">${cruzan}/15</div><div class="l">ventanas que cruzan Dmax antes del refresco por calendario</div></div></div>
      <div class="nota">Con c mediana, el calendario equivalente reindexaría cada <b>${f(Pcal, 0)} días</b>. En ${cruzan} de 15 ventanas el desfase real pasó de Dmax antes (primer cruce en el día ${prim.length ? Math.min(...prim) : "—"}) por <b>ráfagas</b> de cambios que el modelo de Poisson no captura. <b>Límite:</b> librerías maduras de código abierto; la unidad es el archivo.</div>`;
    literatura.cruzan = cruzan;
    $("#tbl-datos").innerHTML = `<tr><th>Repositorio</th><th>Lenguaje</th><th>t0</th><th>commit</th><th class="num">archivos</th><th class="num">D a 30 d</th><th class="num">D a 180 d</th><th class="num">c (1/día)</th><th class="num">RMSE</th></tr>` +
      MEDICION.map((d) => `<tr><td>${d.repo}</td><td>${d.lenguaje}</td><td>${d.t0}</td><td class="mono">${d.commit}</td><td class="num">${d.archivos.toLocaleString("es-CO")}</td><td class="num">${f(d.curva[30], 3)}</td><td class="num">${f(d.curva[180], 3)}</td><td class="num">${fg(d.c, 2)}</td><td class="num">${f(d.rmse, 3)}</td></tr>`).join("");
  },
};

let pruebas = null, tiempo = null;
export const metricas = {
  pruebas: () => pruebas || (pruebas = correrPruebas()),
  render(medir) {
    const p = estado.p, op = puntoOperacion(p), an = op.an, t = metricas.pruebas(), rb = robustez(p), m = resumenMedicion();
    if (medir) tiempo = medirTiempo(p);
    const t3 = t.modelo.find((r) => r.id === "T3");
    const errP = isFinite(op.Pnum) ? Math.abs(op.Pnum - an.P) / an.P : NaN, errD = isFinite(op.Dnum) ? Math.abs(op.Dnum - an.Dbar) / an.Dbar : NaN;
    const U = METRICAS.umbrales;
    const sem = (ok) => (ok === null ? '<span class="sem amb">por calcular</span>' : ok ? '<span class="sem ok">cumple</span>' : '<span class="sem mal">no cumple</span>');
    const filaV = (id, m) => [
      [id, "Error", `${m.error.def}`, m.error.valor === null ? "—" : m.error.valor.toExponential(1).replace(".", ","), `&lt; ${String(U.error).replace(".", ",")}`, sem(m.error.valor === null ? null : m.error.valor < U.error)],
      [id, "Tiempo", `Simulación de 200 días, ${m.tiempo.n} corridas`, `t50 ${f(m.tiempo.t50_ms, 2)} ms · t95 ${f(m.tiempo.t95_ms, 2)} ms`, `t95 &lt; ${U.t95_ms} ms`, sem(m.tiempo.t95_ms < U.t95_ms)],
      [id, "Robustez", m.robustez.casos, m.robustez.R === null ? "—" : `R = ${f(m.robustez.R, 3)} (N = ${m.robustez.N})`, `R ≥ ${f(U.robustez, 1)}`, sem(m.robustez.R === null ? null : m.robustez.R >= U.robustez)],
      [id, "Utilidad", m.utilidad.unidad, m.utilidad.arrepentimiento === null ? "—" : `${m.utilidad.arrepentimiento}${m.utilidad.ventanas_tarde ? " · " + m.utilidad.ventanas_tarde + " ventanas" : ""}`, "cambia la decisión", /línea base/.test(m.utilidad.unidad) ? '<span class="sem amb">línea base</span>' : sem(m.utilidad.cambia_decision === null ? null : m.utilidad.cambia_decision)],
    ];
    const filas = Object.entries(METRICAS.versiones).flatMap(([id, m]) => filaV(id, m));
    $("#tbl-metricas").innerHTML = `<tr><th>Versión</th><th>Métrica</th><th>Definición</th><th class="num">Valor</th><th>Umbral</th><th>Estado</th></tr>` +
      filas.map((r) => `<tr><td class="mono">${r[0]}</td><td><b>${r[1]}</b></td><td>${r[2]}</td><td class="num">${r[3]}</td><td>${r[4]}</td><td>${r[5]}</td></tr>`).join("") +
      `<tr><td colspan="6" class="nota">Fuente: <code>p3_dashboard/data/metricas.json</code>, escrito por <code>npm run metricas</code> el ${METRICAS.fecha} en ${esc(METRICAS.equipo)}. Robustez de v1 en rojo: con ±20 % en q0 o θ el punto de operación (θ = 0,55) cruza la frontera θ_T = 0,501; la conclusión «reindexar por umbral y no por calendario» sí se mantiene. Punto actual de la app: robustez analítica ${f((rb.igual / rb.tot) * 100, 0)} % en el barrido γ × q0 × c medido; cómputo ${tiempo === null ? "midiendo…" : f(tiempo, 1) + " ms"}.</td></tr>`;
    const tt = U15.total;
    $("#tbl-util15").innerHTML = `<tr><th>Repositorio</th><th>t0</th><th class="num">Reindexaciones</th><th class="num">Días sobre el límite · calendario</th><th class="num">· umbral</th></tr>` +
      U15.ventanas.map((r) => `<tr><td>${r.repo}</td><td>${r.t0}</td><td class="num">${r.reindex}</td><td class="num">${r.calendario}</td><td class="num"><b>${r.umbral}</b></td></tr>`).join("") +
      `<tr><td colspan="2"><b>Total</b></td><td></td><td class="num"><b>${tt.calendario}</b></td><td class="num"><b>${tt.umbral}</b></td></tr>` +
      `<tr><td colspan="5" class="nota">Mismo número de reindexaciones en ambas reglas, 180 días de commits reales por ventana, límite Dmax = ${f(U15.Dmax, 3)}. El umbral gana en ${tt.mejor}, empata en ${tt.igual} y pierde en ${tt.peor} de 15 ventanas. Empatan en 0 las ventanas donde el índice nunca llega al límite (django, por ejemplo): ahí el calendario basta. Con la regla de umbral, cada día sobre el límite es el día en que se dispara la alerta. Fuente: <code>data/utilidad_15.json</code> · <code>npm run evidencia</code>.</td></tr>`;
    const nm = { c: "c · velocidad de cambio del código", gamma: "γ · cuánto empeora la calidad", q0: "q0 · calidad que exige el equipo", a: "a · ganancia de confianza", b: "b · saturación de confianza", theta: "θ · nivel de alerta", Qstar: "Q* · techo de calidad" };
    $("#tbl-sens").innerHTML = `<tr><th>Parámetro</th><th>Cambio</th><th>¿El equipo adopta con θ = 0,55?</th><th class="num">Días máx. sin reindexar</th><th class="num">Desfase máx. Dmax</th></tr>` +
      `<tr><td><b>Nominal</b></td><td>—</td><td>${SENS.nominal.adopta ? "sí" : "no"}</td><td class="num">${f(SENS.nominal.Pmax, 1)}</td><td class="num">${f(SENS.nominal.Dmax, 3)}</td></tr>` +
      SENS.filas.map((r) => `<tr><td>${nm[r.parametro] || r.parametro}</td><td>${r.cambio}</td><td>${r.cambiaConclusion ? '<span class="sem mal">cambia: ' + (r.adopta ? "sí" : "no") + "</span>" : r.adopta ? "sí" : "no"}</td><td class="num">${r.Pmax === null ? "—" : f(r.Pmax, 1)}</td><td class="num">${r.Dmax < 0 ? "— (techo bajo la alerta)" : f(r.Dmax, 3)}</td></tr>`).join("") +
      `<tr><td colspan="5" class="nota">Uno a la vez, ±20 %. La conclusión cambia solo con q0 +20 % o Q* −20 % (el equipo exige más de lo que el asistente puede dar) y con θ −20 % (alerta por debajo del umbral de abandono). γ no la cambia, pero mueve los días máximos entre 9,5 y 15,7 y el límite entre 1 de cada 5 y 1 de cada 3 archivos. a y b no la mueven. Fuente: <code>data/sensibilidad_20.json</code>.</td></tr>`;
    const todas = t.modelo.concat(t.datos);
    $("#tbl-tests").innerHTML = `<tr><th>ID</th><th>Prueba</th><th>Resultado</th><th>Detalle</th></tr>` + todas.map((r) => `<tr><td class="mono">${r.id}</td><td>${r.nombre}</td><td class="${r.ok ? "ok-t" : "no-t"}">${r.ok ? "pasa" : "falla"}</td><td class="mono" style="font-size:12px">${esc(r.detalle)}</td></tr>`).join("") +
      `<tr><td colspan="4" class="nota">Las mismas pruebas corren fuera del navegador con <code>npm test</code> (Vitest). La insignia «Verificado ×2» solo se enciende si todas pasan.</td></tr>`;
  },
};

export const roadmap = {
  render() {
    const niv = [["1", "Principios"], ["2", "Concepto"], ["3", "Prueba de concepto"], ["4", "Laboratorio"], ["5", "Entorno relevante"], ["6", "Sombra digital"]];
    $("#trl").innerHTML = niv.map(([n, l], i) => `<div class="${+n <= TRL.actual ? "hecho" : TRL.parcial && TRL.parcial[n] ? "parcial" : ""}"><b>TRL ${n}</b>${l}</div>`).join("");
    $("#tbl-trl").innerHTML = `<tr><th>Nivel</th><th>Evidencia o hito</th><th>Fecha</th><th>Criterio</th></tr>` +
      Object.entries(TRL.evidencia).map(([n, e]) => `<tr><td>TRL ${n} ✓</td><td>${esc(e)}</td><td></td><td></td></tr>`).join("") +
      Object.entries(TRL.parcial || {}).map(([n, e]) => `<tr><td>TRL ${n} · parcial</td><td>${esc(e)}${estado.fuentes.gamma === "calibrado" ? " · γ calibrado con datos cargados en la app" : ""}</td><td>en curso</td><td></td></tr>`).join("") +
      TRL.hitos.map((h, i) => `<tr><td><b>Hito ${i + 1} → TRL ${h.trl}</b></td><td>${esc(h.entregable)}<br><span class="nota">Riesgo: ${esc(h.riesgo)} · Recurso: ${esc(h.recurso)}</span></td><td>${esc(h.fecha)}</td><td>${esc(h.criterio)}</td></tr>`).join("") +
      `<tr><td colspan="4" class="nota">Fuente: <code>p3_dashboard/data/trl.json</code></td></tr>`;
    $("#tbl-roadmap").innerHTML = `<tr><th>Versión</th><th>Fecha</th><th>Qué entra</th><th>Por qué</th><th>Estado</th></tr>
      <tr><td><b>v0 · 0.1.0</b></td><td>10-dic-2026</td><td>Techo estático Q*(k, N) por representación</td><td>Saber cuánta calidad es posible con índice fresco</td><td>✓</td></tr>
      <tr><td><b>v1 · 1.0.0</b></td><td>17-dic-2026</td><td>Híbrido D–T con reindexación por umbral; Atlas ×2; c medido; versión externa de la literatura; app con carga de datos</td><td>Responder la Pregunta Faro</td><td>✓</td></tr>
      <tr><td><b>v2 · 2.0.0</b></td><td>mar-2027</td><td>Ráfagas (saltos en D), fracción estable D∞ &lt; 1, costo de reindexación, confianza asimétrica</td><td>Lo piden los datos: 7/15 ventanas con ráfagas y D∞ ≈ 0,2–0,3; sin costo la decisión es trivial</td><td>planeado</td></tr>
      <tr><td><b>v3 · 3.0.0</b></td><td>jun-2027</td><td>γ calibrado y sombra digital conectada a un repositorio real</td><td>Pasar a TRL 5–6</td><td>planeado</td></tr>`;
  },
};

export const ciencia = {
  render() {
    $("#m9-cont").innerHTML = `<div class="grid2"><div>
      <h3>Cómo citar</h3><pre class="eq">Oñate Acuña, D. D. (2026). RastroRAG: Reindexación Adaptativa Simulando Tasas de Rezago y Obsolescencia para RAG (versión 1.3.0) [Software]. Maestría en Ingeniería, Universidad del Magdalena.</pre>
      <div class="nota">Metadatos en <code>CITATION.cff</code> y <code>.zenodo.json</code>.</div>
      <h3>Licencia</h3><div class="nota">Código: MIT. Textos y figuras: CC BY 4.0.</div>
      <h3>Repositorio y DOI</h3><div class="nota">Repositorio público: <a href="https://github.com/diego3026/rastrorag" target="_blank" rel="noopener">github.com/diego3026/rastrorag</a> · tablero en línea: <a href="https://diego3026.github.io/rastrorag/" target="_blank" rel="noopener">diego3026.github.io/rastrorag</a>. DOI: se obtiene archivando la release v1.0.0 del Paquete en Zenodo (integración GitHub → Zenodo), antes del 22 de diciembre.</div>
      <h3>Reproducibilidad</h3><div class="nota"><code>npm install</code> · <code>npm test</code> (16 pruebas) · <code>npm run build</code> genera <code>p3_dashboard/dist/index.html</code>. Datos y scripts de la medición: <code>data/</code>.</div>
      </div><div>
      <h3>Declaración de uso de IA</h3><div class="nota">Se usó un asistente de IA generativa (Claude, de Anthropic) para escribir y revisar código (núcleo, aplicación, pruebas y scripts de medición) y para redactar borradores de textos. Las ecuaciones, los supuestos, la elección de parámetros y la interpretación de resultados fueron revisados y decididos por el autor. Los resultados numéricos se verifican con pruebas automáticas independientes.</div>
      <h3>Créditos</h3><div class="nota">Autor: Diego David Oñate Acuña (E11). Curso Modelado y Simulación 2026-II, profesor John Alexander Taborda Giraldo.</div>
      <div class="badge azul" style="display:inline-block;margin-top:8px">un paquete M&amp;S 2026-II · PROTOPIA</div></div></div>`;
  },
};

export const arquitectura = {
  render() {
    const capas = [
      ["p", "Presentación", "Vistas, navegación y gráficas SVG. Solo lee el estado y llama casos de uso.", ["src/presentacion/router.js", "src/presentacion/graficas.js", "src/presentacion/vistas/modelo.js · datos.js · paquete.js", "index.html · src/estilos/"]],
      ["a", "Aplicación", "Estado único con suscriptores y casos de uso (simular, calibrar, comparar políticas, probar, exportar).", ["src/aplicacion/estado.js", "src/aplicacion/servicios.js"]],
      ["d", "Dominio", "Modelo y matemáticas puras: sin DOM, sin red. Se prueba igual en Node (Vitest) y en el navegador.", ["p1_modelo/rastro_core.js (registro de versiones, RK4 + eventos, analítica)", "src/dominio/estadistica.js (ajuste de c, D∞, γ con bootstrap)", "src/dominio/politicas.js (umbral frente a calendario sobre commits)"]],
      ["i", "Datos e infraestructura", "Lectura de archivos del usuario, ejemplos incrustados y almacenamiento local. Nada sale del navegador.", ["src/datos/parsers.js (CSV, JSON, git log, git ls-tree)", "src/datos/almacen.js (localStorage, exportar)", "src/datos/ejemplos.js (historiales reales de flask y requests)"]],
    ];
    const caja = ([c, n, d, fs]) => `<div class="capa ${c}"><h3>${n}</h3><div class="nota" style="margin:0 0 4px">${d}</div>${fs.map((x) => `<code>${x}</code>`).join("<br>")}</div>`;
    $("#capas").innerHTML = caja(capas[0]) + '<div class="flecha">▼ usa</div>' + caja(capas[1]) + '<div class="flecha">▼ usa ▼ (el dominio no depende de nada: ni de la interfaz ni de los datos)</div>' + `<div class="capas-base">${caja(capas[2])}${caja(capas[3])}</div>`;
    $("#flujo").innerHTML = `Archivo del usuario → <code>parsers</code> valida → <code>estado.cambiar()</code> guarda → <code>servicios</code> calibra o simula con el <code>dominio</code> → las vistas suscritas se redibujan. Herramientas: Vite 6 (desarrollo y compilación a un solo HTML con <code>vite-plugin-singlefile</code>), Vitest 3 (pruebas). Sin dependencias en tiempo de ejecución.`;
    $("#extender").innerHTML = `<b>Nueva versión del modelo:</b> un bloque <code>register({ id: "v2", rhs, evento, … })</code> en <code>p1_modelo/rastro_core.js</code>; aparece sola en Versiones y en las pruebas de registro.<br><b>Nuevo formato de datos:</b> una función en <code>parsers.js</code> y un caso de uso en <code>servicios.js</code>.<br><b>Nueva sección:</b> un objeto con <code>render()</code> en <code>vistas/</code> y una línea en <code>router.js</code>.<br><b>Backend:</b> no hace falta hoy. Si se quisiera compartir calibraciones entre equipos, la capa de datos admite un adaptador remoto (p. ej. Supabase) sin tocar dominio ni vistas.`;
  },
};
