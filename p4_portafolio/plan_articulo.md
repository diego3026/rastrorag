# Plan de artículo

**Título tentativo:** When to reindex? A hybrid model of index staleness and team trust for retrieval-augmented code assistants

**Revista objetivo:** Empirical Software Engineering (Springer). Alternativa: Journal of Systems and Software (Elsevier).

**Pregunta:** ¿a partir de qué desfase del índice se pierde la adopción de un asistente RAG de código, y qué política de reindexación la sostiene con el menor número de reindexaciones?

**Figura principal:** el plano (c, θ) con sus regiones (adopción sostenida, abandono, presupuesto saturado, borde) y las ventanas medidas de cinco repositorios superpuestas como puntos (Atlas A4 + `data/medicion_c.json`).

## Estructura IMRyD

1. **Introducción.** Asistentes RAG sobre código; el índice envejece con cada commit; la práctica de reindexar por calendario; brecha: nadie modela a quien usa el índice. Contribuciones: modelo, análisis de umbrales, medición de c y comparación de políticas.
2. **Métodos.** Modelo híbrido (D, T) con reinicio por umbral e intervalo mínimo τ; techo Q*(k, N) por representación; análisis de Floquet; verificación ×2 (analítica frente a numérica, h y h/2, ida y vuelta); medición de c en 5 repositorios (15 ventanas); comparación umbral frente a calendario con commits reales.
3. **Resultados.** Transcrítica de adopción (θ_T = 0,501, P_max = 11,8 días); borde y diente de sierra (θ_B = 0,366); presupuesto (θ_P = 0,598); punto de codimensión 2; c medido (mediana 0,002/día, ráfagas); días sobre el límite (flask 1 frente a 17, fastapi 3 frente a 93).
4. **Discusión.** Robustez limitada por q0 y γ (R = 0,525); validez fuera de repositorios públicos; histéresis de la confianza (v2); costo de reindexar grafos (v3).
5. **Amenazas a la validez y datos abiertos.** γ supuesto hasta el Hito 1; cinco repositorios; código, datos y tablero en github.com/diego3026/rastrorag (MIT y CC BY 4.0) con DOI de Zenodo.

**Para someter falta:** calibrar γ con un índice congelado y 50 preguntas con respuesta conocida (Hito 1, 15 de marzo de 2027) y ampliar la medición de c a más repositorios.
