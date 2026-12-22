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
| Calibrar γ con el protocolo `p1_modelo/protocolo_gamma.md` (50 preguntas, 2 repos) | Core 2.0.0 (TRL 5) | 15-mar-2027 |
| FPIC con ráfagas reales de los 5 repos y validación dejando uno fuera (hoy: ráfagas sintéticas) | Core 2.0.0 | 15-mar-2027 |
| Ráfagas y fracción estable D∞ en el modelo | Core 2.0.0 | 15-mar-2027 |
| Sombra digital: alerta en vivo leyendo `git diff` de un equipo real | Core 3.0.0 (TRL 6) | 30-jun-2027 |
| Robustez R ≥ 0,9 (hoy 0,525, en rojo) | depende de calibrar q0 y γ | 15-mar-2027 |

## 6. Condiciones del Chair y due diligence de la Ficha T3 (§7)

| Lo que pidió el Council | Estado | Evidencia |
|---|---|---|
| Protocolo de las 50 preguntas para medir γ | **Hecho** (preregistro v1.0) | `p1_modelo/protocolo_gamma.md` |
| Histéresis en la confianza o su efecto con un barrido | **Hecho: barrido** k_h = 1; 1,5; 2; 3 | `data/lazo_cerrado.json` (`histeresis`) · `p1_modelo/lazo_cerrado.py` |
| Manual de usuario y Reporte v1 | **Hecho** | `p3_dashboard/manual/` · `reporte/` |
| DOI en Zenodo | **Pendiente** del autor | `p4_portafolio/repositorio_y_doi.md` |
| Alinear cifras lámina–tablero–repositorio | **Hecho** (tabla 6.1) | este archivo |
| Explicar θ_T = 0,501 frente a 0,57 | **Hecho** (6.2) | este archivo |
| Lazo cerrado (Ficha T3 §8) | **Hecho en el modelo**; en el tablero, tabla de resultados | `p1_modelo/lazo_cerrado.py` · `p1_modelo/figs/LC1_lazo.png` · Dashboard → Control |

### 6.1 Cifras alineadas

| Cifra | Lámina (pitch v3.0.0) | Tablero y repositorio (v1.5.0) | Valor único que vale |
|---|---|---|---|
| Robustez | 0,53 | 0,525 | **R = 0,525** (0,53 era el redondeo) |
| Versión de la app | 1.4.0 | 1.5.0 | **1.5.0** (Control M4 y evidencia, 22-dic) |
| Pruebas automáticas | 16 | 19 | **19** (T12–T14 agregadas el 21-dic) |
| «1 de cada 4 archivos» | regla del 25 % | Dmax = 0,245 con θ = 0,55 | El 25 % es el **máximo tolerable con el nivel de partida 0,55**; con el nivel recomendado 0,57 la alerta se dispara antes, al **16 % (1 de cada 6)** |
| Utilidad | 93 → 3, 17 → 1 (3 repos) | 422 → 22 (15 ventanas) | Ambas; la segunda contiene a la primera |

### 6.2 θ_T = 0,501 frente a 0,57, en una línea
**0,501 es el piso: con un nivel de alerta menor el equipo abandona el asistente; 0,57 es el punto recomendado dentro de la zona de adopción, el que da el menor costo total J aunque γ sea la mitad o el doble.** El nivel de partida 0,55 estaba apenas 0,05 por encima del piso.

### 6.3 Lazo cerrado (FPIC) · resultados
Planta v1 con la ley FPIC sobre el intervalo entre reindexaciones, τ(k) = (τ̂(k) + N·τ*)/(N + 1), con τ̂ estimado del desfase medido (ruido 10 %, retardo 1 día) y τ* = 3,56 días. Misma condición inicial, misma perturbación (ráfagas ×6 durante 4 días cada 45) y misma métrica J = pérdida + 0,5·reindexaciones/día, días 60–365.

| Estrategia | J | Reindexaciones | Días sobre el límite | ¿Se apaga la confianza? |
|---|---|---|---|---|
| Lazo abierto, cada 7 días | 0,880 | 44 | 168 | **sí** |
| Lazo abierto, cada τ* días | 0,596 | 85 | 34 | no |
| Lazo cerrado FPIC, N = 1 | 0,566 | 88 | 32 | no |
| Lazo cerrado FPIC, N = 2 | 0,577 | 88 | 34 | no |
| Lazo cerrado, umbral 0,57 sobre D medido con `git diff` | **0,535** | 108 | 13 | no |

- **Estabilidad:** punto fijo del mapa de Poincaré T* = 0,385 con pendiente λ = 0,75 (|λ| < 1): estable sin control; cualquier N ≥ 0 lo conserva.
- **Robustez:** con γ, c ±20 % y q0 −20 %, FPIC y el umbral nunca apagan la confianza; el calendario semanal la apaga con γ +20 % y c +20 %. Con saturación τ ≤ 4 días, ruido 30 % o retardo 3 días, FPIC sigue sin apagarla (J 0,576–0,608). Con q0 +20 % ningún control sirve: el equipo exige más de lo que el asistente puede dar.
- **Histéresis** (la confianza se pierde k_h veces más rápido de lo que se gana): el piso θ_T sube de 0,509 a 0,524 con k_h = 3; el nivel 0,57 no se afecta porque mantiene la calidad por encima de q0; el calendario semanal empeora de J 0,88 a 1,05. (El piso simulado, 0,509, difiere del analítico 0,501 por el intervalo mínimo de 1 día y el criterio de abandono a 365 días.)
- **Conclusión honesta:** la mejor ley es la de umbral sobre D medido con `git diff`, porque D se mide exacto. FPIC sirve cuando la reindexación solo puede programarse por intervalos (trabajos por lotes) y la medición es ruidosa: con N = 1 mejora 5 % al calendario equivalente. Se reporta también el caso en que no gana: requests, donde el calendario basta.
