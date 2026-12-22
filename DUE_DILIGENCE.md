# Due diligence W3-3 · MS26_E11 · RastroRAG

Paquete **MS26_E11_v1.1.0** · Modelo **RastroRAG-Core 1.0.0** · App **Brújula RastroRAG 1.5.0** · TRL 4 · 22-dic-2026

Cada cifra del pitch (v3.0.0, 19-dic-2026) con el archivo y el comando que la reproducen. Todo se comprueba desde una carpeta limpia con:

```
npm ci
npm test            # 19 pruebas; T12–T14 recalculan las cifras del pitch
npm run evidencia   # vuelve a escribir control_J, utilidad_15 y sensibilidad_20
npm run metricas    # vuelve a escribir p3_dashboard/data/metricas.json
```

## 1. Cifras del pitch → evidencia

| Lámina | Cifra | Valor reproducido | Dónde se reproduce |
|---|---|---|---|
| 3 | Pedido 50 HMP por el 15 % (3,3 HMP por cada 1 %) con TRL 4 | TRL 4 con evidencia por nivel | `p3_dashboard/data/trl.json` · Dashboard → Roadmap |
| 4 | Ecuaciones del modelo v1 | 4 ecuaciones + reindexación | `p1_modelo/supuestos.md` · `p1_modelo/rastro_core.js` |
| 5 | 7 de 15 ventanas con ráfagas; γ = 0,4 y q0 = 0,55 supuestos | 7/15 | `data/medicion_c.json` · `scripts/calcular_metricas.mjs` (`ventanas_tarde`) |
| 5 | Supuestos probados con ±20 % | 14 casos, cambia en 3 | `data/sensibilidad_20.json` · `node scripts/sensibilidad_20.mjs` |
| 6 | Trazabilidad ecuación → código | `Q()` línea 58, `fT()` 59, `Dmax()` 60, `simular()` 117, `analitica()` 150 | `p1_modelo/rastro_core.js` · README (mapa) |
| 6 | 16 pruebas automáticas | **19** (se agregaron T12–T14 después de la Feria) | `npm test` · GitHub Actions `ci.yml` |
| 7 | Versiones v0 → v3, semver | core 1.0.0 · app 1.5.0 | `p1_modelo/roadmap.md` · `CHANGELOG.md` |
| 8 | 12 días máximos; θ_T = 0,501 | Pmax = 11,84 días; θ_T = 0,5009 | Prueba **T14** · `R.analitica()` · Atlas README |
| 9 | Mapa de zonas, punto codim 2 | c* = 0,592/día | `p2_atlas/MS26_E11_Atlas_A4_codim2.m` → `figs/A4_codim2_c_theta.png` |
| 10 | Error analítico frente a numérico 4·10⁻⁹ | 4,017·10⁻⁹ | `p3_dashboard/data/metricas.json` (`v1.error`) |
| 10 | Reproducción de Cho y Garcia-Molina (2003) 1,3·10⁻⁷ | 1,302·10⁻⁷ | `metricas.json` (`lit-ChoGarciaMolina-2003.error`) · prueba T11 |
| 10 | Mapa 97,4 % igual a lo analítico; 99,9 % con paso a la mitad; ida y vuelta | 97,4 % · 99,9 % | `p2_atlas/README.md` · `MS26_E11_Atlas_A1_A2_codim1.m` (ida y vuelta) · `MS26_E11_Atlas_A4_codim2.m` (dt/2) |
| 11 | 7 de 15 periodos en que actualizar cada semana llegó tarde | 7/15 | `metricas.json` (`v1.utilidad.ventanas_tarde`) |
| 13 | fastapi 93 → 3 y flask 17 → 1 días con respuestas viejas, mismo n.º de reindexaciones | 93 → 3 · 17 → 1 | Prueba **T12** · `data/utilidad/` · Dashboard → Políticas |
| 13 | requests 0 frente a 0 | 0 → 0 (ventana 2025-06-01) | `data/utilidad_15.json` |
| 14 | Nivel de alerta 0,57, 21 % menos costo total | J 0,610 → 0,482 (−21 %) | Prueba **T14** · `data/control_J.json` · Dashboard → Control |
| 15 | Error 4·10⁻⁹, 1,5 ms, robustez 0,53, 16 días evitados en flask | 4,0·10⁻⁹ · t95 1,47 ms · R = 0,525 · 16 | `metricas.json` |
| 16 | MIT, README, CITATION.cff | presentes | raíz del repositorio |
| 16 | DOI de Zenodo | **pendiente**: requiere que el autor active el repositorio en Zenodo | `p4_portafolio/repositorio_y_doi.md` |
| 17 | Qué decidí yo y qué delegué a la IA | declaración completa | `p4_portafolio/declaracion_IA.md` · Dashboard → Ciencia abierta |

