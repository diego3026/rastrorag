# Council de ensayo (P-ST-01) · RastroRAG · E11

Ensayo corrido con Claude el 17 de diciembre de 2026 con el prompt P-ST-01 de la Ficha T2, el guion de 20 láminas (`pitch/guion.md`) y la evidencia del repositorio. Los Sharks son simulados. Pedido evaluado: 50 HMP por el 15 % del Roadmap, TRL 4 → 5.

## 1. Respuestas por separado

**Shark Axioma · primeros principios (arquitecta de sistemas RAG y MLOps)**
- Fortaleza: los nueve supuestos están escritos con su efecto si fallan y cada ecuación tiene su función y su prueba (`p1_modelo/supuestos.md`, `rastro_core.js`, 16 pruebas).
- Riesgo más grave: γ, el puente entre desfase y calidad, es supuesto. Además, el techo Q\*(k, N) por representación sale de un submodelo que no está calibrado con un sistema RAG real. Si γ es la mitad, θ_T y Dmax cambian y la recomendación también.
- Pregunta afilada: «Si mañana mides γ = 0,2 en vez de 0,4, ¿qué pasa con θ_T y con los 11,8 días? ¿Tu tablero lo recalcula solo?»
- Decisión: **Contraoferta.** Invierto si el Hito 1 (γ con índice congelado y 50 preguntas en 2 repositorios) tiene fecha y criterio, y si v2 con memoria de errores queda en el Roadmap con sus ecuaciones.

**Shark Épsilon · contrarian V&V (sistemas impulsivos, Floquet, eventos)**
- Fortaleza: verificación ×2 real: umbral analítico y simulado con error 4·10⁻⁹, paso h y h/2, ida y vuelta, tres condiciones iniciales; la versión de la literatura se reproduce con error 1,3·10⁻⁷.
- Riesgo más grave: la robustez de v1 es 0,525. El punto nominal θ = 0,55 está a 0,05 de la frontera θ_T = 0,501; con ±20 % en q0 o θ el veredicto cambia la mitad de las veces.
- Pregunta afilada: «¿Tu recomendación es un punto o una región? Muéstrame el θ que es robusto al 90 % para el rango de c que mediste.»
- Decisión: **Invierto**, con la condición de que el pitch muestre la región robusta y no solo el punto.

**Shark Capital · ejecutor TRL (fondo para herramientas de desarrolladores)**
- Fortaleza: tablero en línea, métricas escritas por script (`metricas.json`), TRL con evidencia y dos hitos con fecha (`trl.json`). La utilidad tiene unidad: 16 días sobre el límite evitados en 180 con commits reales de flask.
- Riesgo más grave: la utilidad viene de un solo repositorio y la calidad no se mide; el TRL 5 parcial depende de c medido, pero γ no. No hay evidencia de un usuario real que haya usado el tablero.
- Pregunta afilada: «¿Qué cambia entre hoy y el 22 de diciembre que suba tu TRL? ¿Y cuántos repositorios necesitas para que la utilidad no sea anecdótica?»
- Decisión: **Contraoferta.** 50 HMP por el 20 %, o 50 HMP por el 15 % si la utilidad se repite en los 5 repositorios medidos antes del 22.

**Shark Ágora · ciencia abierta (editor de congreso de ingeniería de software empírica)**
- Fortaleza: repositorio público con licencia MIT y CC BY 4.0, CITATION.cff, CHANGELOG, tablero en línea y datos de c con su script.
- Riesgo más grave: no hay evidencia de DOI todavía, ni resumen de ponencia, ni plan de artículo escrito. La figura publicable (plano c, θ) existe, pero el evento objetivo no está nombrado.
- Pregunta afilada: «¿En qué evento presentas el plano (c, θ) y cuál es la pregunta empírica que un revisor de ingeniería de software aceptaría?»
- Decisión: **Contraoferta.** Invierto cuando el P4 tenga el resumen de 250 palabras con evento, el plan IMRyD y el DOI de Zenodo o la fecha para obtenerlo.

**Shark Faro · quien decide (líder de ingeniería, simulado)**
- Fortaleza: la escena es clara: muevo θ, veo cuándo colapsa la confianza. Y la comparación con el calendario me habla en días, que es mi unidad.
- Riesgo más grave: no sé medir la calidad de mi asistente, así que no sé cuál es mi θ. Si me equivoco hacia abajo, mi equipo deja el asistente; hacia arriba, gasto reindexaciones.
- Pregunta afilada: «Sin ecuaciones: ¿qué número pongo el lunes en mi integración continua y cómo sé que funciona?»
- Decisión: **Invierto** si la lámina 20 dice la regla en una línea: «reindexa cuando hayan cambiado más del X % de los archivos del índice».

## 2. Revisión anónima entre pares

- Respuesta más sólida: la de Épsilon. Señala con números el punto débil (robustez 0,525) y pide algo verificable (una región robusta).
- Punto ciego común: nadie preguntó por la histéresis de la confianza, el supuesto que el propio autor dice que más le preocupa; si existe, la recomendación de θ depende de la historia de errores.
- Segundo punto ciego: todos aceptan que c medido en repositorios públicos representa a un equipo privado.

## 3. Veredicto del Host

- **Trato posible:** 50 HMP por el 15 % con dos condiciones: (1) mostrar la región robusta de θ, no un punto; (2) cerrar el P4 (resumen, plan de artículo y DOI o fecha). Capital pide repetir la utilidad en los 5 repositorios.
- **Tres preguntas probables en vivo:**
  1. «¿Qué pasa con tu recomendación si γ resulta distinto?» (Axioma)
  2. «¿Tu θ es robusto? Tu propia métrica dice 0,525.» (Épsilon)
  3. «¿Qué número pongo el lunes en mi integración continua?» (Faro)
- **Evidencia que falta para el TRL que declaras (4):** ninguna grave; para TRL 5, γ medido. Falta en el portafolio: DOI, resumen de ponencia y plan de artículo.

## Lo que acepto, corrijo o descarto

- **Acepto:** mostrar la región robusta de θ en el pitch; regla en una línea en la lámina 20 (porcentaje de archivos cambiados, equivalente a Dmax); cerrar P4 hoy; repetir la utilidad en los 5 repositorios medidos.
- **Corrijo:** la lámina 18 nombrará la histéresis como riesgo abierto (v2).
- **Descarto por ahora:** subir a 20 % el porcentaje del pedido; mantengo 15 % porque el Hito 1 tiene fecha y criterio.

## Lo que ya cambié tras el Council (17-dic)

- **Región robusta (Épsilon):** barrí θ de 0,50 a 0,62 con 300 sorteos de ±20 % en c, γ, q0, a, b y ±5 % en θ. La robustez sube de 0,48 (θ = 0,50) a 0,75 (θ = 0,60), pero **ningún θ llega a 0,9**: lo que la limita no es θ sino no conocer q0 y γ. Conclusión para el pitch: elegir θ entre 0,56 y 0,60 ayuda, y medir q0 y γ (Hito 1) es lo que de verdad sube la robustez.
- **Utilidad en más repositorios (Capital):** con commits reales, una reindexación por umbral frente a calendario en 180 días: flask 1 frente a 17 días sobre el límite; fastapi 3 frente a 93; requests 0 frente a 0 (cambia tan poco que cualquier política sirve). django y commons-lang quedan para la entrega final.
- **Regla en una línea (Faro):** «Reindexa cuando haya cambiado el 25 % de los archivos del índice» (Dmax = 0,245 con los parámetros nominales).
