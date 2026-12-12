/* Capa de DATOS · persistencia local y exportación
 * localStorage guarda solo comodidades de este navegador (datos cargados y escenarios);
 * si no está disponible, la app sigue funcionando en memoria.
 */
export const RRAG_ALMACEN = (() => {
  "use strict";
  const PREF = "rastrorag.v1.";
  function leer(k, def) { try { const v = localStorage.getItem(PREF + k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function guardar(k, v) { try { localStorage.setItem(PREF + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function borrar(k) { try { localStorage.removeItem(PREF + k); } catch (e) { /* sin almacenamiento */ } }
  // Exportar: intenta descargar; si el entorno lo bloquea, copia al portapapeles
  async function exportar(nombre, texto, tipo) {
    try {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([texto], { type: tipo || "text/plain" }));
      a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
    } catch (e) { /* descarga bloqueada */ }
    try { await navigator.clipboard.writeText(texto); return "copiado"; } catch (e) { return "descargado"; }
  }
  function leerArchivo(file) {
    return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(new Error("No pude leer el archivo.")); r.readAsText(file); });
  }
  return { leer, guardar, borrar, exportar, leerArchivo };
})();
export default RRAG_ALMACEN;