## 2. Lo que se agregó después de la Feria (y amplía el pitch)

- **Utilidad en las 15 ventanas** (5 repos × 3 fechas, 180 días cada una, mismo número de reindexaciones): calendario **422** días sobre el límite, umbral **22**. El umbral gana en 9, empata en 6 y no pierde en ninguna. Empatan en 0 las ventanas donde el índice nunca alcanza el límite (las tres de django, por ejemplo): ahí el calendario basta. `data/utilidad_15.json`, prueba T13.
- **Sensibilidad ±20 %** uno a la vez: la conclusión «el equipo adopta con θ = 0,55» cambia solo con q0 +20 %, Q* −20 % o θ −20 %. γ no la cambia, pero mueve los días máximos entre 9,5 y 15,7. `data/sensibilidad_20.json`, Dashboard → Métricas.
- **Módulo Control (M4)** en el Dashboard: curva J(θ) para γ = 0,2; 0,4 y 0,8, caso base frente a intervención y regla robusta.

## 3. Verificación frente a validación

| | Pregunta | Estado | Evidencia |
|---|---|---|---|
| **Verificación** | ¿Resuelvo bien las ecuaciones? | Hecha ×2 | Analítica vs numérica 4·10⁻⁹; reproducción de la literatura 1,3·10⁻⁷; paso a la mitad, ida y vuelta, 3 condiciones iniciales; MATLAB y Octave con las mismas cifras |
| **Validación de la dinámica del código** | ¿El código cambia como dice el modelo? | Parcial | c medido en 5 repos reales; el supuesto de tasa constante falla en parte (ráfagas, 7 de 15) y se declara en S1 |
| **Validación de la utilidad** | ¿La regla de umbral ayuda con commits reales? | Hecha con un proxy | 422 → 22 días sobre el límite en 15 ventanas; el proxy son días con más del 25 % de archivos desactualizados, no respuestas medidas |
| **Validación de la confianza** | ¿El equipo pierde confianza como dice el modelo? | **No hecha** | γ, q0, a, b son supuestos. Es el Hito 1 (TRL 5, 15-mar-2027) |

## 4. TRL con prueba

| Nivel | Evidencia enlazada |
|---|---|
| TRL 3 | `tests/verificacion.test.js` (T2–T6) · `p2_atlas/figs/A1–A7` |
| TRL 4 | Versión externa `lit-ChoGarciaMolina-2003` con prueba T11 · `metricas.json` · utilidad en 15 ventanas reales |
| TRL 5 (parcial) | c medido en 5 repos; γ sin calibrar → hito |

## 5. Pendientes declarados como v+1, con fecha

| Pendiente | Versión | Fecha |
|---|---|---|
| DOI de Zenodo del release v1.0.0 | Paquete v1.1.1 | en cuanto el autor active Zenodo |
| Calibrar γ con un índice congelado y 50 preguntas con respuesta conocida en 2 repos | Core 2.0.0 (TRL 5) | 15-mar-2027 |
| Control FPIC sobre el intervalo entre reindexaciones, comparado con la regla de umbral | Core 2.0.0 | 15-mar-2027 |
| Ráfagas y fracción estable D∞ en el modelo | Core 2.0.0 | 15-mar-2027 |
| Sombra digital: alerta en vivo leyendo `git diff` de un equipo real | Core 3.0.0 (TRL 6) | 30-jun-2027 |
| Robustez R ≥ 0,9 (hoy 0,525, en rojo) | depende de calibrar q0 y γ | 15-mar-2027 |
