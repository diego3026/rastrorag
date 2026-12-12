/* Capa de PRESENTACIÓN · motor de gráficas SVG sin dependencias */
export const RRAG_UI = (() => {
  "use strict";
  const C = { azul: "#0E6B66", ambar: "#C98A22", violeta: "#6A5AA6", rosa: "#D24B5A", tinta: "#10302A", tenue: "#4E6660", rejilla: "#E8EEEA", verde: "#2F8A5B" };
  const f = (v, d = 2) => (v === Infinity ? "∞" : v === null || v === undefined || !isFinite(v) ? "—" : v.toFixed(d).replace(".", ","));
  const fg = (v, s = 3) => (v === Infinity ? "∞" : v === null || v === undefined || !isFinite(v) ? "—" : (+v.toPrecision(s)).toString().replace(".", ","));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function niceTicks(a, b, n) {
    const span = b - a; if (span <= 0) return [a];
    const s0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(s0))), e = s0 / mag;
    const step = (e >= 7.5 ? 10 : e >= 3.5 ? 5 : e >= 1.5 ? 2 : 1) * mag;
    const out = []; for (let v = Math.ceil(a / step - 1e-9) * step; v <= b + 1e-9 * span; v += step) out.push(+v.toFixed(10));
    return out;
  }
  let clipId = 0;
  function chart(el, cfg) {
    if (!el) return;
    const W = Math.max(300, Math.round(el.clientWidth || 620)), H = cfg.h ? Math.round(cfg.h * Math.min(1.25, Math.max(0.85, W / 620))) : Math.round(Math.min(290, Math.max(220, W * 0.62))), m = { l: 52, r: 16, t: 12, b: 40 };
    const xl = cfg.xlog ? Math.log10 : (v) => v;
    const [x0, x1] = cfg.xlim, [y0, y1] = cfg.ylim;
    const sx = (v) => m.l + ((xl(v) - xl(x0)) / (xl(x1) - xl(x0))) * (W - m.l - m.r);
    const sy = (v) => H - m.b - ((v - y0) / (y1 - y0)) * (H - m.t - m.b);
    const id = "cl" + (clipId++);
    let s = `<svg viewBox="0 0 ${W} ${H}" font-family="Schibsted Grotesk, system-ui, sans-serif" role="img" aria-label="${esc(cfg.titulo || "")}"><defs><clipPath id="${id}"><rect x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}"/></clipPath></defs>`;
    (cfg.celdas || []).forEach((c) => { s += `<rect x="${sx(c.x0)}" y="${sy(c.y1)}" width="${Math.max(0, sx(c.x1) - sx(c.x0)) + 1}" height="${Math.max(0, sy(c.y0) - sy(c.y1)) + 1}" fill="${c.color}"/>`; });
    (cfg.bandas || []).forEach((b) => {
      if (b.eje === "x") s += `<rect x="${sx(b.a)}" y="${m.t}" width="${sx(b.b) - sx(b.a)}" height="${H - m.t - m.b}" fill="${b.color}"/>`;
      else s += `<rect x="${m.l}" y="${sy(b.b)}" width="${W - m.l - m.r}" height="${sy(b.a) - sy(b.b)}" fill="${b.color}"/>`;
    });
    const xt = cfg.xlog ? (() => { const o = []; for (let k = Math.ceil(Math.log10(x0)); k <= Math.floor(Math.log10(x1)); k++) o.push(Math.pow(10, k)); return o; })() : niceTicks(x0, x1, 6);
    const yt = niceTicks(y0, y1, 5);
    xt.forEach((v) => { s += `<line x1="${sx(v)}" x2="${sx(v)}" y1="${m.t}" y2="${H - m.b}" stroke="${C.rejilla}"/><text x="${sx(v)}" y="${H - m.b + 14}" font-size="12" text-anchor="middle" fill="${C.tenue}">${cfg.xlog ? fg(v, 1) : fg(v, 4)}</text>`; });
    yt.forEach((v) => { s += `<line x1="${m.l}" x2="${W - m.r}" y1="${sy(v)}" y2="${sy(v)}" stroke="${C.rejilla}"/><text x="${m.l - 6}" y="${sy(v) + 4}" font-size="12" text-anchor="end" fill="${C.tenue}">${fg(v, 4)}</text>`; });
    s += `<rect x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}" fill="none" stroke="#C6D3CC"/>`;
    s += `<text x="${(m.l + W - m.r) / 2}" y="${H - 4}" font-size="13" text-anchor="middle" fill="${C.tinta}">${esc(cfg.xlabel || "")}</text>`;
    s += `<text transform="translate(13 ${(m.t + H - m.b) / 2}) rotate(-90)" font-size="13" text-anchor="middle" fill="${C.tinta}">${esc(cfg.ylabel || "")}</text>`;
    s += `<g clip-path="url(#${id})">`;
    (cfg.hlineas || []).forEach((l) => { if (!isFinite(l.y)) return; s += `<line x1="${m.l}" x2="${W - m.r}" y1="${sy(l.y)}" y2="${sy(l.y)}" stroke="${l.color}" stroke-dasharray="5 4" stroke-width="1.3"/><text x="${W - m.r - 4}" y="${sy(l.y) - 4}" font-size="11" text-anchor="end" fill="${l.color}">${esc(l.label || "")}</text>`; });
    (cfg.vlineas || []).forEach((l) => { if (!isFinite(l.x) || l.x < x0 || l.x > x1) return; s += `<line x1="${sx(l.x)}" x2="${sx(l.x)}" y1="${m.t}" y2="${H - m.b}" stroke="${l.color}" stroke-dasharray="${l.solida ? "none" : "5 4"}" stroke-width="${l.ancho || 1.3}" opacity="${l.op || 1}"/>${l.label ? `<text x="${sx(l.x) + 4}" y="${m.t + 13 + (l.fila || 0) * 13}" font-size="11" fill="${l.color}">${esc(l.label)}</text>` : ""}`; });
    (cfg.series || []).forEach((se) => {
      const n = se.x.length, k = Math.max(1, Math.floor(n / 1600));
      let d = "", prevY = null;
      for (let i = 0; i < n; i += (i + k < n ? k : 1)) {
        const X = se.x[i], Y = se.y[i]; if (!isFinite(Y) || !isFinite(X) || (cfg.xlog && X <= 0)) continue;
        if (se.escalon && prevY !== null) d += "L" + sx(X).toFixed(1) + " " + sy(prevY).toFixed(1);
        d += (d ? "L" : "M") + sx(X).toFixed(1) + " " + sy(Y).toFixed(1); prevY = Y;
        if (i === n - 1) break;
      }
      s += `<path d="${d}" fill="none" stroke="${se.color}" stroke-width="${se.ancho || 1.8}" ${se.dash ? `stroke-dasharray="${se.dash}"` : ""} opacity="${se.op || 1}" stroke-linejoin="round"/>`;
    });
    (cfg.puntos || []).forEach((p) => { if (!isFinite(p.x) || !isFinite(p.y)) return; s += `<circle cx="${sx(p.x)}" cy="${sy(p.y)}" r="${p.r || 3.5}" fill="${p.relleno || p.color}" stroke="${p.color}" stroke-width="1.5" opacity="${p.op || 1}"/>${p.label ? `<text x="${sx(p.x) + 8}" y="${sy(p.y) - 7}" font-size="11.5" font-weight="700" fill="${p.color}">${esc(p.label)}</text>` : ""}`; });
    s += `</g></svg>`;
    const ley = (cfg.leyenda || []).map((l) => `<span><i style="background:${l.color}${l.dash ? ";opacity:.6" : ""}"></i>${esc(l.label)}</span>`).join("");
    el.innerHTML = `<div class="ttl">${esc(cfg.titulo || "")}</div>${s}${ley ? `<div class="leyenda">${ley}</div>` : ""}`;
    if (cfg.tooltip !== false) activarTooltip(el, cfg, { W, H, m, sx, sy, xl, x0, x1 });
  }
  // Tooltip con cursor vertical: muestra x y el valor de cada serie en esa x (solo series con x creciente)
  function activarTooltip(el, cfg, g) {
    const svg = el.querySelector("svg"); if (!svg) return;
    const series = (cfg.series || []).map((se, i) => ({ se, i, nombre: se.nombre || (cfg.leyenda && cfg.leyenda[i] && cfg.leyenda[i].label) || "serie " + (i + 1) }))
      .filter(({ se }) => se.tip !== false && se.x.length > 1 && se.x[se.x.length - 1] > se.x[0]);
    if (!series.length) return;
    const linea = document.createElement("div"), tip = document.createElement("div");
    linea.style.cssText = "position:absolute;top:0;width:1px;background:#10302A55;pointer-events:none;display:none";
    tip.className = "tip"; tip.style.display = "none";
    const puntos = series.map(({ se }) => { const d = document.createElement("div"); d.style.cssText = `position:absolute;width:9px;height:9px;border-radius:50%;background:#fff;border:2px solid ${se.color};transform:translate(-50%,-50%);pointer-events:none;display:none`; el.appendChild(d); return d; });
    el.appendChild(linea); el.appendChild(tip);
    const inv = (px) => { const f = (px - g.m.l) / (g.W - g.m.l - g.m.r); const a = g.xl(g.x0), b = g.xl(g.x1), v = a + f * (b - a); return cfg.xlog ? 10 ** v : v; };
    const cerca = (xs, x) => { let lo = 0, hi = xs.length - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (xs[mid] < x) lo = mid; else hi = mid; } return Math.abs(xs[lo] - x) < Math.abs(xs[hi] - x) ? lo : hi; };
    const ocultar = () => { linea.style.display = tip.style.display = "none"; puntos.forEach((p) => (p.style.display = "none")); };
    svg.addEventListener("mouseleave", ocultar);
    svg.addEventListener("mousemove", (ev) => {
      const r = svg.getBoundingClientRect(), k = g.W / r.width, px = (ev.clientX - r.left) * k;
      if (px < g.m.l || px > g.W - g.m.r) return ocultar();
      const x = inv(px), oy = svg.offsetTop, ox = svg.offsetLeft;
      let filas = "";
      series.forEach(({ se, nombre }, j) => {
        const i = cerca(se.x, x), y = se.y[i];
        if (!isFinite(y)) { puntos[j].style.display = "none"; return; }
        puntos[j].style.display = "block"; puntos[j].style.left = ox + g.sx(se.x[i]) / k + "px"; puntos[j].style.top = oy + g.sy(y) / k + "px";
        filas += `<div><i style="background:${se.color}"></i>${esc(nombre)}: <b>${fg(y, 3)}</b></div>`;
      });
      linea.style.display = "block"; linea.style.left = ox + px / k + "px"; linea.style.top = oy + g.m.t / k + "px"; linea.style.height = (g.H - g.m.t - g.m.b) / k + "px";
      tip.innerHTML = `<div>${esc(cfg.xlabel || "x")}: <b>${fg(x, 3)}</b></div>${filas}`;
      tip.style.display = "block"; tip.style.left = ox + px / k + "px"; tip.style.top = oy + Math.max(g.m.t / k + 40, ev.clientY - r.top - 8) + "px";
    });
  }
  return { C, f, fg, esc, chart, niceTicks };
})();
export default RRAG_UI;
