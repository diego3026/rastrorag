# BITACORA · RastroRAG

Formato de la guía W2-3: fecha · versión · módulo · cambio · prueba.

| Fecha | Versión | Módulo | Cambio | Prueba |
|---|---|---|---|---|
| 2026-12-10 | 0.1.0 | P1 · P2 | Modelo v0 (techo Q* por representación) y Atlas V0 en MATLAB | Verificación ×2 en MATLAB · OK |
| 2026-12-15 | 1.1.0 | M2–M9 | App por capas (Vite): simulación, Atlas, versiones, carga de datos, calibración, políticas | 13 pruebas · OK |
| 2026-12-15 | 1.2.0 | Interfaz | Rediseño: Rastro vivo, riel, tooltips, ayudas | 13 pruebas · OK |
| 2026-12-17 | 1.3.0 | M1 · M7 · M8 | identidad.json, metricas.json (script), trl.json; pruebas T9 registro sano, T10 A = B y versión fantasma, T11 reproducción de Cho y Garcia-Molina | 16 pruebas · OK |
| 2026-12-17 | Paquete 1.0.0 | P4 · pitch | Portafolio abierto, 20 láminas, Council de ensayo; utilidad en fastapi y requests | 16 pruebas · OK · CI verde |
| 2026-12-17 | 1.4.0 | M1 | La cabecera muestra «Para», «Decide» y TRL desde identidad.json y trl.json (salió de la prueba previa de demo cruzada) | 16 pruebas · OK · demo automática 5/5 |

## Tres cambios priorizados para la entrega v1

1. Utilidad umbral frente a calendario en los 5 repositorios medidos.
2. Región robusta de θ en Métricas.
3. Manual de uso y Reporte v1.

## Declaración de uso de IA

Decidí yo el caso, la Pregunta Faro, la estructura del modelo, los fenómenos, el nombre y qué acepto del Council. Delegué en Claude (Anthropic) el código del tablero, las pruebas y los scripts, borradores de textos, la maquetación y las simulaciones de personas (mapa de empatía, Council, Shark Capital). Lo verifiqué con scripts que se pueden correr (`npm test`, `npm run metricas`, `scripts/demo_cruzada_auto.py`), la verificación ×2 y la revisión del DOI de la literatura. Detalle en `p4_portafolio/declaracion_IA.md`.
