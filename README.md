# RastroRAG

**Paquete v1.1.0** · Modelo: **RastroRAG-Core v1.0.0** · App: **Brújula RastroRAG v1.5.0** · TRL 4 · Empieza por `LEEME.md` y `DUE_DILIGENCE.md`

Tablero en línea: https://diego3026.github.io/rastrorag/

**RASTRO:** Reindexación Adaptativa Simulando Tasas de Rezago y Obsolescencia · *Retrieval Aging Simulator for Tracking Repository Obsolescence*

Paquete técnico-científico v1 · MS26_E11 · Diego David Oñate Acuña · Modelado y Simulación 2026-II, Universidad del Magdalena.

> RastroRAG ayuda a líderes de ingeniería a decidir cuándo reindexar su asistente RAG de código, calculando el desfase máximo que tolera la confianza del equipo antes de abandonarlo.

## Usarlo sin instalar nada
Doble clic en **`RastroRAG_app.html`** (un solo archivo, funciona sin internet).

## Desarrollo
```
npm install
npm run dev      # servidor local con recarga en caliente
npm test         # 13 pruebas: verificación ×2, contra artefactos y capa de datos (Vitest)
npm run build    # compila a p3_dashboard/dist/index.html (un solo archivo)
```

## Qué hace la app
| Sección | Qué permite |
|---|---|
| Simulación, Atlas, Versiones | Mover parámetros y ver la simulación, las bifurcaciones (A2, A3, A4) y comparar v0, v1 y la versión de la literatura |
| **Datos** | Cargar CSV de desfase, CSV de calidad (D, Q) o el historial de `git log` de cualquier repositorio |
| **Calibración** | Ajustar c, D∞ y γ (con IC 95 % por bootstrap) y pasarlos al modelo con un clic |
| **Políticas** | Comparar reindexar por umbral frente a por calendario sobre commits reales (sombra digital) |
| Literatura, Métricas, Roadmap, Ciencia abierta | M6–M9 del Paquete |
| Arquitectura | Las capas y cómo extender la app |

## Arquitectura (por capas)
```
p3_dashboard/src/
├── presentacion/   router.js, graficas.js, vistas/{modelo,datos,paquete}.js   ← interfaz
├── aplicacion/     estado.js (store), servicios.js (casos de uso)          ← orquestación
├── dominio/        estadistica.js, politicas.js  + p1_modelo/rastro_core.js ← matemáticas puras
└── datos/          parsers.js, almacen.js, ejemplos.js                      ← archivos y almacenamiento
```
El dominio no depende de la interfaz ni de la red: se prueba igual en Node y en el navegador. No hay backend: todo corre en el navegador y ningún archivo sale del equipo.

## Mapa ecuación → función (`p1_modelo/rastro_core.js`)
| Ecuación | Función |
|---|---|
| Q*(k,N) = (a − b·log10(N/1000))(1 − e^{−k/kr}) − λk, máximo en k | `techo(rep, N)` |
| dD/dt = c(1 − D) ; dT/dt = ε + T[a(Q − q0) − bT] ; Q = Q*(1 − γD) | `REGISTRY.v1.rhs` |
| D⁺ = 0 si Q ≤ θ y t − t_último ≥ τ | `REGISTRY.v1.evento`, `REGISTRY.v1.reset` |
| Frescura con refresco uniforme (Cho y Garcia-Molina, 2003) | `REGISTRY["lit-ChoGarciaMolina-2003"]` |
| P = max(L/c, τ), D̄ = 1 − (1 − e^{−cP})/(cP), μ = e^{aP(Q̄ − q0)}, θ_B, θ_T, θ_P | `analitica(p)` |
| RK4 de paso fijo con detección de eventos | `simular(id, p, x0, tf, h)` |

## Estructura del Paquete
- `p1_modelo/` núcleo, registro de versiones, `supuestos.md`, `roadmap.md`
- `p2_atlas/` láminas A1–A7 (MATLAB/Octave) y figuras
- `p3_dashboard/` la app (Vite)
- `p4_portafolio/` resumen de ponencia (250 palabras), plan de artículo, pieza de divulgación, repositorio y DOI, declaración de uso de IA
- `pitch/` guion y láminas del Pecha-Kucha 20×20 y Council de ensayo
- `identidad/` Tarjeta IP, matriz de naming, logo, mapa de empatía y Design System
- `data/` medición de c en 5 repositorios públicos y ejemplos para la app
- `design-system/` guía, logo, tokens, fuentes y plantillas
- `scripts/` cálculo de métricas (`npm run metricas`)
- `tests/` 16 pruebas automáticas (`npm test`)

## Uso de IA
Ver `p4_portafolio/declaracion_IA.md`: qué decidí yo, qué delegué en Claude (Anthropic) y cómo lo verifiqué.

un paquete M&S 2026-II · PROTOPIA
