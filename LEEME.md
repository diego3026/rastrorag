# LEEME · MS26_E11_v1.1.0 · RastroRAG

**Qué es.** Un modelo y un tablero que le dicen al líder de ingeniería **cuándo reindexar** el asistente de IA (RAG) que responde sobre el código de su equipo, antes de que el equipo deje de confiar en él. Autor: E11 · M&S 2026-II · Universidad del Magdalena · Licencia MIT.

**Tablero en línea:** https://diego3026.github.io/rastrorag/ · **sin internet:** `RastroRAG_app.html` · **manual:** `p3_dashboard/manual/` (4 págs, v1.1).

## Dónde está cada pieza

| Pieza | Carpeta | Lo principal |
|---|---|---|
| **P1 · Modelo + Roadmap** (Axioma) | `p1_modelo/` | `supuestos.md` (ecuaciones, unidades, supuestos y efecto si fallan), `rastro_core.js` (código), `roadmap.md` (v0 → v3) |
| **P2 · Atlas** (Épsilon) | `p2_atlas/` | Scripts MATLAB/Octave por lámina, `figs/A1–A7`, README con cifras esperadas |
| **P3 · Dashboard + TRL** (Capital) | `p3_dashboard/` | App (Vite), `data/metricas.json`, `data/trl.json`, módulo **Control**, manual |
| **P4 · Ciencia abierta** (Ágora) | `p4_portafolio/` | Ponencia, plan de artículo, divulgación, plan de DOI y declaración de uso de IA |
| Evidencia del pitch | `DUE_DILIGENCE.md` | Cada cifra del pitch con el archivo y el comando que la reproduce |
| Reporte v1 | `reporte/` | `MS26_E11_Reporte_v1.1.0_2026-12-22.pdf` (4 págs, con lazo cerrado) |
| Condiciones del Chair (Ficha T3) | `p1_modelo/` · `fichas/` | `protocolo_gamma.md`, `lazo_cerrado.py` (FPIC, histéresis), Ficha T3 respondida; resumen en `DUE_DILIGENCE.md` §6 |
| Pitch | `pitch/` | `MS26_E11_Pitch_RastroRAG_v3.0.0.pdf` y guion |
| Datos reales | `data/` | Medición de c en 5 repos, logs de git de las 15 ventanas (`data/utilidad/`) |

## Reproducir en 5 minutos

```
npm ci              # instala (Node 20 o superior)
npm test            # 19 pruebas: verificación ×2 y cifras del pitch (T12–T14)
npm run evidencia   # control J(θ), utilidad en 15 ventanas, sensibilidad ±20 % y lazo cerrado (requiere python3 + numpy + matplotlib)
npm run build       # genera la app en p3_dashboard/dist/
```

Atlas: abrir `p2_atlas/` en MATLAB u Octave y correr `MS26_E11_ejecutar_todo` (5–10 min). Medición de c: `python3 data/medir_c.py` (requiere clonar los 5 repos).

## Qué falta (declarado como v+1)

DOI de Zenodo (cuando el autor active el repositorio) · calibrar γ con 50 preguntas en 2 repos (TRL 5, 15-mar-2027) · FPIC en v2 · sombra digital (TRL 6, 30-jun-2027). Detalle en `DUE_DILIGENCE.md` §5 y en `CHANGELOG.md`.
