/* Capa de PRESENTACIÓN · navegación por hash con riel lateral agrupado */
const I = {
  inicio: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  simulacion: '<path d="M3 17c3-8 5-8 8 0s5 8 8 0"/><path d="M3 7h4M17 7h4"/>',
  atlas: '<path d="M4 20V4M4 20h16"/><path d="M7 16c3 0 4-8 7-8s3 4 6 4"/>',
  versiones: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="12" r="2.5"/><path d="M6 8.5v7M8.3 7.2 15.7 11M8.3 16.8l7.4-3.8"/>',
  datos: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v3h16v-3"/>',
  calibracion: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  politicas: '<path d="M4 18l5-6 4 3 7-9"/><path d="M4 6h5"/>',
  literatura: '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>',
  metricas: '<path d="M5 12l4 4 10-10"/>',
  control: '<circle cx="12" cy="12" r="8"/><path d="M12 12l5-3"/><path d="M12 4v2M4 12h2M18 12h2"/>',
  roadmap: '<path d="M4 19c4 0 4-14 8-14s4 14 8 14"/><circle cx="12" cy="5" r="1.5"/>',
  ciencia: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16"/>',
  arquitectura: '<rect x="4" y="4" width="16" height="5" rx="1"/><rect x="4" y="11" width="16" height="4" rx="1"/><rect x="4" y="17" width="7" height="3" rx="1"/><rect x="13" y="17" width="7" height="3" rx="1"/>',
};
export const VISTAS = [
  { id: "inicio", label: "Inicio", titulo: "Brújula RastroRAG", desc: "Decide cuándo reindexar el asistente RAG de tu equipo, con un modelo verificado y tus propios datos.", panel: false },
  { id: "simulacion", grupo: "Modelo", label: "Simulación", titulo: "Simulación", desc: "Qué pasa con la calidad y la confianza del equipo día a día con los parámetros actuales.", panel: true },
  { id: "atlas", grupo: "Modelo", label: "Atlas", titulo: "Atlas de bifurcaciones", desc: "Dónde cambia el comportamiento del sistema y dónde está tu punto de operación.", panel: true },
  { id: "versiones", grupo: "Modelo", label: "Versiones", titulo: "Versiones del modelo", desc: "Compara v0, v1 y el modelo de la literatura con los mismos parámetros.", panel: true },
  { id: "control", grupo: "Modelo", label: "Control", titulo: "Control: dónde poner la perilla", desc: "El nivel de alerta que mejor equilibra la confianza del equipo y el costo de reindexar.", panel: false },
  { id: "datos", grupo: "Tus datos", label: "Cargar datos", titulo: "Cargar datos", desc: "Trae el historial de git de tu repositorio o tus mediciones de calidad.", panel: false },
  { id: "calibracion", grupo: "Tus datos", label: "Calibración", titulo: "Calibración", desc: "Ajusta los parámetros del modelo a tus datos y mira cómo cambia la decisión.", panel: false },
  { id: "politicas", grupo: "Tus datos", label: "Políticas", titulo: "Umbral o calendario", desc: "Compara las dos formas de reindexar sobre los commits reales de un repositorio.", panel: false },
  { id: "literatura", grupo: "Evidencia", label: "Literatura y datos", titulo: "Contraste con la literatura", desc: "Cho y Garcia-Molina (2003) frente a RastroRAG, y la medición en 5 repositorios públicos.", panel: false },
  { id: "metricas", grupo: "Evidencia", label: "Métricas y pruebas", titulo: "Métricas y pruebas", desc: "Error, tiempo de cómputo, robustez, utilidad en 15 ventanas, sensibilidad ±20 % y las pruebas automáticas.", panel: false },
  { id: "roadmap", grupo: "Paquete", label: "Roadmap", titulo: "Roadmap", desc: "Madurez tecnológica con evidencia y lo que entra en cada versión del modelo.", panel: false },
  { id: "ciencia", grupo: "Paquete", label: "Ciencia abierta", titulo: "Ciencia abierta", desc: "Cómo citar, licencia, repositorio, DOI y uso declarado de IA.", panel: false },
  { id: "arquitectura", grupo: "Paquete", label: "Arquitectura", titulo: "Arquitectura", desc: "Cómo está construida la app y cómo extenderla.", panel: false },
];
const icono = (id) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[id]}</svg>`;
export const actual = () => { const h = location.hash.slice(1); return VISTAS.some((v) => v.id === h) ? h : "inicio"; };
export function montarNav(alCambiar) {
  const nav = document.querySelector("#nav");
  let g = null, html = "";
  VISTAS.forEach((v) => { if (v.grupo && v.grupo !== g) { g = v.grupo; html += `<div class="grupo">${g}</div>`; } html += `<a href="#${v.id}" data-v="${v.id}">${icono(v.id)}<span>${v.label}</span></a>`; });
  nav.innerHTML = html;
  const mostrar = () => {
    const id = actual(), v = VISTAS.find((x) => x.id === id);
    document.querySelectorAll("section[data-vista]").forEach((s) => (s.hidden = s.dataset.vista !== id));
    document.querySelector("#layout").classList.toggle("sin-panel", !v.panel);
    document.querySelector("#titulo-vista").textContent = v.titulo;
    document.querySelector("#desc-vista").textContent = v.desc;
    document.title = id === "inicio" ? "Brújula RastroRAG" : `${v.titulo} · Brújula RastroRAG`;
    nav.querySelectorAll("a").forEach((a) => { const on = a.dataset.v === id; a.classList.toggle("activa", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    alCambiar(id);
  };
  window.addEventListener("hashchange", () => { mostrar(); window.scrollTo(0, 0); });
  mostrar();
}
