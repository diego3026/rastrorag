/* Capa de PRESENTACIÓN · avisos breves que confirman una acción del usuario */
export function aviso(texto) {
  const cont = document.querySelector("#avisos"); if (!cont) return;
  const d = document.createElement("div"); d.className = "aviso"; d.textContent = texto;
  cont.appendChild(d); setTimeout(() => d.remove(), 3200);
}
