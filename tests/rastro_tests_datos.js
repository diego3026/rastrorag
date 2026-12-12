/* RastroRAG · pruebas de la capa de datos y calibración
 * E = estadística, P = parsers, Pol = políticas, EJ = ejemplos {flask:{gitlog,lstree,t0}, calidad}
 */
export const RASTRO_TESTS_DATOS = (E, P, Pol, EJ) => {
  "use strict";
  const res = [];
  const add = (id, nombre, ok, detalle) => res.push({ id, nombre, ok: !!ok, detalle });
  // D1 · el ajuste recupera c en una curva exacta
  const pts = []; for (let t = 0; t <= 180; t += 3) pts.push({ t, D: 1 - Math.exp(-0.01 * t) });
  const a = E.ajustarC(pts);
  add("D1", "Ajuste de c recupera c = 0,01 en curva exacta (error < 1e-3)", Math.abs(a.c - 0.01) / 0.01 < 1e-3, `c ajustado = ${a.c.toFixed(6)}`);
  // D2 · el ajuste de γ recupera γ y Q* en datos exactos; con ruido el IC 95 % contiene el valor verdadero
  const ex = []; for (let i = 0; i <= 20; i++) { const D = i * 0.03; ex.push({ D, Q: 0.61 * (1 - 0.4 * D) }); }
  const g = E.ajustarGamma(ex, 200);
  const ruido = P.calidadCSV(EJ.calidad), gr = E.ajustarGamma(ruido, 1000);
  add("D2", "Ajuste de γ: exacto en datos sin ruido y IC 95 % contiene 0,4 con ruido", Math.abs(g.gamma - 0.4) < 1e-9 && Math.abs(g.Qstar - 0.61) < 1e-9 && gr.ic[0] <= 0.4 && gr.ic[1] >= 0.4,
      `exacto γ = ${g.gamma.toFixed(4)} · con ruido γ = ${gr.gamma.toFixed(3)} [${gr.ic[0].toFixed(3)}; ${gr.ic[1].toFixed(3)}]`);
  // D3 · historial real de flask: N, ráfaga y desfase final reproducibles
  const pr = Pol.preparar(P.gitLog(EJ.flask.gitlog), P.lsTree(EJ.flask.lstree), null, EJ.flask.t0);
  const cu = Pol.curva(pr, 180), raf = E.rafagas(cu, 0.1);
  add("D3", "Historial real (flask): N = 83, ráfaga en el día 18 y D(180) = 24/83", pr.N === 83 && raf.length === 1 && raf[0].dia === 18 && Math.abs(cu[180].D - 24 / 83) < 1e-12,
      `N = ${pr.N} · ráfagas: ${raf.map((r) => "día " + r.dia).join(", ")} · D(180) = ${cu[180].D.toFixed(3)}`);
  // D4 · con el mismo número de reindexaciones, el calendario pasa más días por encima de Dmax que el umbral
  const cmp = Pol.comparar(pr, 0.15, 1, null, 180);
  add("D4", "Mismo n.º de reindexaciones: el umbral pasa menos días sobre Dmax que el calendario", cmp.umbral.diasEncima <= cmp.calendario.diasEncima,
      `umbral: ${cmp.umbral.reindexaciones} reind., ${cmp.umbral.diasEncima} días · calendario: ${cmp.calendario.reindexaciones} reind., ${cmp.calendario.diasEncima} días`);
  // D5 · los lectores rechazan archivos mal formados con un mensaje claro
  let err = ""; try { P.desfaseCSV("x,y\n1,2"); } catch (e) { err = e.message; }
  add("D5", "Un CSV sin las columnas esperadas se rechaza con mensaje claro", /dias/.test(err), err || "no lanzó error");
  return res;
};
export default RASTRO_TESTS_DATOS;
