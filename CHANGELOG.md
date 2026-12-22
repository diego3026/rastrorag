# CHANGELOG
Formato semver (Agregado, Cambiado, Corregido).

## Paquete v1.1.0 · App [1.5.0] · 2026-12-22 · due diligence W3-3
### Añadido
- Módulo **Control (M4)** en el Dashboard: J(θ) para γ = 0,2; 0,4 y 0,8, caso base (θ = 0,55) frente a intervención (θ = 0,57) con confianza, pérdida, costo y J, y regla robusta min-máx.
- **Utilidad en las 15 ventanas** medidas (5 repos × 3 fechas): calendario 422 días sobre el límite, umbral 22; gana en 9, empata en 6, no pierde en ninguna (`scripts/utilidad_15.mjs`, `data/utilidad/`, `data/utilidad_15.json`). Tabla en Métricas.
- **Sensibilidad ±20 %** uno a la vez (`scripts/sensibilidad_20.mjs`, `data/sensibilidad_20.json`): la conclusión cambia solo con q0 +20 %, Q* −20 % o θ −20 %. Tabla en Métricas.
- Pruebas **T12–T14** que recalculan las cifras del pitch (93 → 3, 17 → 1, 15 ventanas, 12 días, Dmax, θ = 0,57 y −21 %). Total: 19 pruebas.
- `npm run evidencia`, `DUE_DILIGENCE.md`, `LEEME.md`, Reporte v1 (`reporte/`) y pitch v3.0.0 con la estructura de la guía Shark Tank.
### Cambiado
- La utilidad deja de apoyarse en 3 ventanas y pasa a las 15 medidas; las cifras del pitch (fastapi 93 → 3, flask 17 → 1, requests 0 → 0) se mantienen y ahora tienen prueba automática.
- Condiciones del Chair (Ficha T3): protocolo preregistrado de las 50 preguntas para γ (`p1_modelo/protocolo_gamma.md`); lazo cerrado FPIC con estabilidad (λ = 0,75), robustez ±20 %, saturación, ruido y retardo; barrido de histéresis (`p1_modelo/lazo_cerrado.py`, `data/lazo_cerrado.json`, Fig. LC1); tabla de lazo abierto frente a cerrado en el módulo Control; cifras alineadas (R = 0,525; app 1.5.0; 19 pruebas; 0,501 piso frente a 0,57 recomendado; el 25 % es el límite con θ = 0,55 y con 0,57 la alerta se dispara al 16 %); Reporte v1.1.0; Ficha T3 respondida.
### Pendiente (v+1)
- DOI de Zenodo; calibración de γ (TRL 5, 15-mar-2027); FPIC con ráfagas reales y validación dejando un repo fuera; sombra digital (TRL 6, 30-jun-2027).
### Razón
- Due diligence W3-3: cada cifra del pitch debe reproducirse con el código etiquetado; tips de Nodito 01–08.

## [1.4.0] · 2026-12-17 · cierre de la semana 2
### Añadido
- Cabecera con «Para», «Decide» e insignia TRL leídos de `identidad.json` y `trl.json`.
- `p3_dashboard/DEMO_CRUZADA.md` (guion y registro para la bina E07) y `scripts/demo_cruzada_auto.py` (prueba previa automática, 5 de 5).
- `pitch/shark_capital_ensayo.md` (pitch de 90 s, tres preguntas, ángel, demonio y tres cambios priorizados) y `BITACORA.md`.
### Corregido
- Umbral de error en Métricas con coma decimal.
### Razón
- Lista de salida de la guía W2-3 (10.5): guion de demo cruzada, tarjetas de ángel y demonio, tres cambios priorizados y declaración de IA en BITACORA.md.

## Paquete v1.0.0 · 2026-12-17 · entrega a la Feria
### Añadido
- P4 portafolio (`p4_portafolio/`): resumen de ponencia de 246 palabras (MSR o CIbSE), plan de artículo IMRyD (Empirical Software Engineering), entrada de divulgación, plan de DOI y declaración de uso de IA.
- Pitch 20×20 (`pitch/`): guion, 20 láminas en PDF y Council de ensayo con lo que acepté, corregí y descarté.
- Identidad (`identidad/`) y Design System v1.0.0 con guía, contraste WCAG y plantillas.
### Cambiado
- Roadmap: la calibración de γ pasa a v2 (Hito 1, marzo de 2027) para coincidir con `trl.json`.
- Utilidad repetida en fastapi (3 frente a 93 días sobre el límite) y requests (0 frente a 0).

