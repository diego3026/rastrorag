/* Capa de APLICACIÓN · estado único de la app (patrón store con suscriptores)
 * Las vistas leen el estado y piden cambios con cambiar(); nunca modifican el estado directamente.
 */
import RASTRO from "../../../p1_modelo/rastro_core.js";
import almacen from "../datos/almacen.js";

export const ESCENARIOS = [
  { id: "nominal", nombre: "Nominal del Atlas (c = 0,05 supuesto)", set: {} },
  { id: "medido", nombre: "c medido en GitHub (mediana 0,002/día)", set: { c: 0.002 } },
  { id: "rafaga", nombre: "Ventana con ráfaga (fastapi, c = 0,0156)", set: { c: 0.0156 } },
  { id: "quincenal", nombre: "Presupuesto: reindexar cada 14 días como mínimo", set: { tau: 14 } },
  { id: "texto", nombre: "Texto plano con N = 100.000", set: {}, ctx: { rep: "texto", N: 1e5 } },
  { id: "pequeno", nombre: "Repositorio pequeño (grafo, N = 10.000)", set: {}, ctx: { rep: "grafo", N: 1e4 } },
];

const guardado = almacen.leer("estado", null);

export const estado = {
  ctx: { rep: "grafo", N: 1e5 },
  p: RASTRO.defaults(),
  fuentes: {},              // parámetro -> "calibrado" cuando viene de datos
  escenario: "nominal",
  datos: { desfase: [], calidad: null, git: null },
  ...(guardado ? { datos: guardado.datos || { desfase: [], calidad: null, git: null } } : {}),
};

const subs = new Set();
export const suscribir = (fn) => (subs.add(fn), () => subs.delete(fn));
let pendiente = null;
export function cambiar(fn) {
  fn(estado);
  almacen.guardar("estado", { datos: estado.datos });
  clearTimeout(pendiente);
  pendiente = setTimeout(() => subs.forEach((f) => f(estado)), 30);
}

export function aplicarEscenario(id) {
  const e = ESCENARIOS.find((x) => x.id === id);
  cambiar((s) => {
    s.ctx = Object.assign({ rep: "grafo", N: 1e5 }, e.ctx || {});
    s.p = Object.assign(RASTRO.defaults(s.ctx), e.set);
    s.fuentes = {}; s.escenario = id;
  });
}
export function fijarParametro(k, v, fuente) {
  cambiar((s) => {
    s.p[k] = v; s.escenario = null;
    if (fuente) s.fuentes[k] = fuente; else delete s.fuentes[k];
  });
}
export function fijarCaso(rep, N) {
  cambiar((s) => {
    s.ctx = { rep, N }; s.p.rep = rep; s.p.N = N;
    s.p.Qstar = RASTRO.techo(rep, N).Qstar; delete s.fuentes.Qstar; s.escenario = null;
  });
}
export function exportarEscenario() {
  return JSON.stringify({ app: "RastroRAG", version: "1.1.0", fecha: new Date().toLocaleDateString("es-CO"), caso: estado.ctx, parametros: estado.p, fuentes: estado.fuentes }, null, 2);
}
export function importarEscenario(o) {
  cambiar((s) => {
    s.ctx = o.caso || s.ctx;
    s.p = Object.assign(RASTRO.defaults(s.ctx), o.parametros);
    s.fuentes = o.fuentes || {}; s.escenario = null;
  });
}
