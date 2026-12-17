# CHANGELOG
Formato semver (Agregado, Cambiado, Corregido).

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
