/* Capa de PRESENTACIÓN · vistas del Paquete: inicio, M6 literatura, M7 métricas, M8 roadmap, M9 ciencia abierta, arquitectura */
import UI from "../graficas.js";
import { estado } from "../../aplicacion/estado.js";
import { RASTRO, MEDICION, puntoOperacion, resumenMedicion, robustez, medirTiempo, correrPruebas } from "../../aplicacion/servicios.js";

const { C, f, fg, esc, chart } = UI;
const $ = (s) => document.querySelector(s);

export const MODULOS = [["M0", "ok", "Registro con 3 versiones"], ["M1", "ok", "Identidad e insignias"], ["M2", "ok", "Controles y escenarios"], ["M3", "ok", "Simulación con método visible"],
  ["M4", "ok", "A2, A3 y A4 en vivo; A1–A7 con script"], ["M5", "ok", "Comparador de versiones"], ["M6", "ok", "Literatura + datos medidos"], ["M7", "ok", "Métricas + 13 pruebas"],
  ["M8", "ok", "TRL y Roadmap v0→v3"], ["M9", "ambar", "Repositorio y DOI por publicar"], ["D", "ok", "Carga de datos, calibración y políticas"]];

export const inicio = {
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
    const filas = [
      ["Error", "Periodo P: simulación con eventos frente a fórmula analítica (punto actual)", isFinite(errP) ? errP.toExponential(2) : "— (menos de 3 reindexaciones)"],
      ["Error", "Desfase medio D̄: simulación frente a analítica (punto actual)", isFinite(errD) ? errD.toExponential(2) : "—"],
      ["Error", "Umbral θ_T: bisección sobre simulación completa frente a analítica", t3.detalle.split("· error ")[1]],
      ["Error", "Modelo de Poisson frente a datos medidos (RMSE mediano, 15 ventanas)", f(m.rmse, 3)],
      ["Tiempo de cómputo", "Mediana de 20 corridas de la simulación del punto actual", tiempo === null ? "midiendo…" : f(tiempo, 1) + " ms"],
      ["Robustez", `Barrido γ ∈ [0,2; 0,6] × q0 ∈ [0,53; 0,57] × c medido (${rb.tot} casos): el veredicto no cambia`, f((rb.igual / rb.tot) * 100, 0) + " %"],
      ["Utilidad", "¿Cambia la decisión entre v1 y Cho y Garcia-Molina (2003) con el mismo periodo medio?", "No en promedio: misma frescura media"],
      ["Utilidad", "¿Cambia con datos reales? Ventanas donde el calendario llega tarde y el umbral no", `${literatura.cruzan ?? 7} de 15 → reindexar por umbral (git diff)`],
    ];
    $("#tbl-metricas").innerHTML = `<tr><th>Métrica</th><th>Definición</th><th class="num">Valor</th></tr>` + filas.map((r) => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td class="num">${r[2]}</td></tr>`).join("");
    const todas = t.modelo.concat(t.datos);
    $("#tbl-tests").innerHTML = `<tr><th>ID</th><th>Prueba</th><th>Resultado</th><th>Detalle</th></tr>` + todas.map((r) => `<tr><td class="mono">${r.id}</td><td>${r.nombre}</td><td class="${r.ok ? "ok-t" : "no-t"}">${r.ok ? "pasa" : "falla"}</td><td class="mono" style="font-size:12px">${esc(r.detalle)}</td></tr>`).join("") +
      `<tr><td colspan="4" class="nota">Las mismas pruebas corren fuera del navegador con <code>npm test</code> (Vitest). La insignia «Verificado ×2» solo se enciende si todas pasan.</td></tr>`;
  },
};

export const roadmap = {
  render() {
    const niv = [["1", "Principios"], ["2", "Concepto"], ["3", "Prueba de concepto"], ["4", "Laboratorio"], ["5", "Entorno relevante"], ["6", "Sombra digital"]], est = ["hecho", "hecho", "hecho", "hecho", "parcial", "parcial"];
    $("#trl").innerHTML = niv.map(([n, l], i) => `<div class="${est[i]}"><b>TRL ${n}</b>${l}</div>`).join("");
    const gamCal = estado.fuentes.gamma === "calibrado";
    $("#tbl-trl").innerHTML = `<tr><th>Nivel</th><th>Evidencia o hito</th><th>Fecha</th><th>Criterio de cumplimiento</th></tr>
      <tr><td>TRL 3 ✓</td><td>Atlas v1 verificado ×2 (analítico y numérico), láminas A1–A7: <a href="#atlas">Atlas</a>, pruebas T2–T6 en <a href="#metricas">Métricas</a></td><td>12-dic-2026</td><td>Errores &lt; 1e-3 y sin histéresis</td></tr>
      <tr><td>TRL 4 ✓</td><td>Versión externa de la literatura (Cho y Garcia-Molina, 2003) y panel de métricas: <a href="#literatura">Literatura</a>, <a href="#metricas">Métricas</a></td><td>17-dic-2026</td><td>Modelo publicado en el registro y 4 métricas</td></tr>
      <tr><td>TRL 5 · parcial</td><td>c medido en 5 repositorios reales (15 ventanas). γ ${gamCal ? "<b>calibrado con datos cargados</b>" : "pendiente"}: la app ya acepta el CSV de calidad (<a href="#calibracion">Calibración</a>)</td><td>en curso</td><td>c ✓ · γ con IC 95 % de ancho &lt; 0,15</td></tr>
      <tr><td>TRL 6 · prototipo</td><td>Sombra digital: la app lee el historial git de un repositorio, calcula D(t) y emite la alerta «reindexar» (<a href="#politicas">Políticas</a>)</td><td>prototipo 12-dic-2026</td><td>Falta conectarlo en vivo a un repositorio de un equipo real</td></tr>
      <tr><td><b>Hito 1 → TRL 5</b></td><td>Calibrar γ con un índice congelado y 50 preguntas con respuesta conocida en 2 repositorios</td><td>15-mar-2027</td><td>IC 95 % de γ con ancho &lt; 0,15 y θ_T recalculado</td></tr>
      <tr><td><b>Hito 2 → TRL 6</b></td><td>Sombra digital en vivo con el repositorio de un equipo real</td><td>30-jun-2027</td><td>La alerta se dispara en al menos una ráfaga real y ningún día con D &gt; Dmax queda sin alerta</td></tr>`;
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
      <h3>Cómo citar</h3><pre class="eq">Oñate Acuña, D. D. (2026). RastroRAG: Reindexación Adaptativa Simulando Tasas de Rezago y Obsolescencia para RAG (versión 1.2.0) [Software]. Maestría en Ingeniería, Universidad del Magdalena.</pre>
      <div class="nota">Metadatos en <code>CITATION.cff</code> y <code>.zenodo.json</code>.</div>
      <h3>Licencia</h3><div class="nota">Código: MIT. Textos y figuras: CC BY 4.0.</div>
      <h3>Repositorio y DOI</h3><div class="nota">Repositorio público en GitHub: <b>por publicar</b>. DOI: se obtiene archivando la versión 1.1.0 en Zenodo con la integración GitHub → Zenodo. <b>Pendiente.</b></div>
      <h3>Reproducibilidad</h3><div class="nota"><code>npm install</code> · <code>npm test</code> (13 pruebas) · <code>npm run build</code> genera <code>p3_dashboard/dist/index.html</code>. Datos y scripts de la medición: <code>data/</code>.</div>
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
