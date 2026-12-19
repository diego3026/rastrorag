# RastroRAG · Guion del pitch Pecha-Kucha 20×20

E11 · Feria Shark Tank PROTOPIA · Tanque A, turno 10 (09:38–09:48) · 20 láminas de 20 s (6 min 40 s).

**Pedido:** 50 HMP por el 15 % de mi Roadmap · TRL 4 hoy → TRL 5 con la inversión.

| # | Bloque | Lo que muestro | Lo que digo (20 s) |
|---|---|---|---|
| 1 | Gancho | Un desarrollador sigue al asistente hacia una función que ya se borró | «Tu asistente de código acaba de recomendar una función que borraste hace dos semanas. Nadie se queja: el equipo simplemente deja de preguntarle.» |
| 2 | Decisión | Pregunta Faro y quién decide | «¿Cuántos días puede pasar sin reindexarse el índice antes de que la confianza colapse, y qué umbral θ fija el líder de ingeniería? Esa es la decisión que apoya RastroRAG.» |
| 3 | El pedido | 50 HMP · 15 % · TRL 4 → 5 | «Pido 50 Horas-Mentor por el 15 % de mi Roadmap. Hoy estoy en TRL 4: modelo verificado y tablero con datos reales. Con su ayuda llego a TRL 5 en marzo calibrando γ.» |
| 4 | Modelo | D desfase y T confianza, reinicio cuando Q ≤ θ | «Dos estados. El desfase crece con cada commit; la calidad cae con el desfase; la confianza sube si la calidad supera lo que el equipo exige y baja si no. Cuando la calidad toca θ, se reindexa y el desfase vuelve a cero.» |
| 5 | Supuestos | Tabla S1–S9 con efecto si fallan | «Nueve supuestos declarados. El que más pesa: γ, cuánto daña el desfase la calidad, todavía es supuesto. El que más me preocupa: la confianza no tiene memoria de errores.» |
| 6 | Trazabilidad | Ecuación → función del código | «Cada ecuación tiene su función en rastro_core.js y su prueba. Dieciséis pruebas automáticas corren en GitHub en cada cambio.» |
| 7 | Roadmap | v0 → v1 → v2 → v3 | «v0: el techo de calidad con el índice fresco. v1, la de hoy: desfase, confianza y reindexación por umbral. v2, marzo: ráfagas, costo, histéresis y γ calibrado. v3, junio: conectado a un repositorio real.» |
| 8 | Atlas | A1 transcrítica de adopción | «Si la calidad media cae bajo lo que el equipo exige, la confianza no baja de a poco: se apaga. Pasa en θ_T = 0,501, con el índice reindexándose cada 11,8 días como máximo.» |
| 9 | Atlas | A2 borde y diente de sierra | «Si reindexas solo cuando la calidad ya es mínima, θ_B = 0,366, el ciclo se alarga sin límite. Subir θ acorta el ciclo; el tope de una reindexación al día lo frena en θ_P = 0,598.» |
| 10 | Atlas | A3 y A4 codimensión 2 | «Con dos perillas a la vez aparece un punto especial: si el código cambia más de 59 % al día, ninguna frecuencia de reindexación sostiene la adopción.» |
| 11 | Verificación ×2 | Analítica = numérica | «No es un artefacto: el umbral analítico y el simulado coinciden con error 4·10⁻⁹; paso h y h/2, ida y vuelta y tres condiciones iniciales dan el mismo veredicto.» |
| 12 | Dashboard | Escena: el líder mueve θ y el ritmo de commits | «Esta es la escena para el líder: mueve el umbral y el ritmo de commits y ve en qué día la confianza colapsa. Una perilla, un antes y un después.» |
| 13 | Dashboard | Versiones y literatura | «El selector compara v0, v1 y la política de Cho y Garcia-Molina (2003), que optimiza frescura por calendario sin mirar al usuario. La reproduzco con error 1,3·10⁻⁷.» |
| 14 | Dashboard | Datos reales: c medido | «Medí la tasa de cambio en 15 ventanas de 5 repositorios: mediana 0,002 por día, pero llega en ráfagas. En 7 de 15 ventanas el índice cruzó su límite antes del refresco del calendario.» |
| 15 | Métricas y TRL | metricas.json y trl.json | «Con commits reales y el mismo número de reindexaciones, el umbral deja el índice sobre el límite 1 día en flask y 3 en fastapi; el calendario, 17 y 93. Robustez de v1: 0,525, en rojo, y lo digo: ningún θ la sube a 0,9 sin medir q0 y γ.» |
| 16 | Ciencia abierta | Figura publicable A4 | «Mi figura publicable es el plano (c, θ) con sus regiones. Objetivo: ponencia en un congreso de ingeniería de software empírica y artículo en revista.» |
| 17 | Repositorio | github.com/diego3026/rastrorag | «Todo es abierto: código MIT, textos CC BY 4.0, CITATION.cff, tablero en línea y DOI de Zenodo en camino.» |
| 18 | Riesgos | Tres pruebas pendientes | «γ: es mi Hito 1. A3: ya construida. Carpeta limpia: GitHub la corre en cada cambio. Lo que queda abierto: la robustez, que depende de medir q0 y γ, y la memoria de errores: si un error grave pesa más, aparece histéresis.» |
| 19 | Objetivo de control | J(θ) para γ = 0,2, 0,4 y 0,8 | «Mi objetivo: minimizar pérdida de confianza más λ por el costo de reindexar. Si γ es la mitad o el doble, el mejor θ se mueve poco: θ = 0,57 aguanta las tres, y con γ = 0,4 baja J un 21 % frente al θ nominal. El paso siguiente es FPIC sobre el intervalo entre reindexaciones.» |
| 20 | Cierre | Pedido y decisión | «Regla para el lunes: reindexa cuando haya cambiado el 25 % de los archivos del índice. 50 HMP por el 15 %: con ellas calibro γ y esa regla deja de ser supuesto.» |

Uso de IA: Claude ayudó a redactar el guion a partir de mis resultados; los números salen de `metricas.json`, `trl.json` y el Atlas.
