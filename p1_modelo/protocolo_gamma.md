# Protocolo de las 50 preguntas · medir γ con intervalo de confianza

**Para qué:** calibrar γ (cuánto cae la calidad de recuperación por cada unidad de desfase del índice), el supuesto más frágil del modelo v1. Es el Hito 1 del Roadmap (TRL 5, 15-mar-2027) y la condición del Chair en la Ficha T3. Versión del protocolo: 1.0 · 22-dic-2026 · autor E11.

## 1. Repositorios
- **flask** (Python, cambia en ráfagas moderadas) y **fastapi** (Python, ráfaga fuerte medida en dic-2025). Se eligen porque ya tienen c medido y utilidad calculada (`data/medicion_c.json`, `data/utilidad_15.json`).
- Ventana: 180 días desde t0 = 2025-12-01 (fastapi) y 2025-09-01 (flask), las mismas de la figura P13.

## 2. Congelar el índice
1. Indexar cada repositorio en el commit de t0 con la representación del tablero (grafo) y un modelo de embeddings fijo (nombre y versión anotados).
2. Guardar el índice congelado con su hash (`indice_<repo>_<t0>.sha256`). No se reindexa durante el experimento.
3. Medir en 6 cortes de tiempo: t0 + 0, 15, 30, 60, 90 y 180 días. En cada corte se calcula el desfase real D = archivos modificados o borrados desde t0 / archivos indexados (con los comandos de «Cargar datos»).

## 3. Las 50 preguntas con respuesta conocida (25 por repositorio)
- **Fuente de la respuesta correcta:** cada pregunta apunta a una función, clase o archivo **en la versión del corte**, no en t0. Se generan desde commits reales del periodo: «¿dónde se valida X?», «¿qué función reemplazó a Y?», «¿qué parámetros recibe Z?».
- **Mezcla:** 10 preguntas sobre código que no cambió (control), 15 sobre código que cambió en el periodo (las que miden el envejecimiento).
- **Revisión:** dos personas validan cada respuesta correcta antes del experimento; se descarta la pregunta si no coinciden.
- Las preguntas, las respuestas y los commits de origen quedan en `data/gamma/preguntas.csv` antes de correr nada (preregistro).

## 4. Medición de la calidad Q en cada corte
- Q = fracción de preguntas cuyo documento correcto aparece en los k = 5 primeros resultados (recall@5) usando el índice congelado.
- Q* = la misma métrica con un índice fresco del corte (techo).

## 5. Estimación de γ y su intervalo
- Modelo: Q/Q* = 1 − γ·D. Ajuste por mínimos cuadrados de Q/Q* contra D con los 12 puntos (2 repos × 6 cortes).
- **Intervalo de confianza 95 %:** bootstrap sobre preguntas (2 000 remuestreos).
- **Criterio de éxito (fijado antes):** ancho del IC 95 % < 0,15. Si es mayor, se agregan 25 preguntas por repositorio.
- **Criterio de refutación:** si el IC contiene 0 (la calidad no cae con el desfase), la regla de reindexación por umbral pierde su justificación y se declara así en el Reporte.

## 6. Qué cambia en el modelo con el resultado
- Se reemplaza γ = 0,4 por el valor medido, se recalculan θ_T, Dmax, los días máximos y el θ recomendado (`npm run evidencia`) y se publica como Core 2.0.0.
- La robustez R se recalcula con γ acotado por su IC; meta R ≥ 0,9.

## 7. Recursos (primer tramo de 30 HMP)
| Tarea | Horas |
|---|---|
| Diseño y revisión de las 50 preguntas con un mentor de ingeniería de software | 10 |
| Índice congelado, cortes y medición | 8 |
| Ajuste, bootstrap y análisis de refutación | 6 |
| Integración en el modelo y el tablero (Core 2.0.0) | 6 |
