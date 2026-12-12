/* Capa de PRESENTACIÓN · navegación por hash (#simulacion, #datos, …) */
export const VISTAS = [
  { id: "inicio", label: "Inicio", panel: false },
  { id: "simulacion", label: "Simulación", grupo: "Modelo", panel: true },
  { id: "atlas", label: "Atlas", grupo: "Modelo", panel: true },
  { id: "versiones", label: "Versiones", grupo: "Modelo", panel: true },
  { id: "datos", label: "Datos", grupo: "Tus datos", panel: false },
  { id: "calibracion", label: "Calibración", grupo: "Tus datos", panel: false },
  { id: "politicas", label: "Políticas", grupo: "Tus datos", panel: false },
  { id: "literatura", label: "Literatura", grupo: "Evidencia", panel: false },
  { id: "metricas", label: "Métricas y pruebas", grupo: "Evidencia", panel: false },
  { id: "roadmap", label: "Roadmap TRL", grupo: "Paquete", panel: false },
  { id: "ciencia", label: "Ciencia abierta", grupo: "Paquete", panel: false },
  { id: "arquitectura", label: "Arquitectura", grupo: "Paquete", panel: false },
];
export const actual = () => { const h = location.hash.slice(1); return VISTAS.some((v) => v.id === h) ? h : "inicio"; };
export function montarNav(alCambiar) {
  const nav = document.querySelector("#nav");
  nav.innerHTML = VISTAS.map((v) => `<a href="#${v.id}" data-v="${v.id}">${v.grupo ? `<span class="grupo">${v.grupo} ·</span>` : ""}${v.label}</a>`).join("");
  const mostrar = () => {
    const id = actual(), v = VISTAS.find((x) => x.id === id);
    document.querySelectorAll("section[data-vista]").forEach((s) => (s.hidden = s.dataset.vista !== id));
    document.querySelector("#layout").classList.toggle("sin-panel", !v.panel);
    nav.querySelectorAll("a").forEach((a) => a.classList.toggle("activa", a.dataset.v === id));
    alCambiar(id);
  };
  window.addEventListener("hashchange", () => { mostrar(); window.scrollTo(0, 0); });
  mostrar();
}