## [1.3.0] · 2026-12-17 · P3 parcial
### Añadido
- `p3_dashboard/data/identidad.json`: la cabecera e Inicio se leen de aquí (prueba de cinco segundos).
- `p3_dashboard/data/metricas.json`, escrito por `npm run metricas` (`scripts/calcular_metricas.mjs`): error, tiempo, robustez y utilidad para v0, v1 y la versión externa.
- `p3_dashboard/data/trl.json`: escalera TRL, evidencia por nivel y dos hitos con fecha, criterio, riesgo y recurso.
- Pruebas T9 «registro sano», T10 «A = B y versión fantasma» y T11 «reproducción de Cho y Garcia-Molina (2003)». Total: 16 pruebas en verde.
### Razón
- La guía W2-3 pide que cabecera, métricas y TRL salgan de archivos, no del código.
### Hallazgo honesto
- Robustez de v1 R = 0,525 (< 0,9): con ±20 % en q0 o θ el punto nominal cruza θ_T = 0,501. Se deja en rojo.

## [1.2.0] · 2026-12-12 · Rediseño de la interfaz
### Cambiado
- Identidad visual propia (manglar caribeño + rastro de la arriera): paleta laguna/resina/coral, tipografía Schibsted Grotesk incrustada (funciona sin internet).
- Riel de navegación lateral con iconos y grupos; consola de parámetros con explicaciones en lenguaje simple.
- Gráficas dibujadas al ancho real, con cursor y valores al pasar el mouse.
### Agregado
- «Rastro vivo»: animación del índice que se apaga con los cambios del código y se renueva en cada reindexación, movida por la simulación real y controlable (θ y c).
- Avisos que confirman cada acción (calibrar, cargar, escenarios).

## [1.1.0] · 2026-12-12 · Brújula RastroRAG como aplicación por capas
### Agregado
- App con Vite 6 y arquitectura por capas (presentación, aplicación, dominio, datos), 12 secciones navegables.
- Carga de datos propios: CSV de desfase, CSV de calidad (D, Q), historial de `git log` + `git ls-tree`, escenarios JSON.
- Calibración en el navegador: c (Poisson), D∞ y γ con IC 95 % por bootstrap; aplicación al modelo con un clic.
- Políticas sobre commits reales: umbral frente a calendario y alerta de sombra digital.
- Lámina A3 (codim 2 suave en (q0, θ)), verificada ×2.
- Pruebas con Vitest (13), CI y despliegue a GitHub Pages, metadatos de Zenodo.
### Cambiado
- El núcleo pasa a módulo ES; las pruebas corren con `npm test`.

## [1.0.0] · 2026-12-12 · RastroRAG-Core v1 y Brújula RastroRAG v1
### Agregado
- Registro de versiones (M0) con v0, v1 y la versión externa lit-ChoGarciaMolina-2003.
- Dashboard M0–M9 en HTML + JS con la insignia «Verificado ×2» atada a las pruebas.
- Medición de la tasa de cambio c en 5 repositorios públicos (15 ventanas de 180 días): mediana 0,002/día.
- Pruebas automáticas T1–T8 (periodo, θ_T, h vs h/2, condiciones iniciales, ida y vuelta, registro, lámina A7).
### Cambiado
- Nombre del paquete: RastroRAG (RASTRO + RAG), para distinguirlo de la palabra común «rastro».
- c deja de ser solo un supuesto (0,05): queda como escenario nominal del Atlas y se agrega el escenario medido.

## [0.1.0] · 2026-12-10 · Reporte V0 y Atlas v0.1
### Agregado
- v0: techo estático Q*(k, N) por representación.
- Modelo híbrido D–T y Atlas v0.1 (A1, A2, A4, A5, A7).
