/* Brújula RastroRAG · punto de entrada
 * Arranca la app: monta controles, navegación y suscripciones, y corre las pruebas para la insignia «Verificado ×2».
 */
import "@fontsource/schibsted-grotesk/latin-400.css";
import "@fontsource/schibsted-grotesk/latin-600.css";
import "@fontsource/schibsted-grotesk/latin-800.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./estilos/tokens.css";
import "./estilos/app.css";
import UI from "./presentacion/graficas.js";
import almacen from "./datos/almacen.js";
import { estado, suscribir, aplicarEscenario, exportarEscenario } from "./aplicacion/estado.js";
import { puntoOperacion, politicas } from "./aplicacion/servicios.js";
import { montarNav, actual } from "./presentacion/router.js";
import { rastroVivo } from "./presentacion/rastro_vivo.js";
import { aviso } from "./presentacion/aviso.js";
import { panel, simulacion, atlas, versiones } from "./presentacion/vistas/modelo.js";
import { datos, calibracion, politicasVista } from "./presentacion/vistas/datos.js";
import { control } from "./presentacion/vistas/control.js";
import { inicio, literatura, metricas, roadmap, ciencia, arquitectura } from "./presentacion/vistas/paquete.js";

const VISTA_RENDER = {
  inicio: () => { inicio.render(); rastroVivo.render(); },
  simulacion: () => simulacion.render(),
  atlas: (lento) => atlas.render(lento),
  versiones: () => versiones.render(),
  control: () => control.render(),
  datos: () => datos.render(),
  calibracion: () => calibracion.render(),
  politicas: () => politicasVista.render(),
  literatura: () => literatura.render(),
  metricas: (lento) => { literatura.cruzan ?? literatura.render(); metricas.render(lento); },
  roadmap: () => roadmap.render(),
  ciencia: () => ciencia.render(),
  arquitectura: () => arquitectura.render(),
};

let tmr = null;
function redibujar() {
  panel.render();
  const id = actual();
  if (id !== "inicio") rastroVivo.detener();
  try { VISTA_RENDER[id](false); } catch (e) { console.error(e); }
  clearTimeout(tmr);
  tmr = setTimeout(() => { if (id === "atlas" || id === "metricas") try { VISTA_RENDER[id](true); } catch (e) { console.error(e); } }, 300);
}

panel.montar();
inicio.montar();
rastroVivo.montar();
versiones.montar(redibujar);
datos.montar();
calibracion.montar(redibujar);
politicasVista.montar(redibujar);
suscribir(redibujar);
montarNav(redibujar);
aplicarEscenario("nominal");
// redibujar las gráficas al cambiar el ancho de la ventana (se dibujan al ancho real)
let anchoPrev = innerWidth, tmrRes = null;
addEventListener("resize", () => { if (Math.abs(innerWidth - anchoPrev) < 40) return; anchoPrev = innerWidth; clearTimeout(tmrRes); tmrRes = setTimeout(redibujar, 200); });

// Insignia «Verificado ×2»: depende de que pasen todas las pruebas
setTimeout(() => {
  const t = metricas.pruebas(), ok = t.modelo.concat(t.datos).every((r) => r.ok);
  const b = document.querySelector("#badge-ver");
  b.textContent = ok ? "Verificado ×2 ✓" : "Verificación ×2 falla"; b.className = "sello " + (ok ? "ok" : "mal"); b.title = ok ? "Las 16 pruebas automáticas pasan" : "Alguna prueba falla: revisa Métricas y pruebas";
}, 150);

// Reporte del escenario en Markdown (para el pitch y la due diligence)
document.querySelector("#btn-reporte").addEventListener("click", async () => {
  const p = estado.p, an = puntoOperacion(p).an, { f, fg } = UI, g = estado.datos.git;
  const pol = g ? politicas(g, an.DmaxT, 1, 0) : null;
  const md = [`# Reporte RastroRAG · ${new Date().toLocaleDateString("es-CO")}`, "", `Caso: ${p.rep}, N = ${p.N}. Escenario: ${estado.escenario || "personalizado"}.`, "",
    "## Parámetros", ...["c", "theta", "gamma", "tau", "q0", "a", "b", "eps"].map((k) => `- ${k} = ${fg(p[k], 4)}${estado.fuentes[k] ? " (calibrado)" : ""}`), `- Q* = ${f(p.Qstar, 4)}${estado.fuentes.Qstar ? " (calibrado)" : ""}`, "",
    "## Resultados analíticos", `- Días entre reindexaciones P = ${f(an.P, 2)}`, `- Días máximos que tolera la adopción = ${f(an.Pmax, 2)}`, `- θ_T = ${f(an.thetaT, 4)} · θ_B = ${f(an.thetaB, 4)} · θ_P = ${f(an.thetaP, 4)}`,
    `- Q̄ = ${f(an.Qbar, 4)} · μ (Floquet) = ${f(an.mu, 4)} · ${an.adopta ? "el equipo adopta" : "la confianza colapsa"}`, "",
    ...(pol ? ["## Políticas sobre commits reales", `- ${g.nombre} desde ${pol.prep.t0}, ${pol.prep.N} archivos, Dmax = ${f(an.DmaxT, 3)}`, `- Umbral: ${pol.umbral.reindexaciones} reindexaciones, ${pol.umbral.diasEncima} días sobre Dmax`, `- Calendario cada ${f(pol.I, 0)} días: ${pol.calendario.reindexaciones} reindexaciones, ${pol.calendario.diasEncima} días sobre Dmax`, ""] : []),
    "## Escenario reproducible (JSON)", "```json", exportarEscenario(), "```"].join("\n");
  const r = await almacen.exportar("reporte_rastrorag.md", md, "text/markdown");
  aviso(r === "copiado" ? "Reporte copiado al portapapeles" : "Reporte descargado");
});
