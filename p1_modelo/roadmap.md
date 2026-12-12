# RastroRAG · Roadmap de evolución v0 → v3

| Versión | Fecha | Qué entra | Por qué | Estado |
|---|---|---|---|---|
| **v0 · 0.1.0** | 10-dic-2026 | Techo estático Q*(k, N) por representación (texto, AST, grafo) | Saber cuánta calidad es posible con un índice fresco | ✓ hecho (Reporte V0) |
| **v1 · 1.0.0** | 17-dic-2026 | Modelo híbrido: desfase D, confianza T y reindexación por umbral θ; Atlas verificado ×2; c medido en 5 repos; versión externa de Cho y Garcia-Molina (2003) | Responder la Pregunta Faro: cuántos días tolera la confianza del equipo | ✓ hecho (este Paquete) |
| **v2 · 2.0.0** | mar-2027 | (1) Cambios en ráfagas: saltos aleatorios en D además de la tasa c. (2) Fracción estable D∞ < 1. (3) Costo de reindexación por representación. (4) Confianza asimétrica con histéresis | (1) y (2) los pide la medición: 7 de 15 ventanas con ráfagas y D∞ ≈ 0,2–0,3 en django. (3) Sin costo la decisión óptima es trivial. (4) La confianza se pierde más rápido de lo que se gana | planeado |
| **v3 · 3.0.0** | jun-2027 | Calibrar γ con un índice congelado y preguntas con respuesta conocida en 2 repos; sombra digital: el Dashboard lee `git diff` de un repo real, calcula D(t) en vivo y emite la alerta «reindexar» | Pasar de TRL 4 a TRL 5–6: datos reales del caso y el Dashboard conectado al repositorio | planeado |

## Criterios de cumplimiento
- **v2:** el Atlas se repite con ráfagas y la conclusión «reindexar por umbral, no por calendario» se mantiene o se corrige con evidencia.
- **v3:** γ con intervalo de confianza del 95 % de ancho < 0,15; la alerta se dispara en al menos una ráfaga real y ningún día con D > Dmax queda sin alerta.
