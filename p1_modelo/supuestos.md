# RastroRAG-Core v1.0.0 · Ecuaciones, variables y supuestos

## Ecuaciones (v1)

```
dD/dt = c (1 − D)                         desfase del índice entre reindexaciones
Q     = Q* (1 − γ D)                      calidad de recuperación
dT/dt = ε + T [ a (Q − q0) − b T ]        confianza del equipo
D⁺ = 0   si  Q ≤ θ   y   t − t_último ≥ τ  (reindexación)
Q*(k, N) = (a_r − b_r·log10(N/1000))(1 − e^{−k/k_r}) − λ k , máximo en k   (techo, v0)
```

## Variables y parámetros

| Símbolo | Significado | Unidad | Valor nominal | Rango válido | Fuente |
|---|---|---|---|---|---|
| D | Fracción del índice desactualizada | — (0–1) | estado | 0–1 | — |
| T | Confianza o uso del asistente por el equipo | — (0–1) | estado | ≥ 0 | — |
| Q | Calidad de recuperación (precisión de los fragmentos recuperados) | — (0–1) | derivada | 0–1 | — |
| Q* | Techo de calidad con índice fresco | — | 0,6098 (grafo, N = 1e5) | 0,44–0,65 | ajuste v0 |
| c | Tasa de cambio del código | 1/día | 0,05 supuesto · **0,002 medido** | 0,0004–0,6 | medición en 5 repos |
| γ | Sensibilidad de la calidad al desfase | — | 0,4 | 0,2–0,6 | **supuesto sin calibrar** |
| θ | Umbral de calidad que dispara la reindexación | — | 0,55 | 0,30–0,62 | decisión |
| τ | Separación mínima entre reindexaciones (presupuesto) | días | 1 | 0,5–30 | decisión |
| q0 | Calidad mínima que el equipo acepta | — | 0,55 | 0,50–0,62 | supuesto |
| a | Ganancia de confianza | 1/día | 2 | 0,5–5 | supuesto |
| b | Saturación de la confianza | 1/día | 0,2 | 0,05–1 | supuesto |
| ε | Adopción espontánea | 1/día | 1e-4 | 0–1e-3 | supuesto |
| N | Tamaño del repositorio | fragmentos | 1e5 | 1e4–1e6 | caso |

## Tabla de supuestos y efecto si fallan

| # | Supuesto | Evidencia hoy | Efecto si falla | Qué hacemos |
|---|---|---|---|---|
| S1 | El código cambia a tasa constante c (Poisson por archivo) | **Falla en parte:** 7 de 15 ventanas medidas tienen ráfagas (hasta 57 % de archivos en un día) | Una política por calendario subestima el riesgo; el índice queda inservible de golpe | Recomendar reindexar por umbral medido con `git diff`; v2 agrega saltos |
| S2 | A largo plazo todo el índice se desactualiza (D → 1) | **Falla en parte:** en django solo cambió el 17–22 % en 6 meses | Se sobrestima el desfase de largo plazo; con θ bajo la reindexación nunca se dispara | v2 agrega una fracción estable D∞ < 1 |
| S3 | La calidad cae linealmente con el desfase (γ fijo) | **Sin calibrar** | θ_T y los días máximos se desplazan | Robustez con γ ∈ [0,2; 0,6] en M7; calibrar en v3 |
| S4 | El techo Q* sale del ajuste estático por representación | Ajuste sobre curvas de referencia (v0) | Cambia el nivel absoluto de calidad, no la forma de las bifurcaciones | Recalibrar con un benchmark propio en v3 |
| S5 | La confianza se gana y se pierde al mismo ritmo (logística simétrica) | Supuesto | El modelo es optimista: en la práctica se pierde más rápido de lo que se recupera | v2: confianza asimétrica con histéresis |
| S6 | Reindexar es instantáneo y no cuesta | Supuesto | La política «óptima» se vuelve trivial (reindexar siempre) | v2: costo por reindexación según la representación |
| S7 | El equipo tiene un umbral fijo q0 | Supuesto | θ_T se mueve con q0 (θ_T crece si el equipo es más exigente) | Escenarios en el Dashboard; encuesta en v3 |
| S8 | La unidad que envejece es el archivo | Así se midió c | En fragmentos la tasa puede ser distinta | Medir a nivel de fragmento en v3 |
| S9 | Repositorios maduros de código abierto representan el caso | 5 librerías públicas | Un repo empresarial activo puede cambiar más rápido (c mayor) | Rango de c en el Dashboard; medir un repo activo en v3 |

## Límites (qué NO hace RastroRAG)
- No predice la calidad absoluta de un asistente RAG concreto: compara políticas de reindexación.
- No elige el modelo de embeddings ni la representación óptima en costo (aún no hay costos).
- Validez probada para c entre 0,0004 y 0,016 por día (librerías maduras) y N entre 1e4 y 1e6.
