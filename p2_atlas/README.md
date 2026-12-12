# MS26 · E11 · Atlas de Simulación Dinámica V0

Asistente RAG sobre repositorios de código: desfase del índice (D) y confianza del equipo (T)
con reindexación por umbral. **Todos los datos y parámetros son sintéticos o supuestos.**

## Cómo ejecutar

1. Descomprime la carpeta y ábrela en MATLAB como carpeta actual (R2019b o posterior, sin toolboxes).
2. Ejecuta `MS26_E11_ejecutar_todo`.
3. Espera de 5 a 10 minutos. Las figuras quedan en `figs/` y la tabla faro en `figs/A7_tabla_faro.csv`.

Probado completo desde una carpeta limpia en GNU Octave 8.4 y en MATLAB Online (2026-12-10), con las mismas
cifras. En MATLAB Online (basic) conviene correr los scripts uno por uno: la sesión corta a los 15 minutos de
cómputo continuo. Pendiente: prueba de reproducibilidad por la tríada.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `MS26_E11_ejecutar_todo.m` | Corre todo en orden |
| `MS26_E11_parametros.m` | Valores nominales (Grafo, N = 1e5) |
| `MS26_E11_Qstar.m` | Techo de calidad Q* y k* por representación y tamaño |
| `MS26_E11_analitica.m` | Umbrales analíticos: borde, transcrítica, presupuesto, punto codim 2 |
| `MS26_E11_simular.m` | Simulación híbrida con ode45 y detección de eventos |
| `MS26_E11_rejilla.m` | Barrido vectorizado de paso fijo para el plano codim 2 |
| `MS26_E11_barrido.m`, `MS26_E11_marcas.m` | Barrido con continuación y líneas analíticas |
| `MS26_E11_Atlas_A1_A2_codim1.m` | Láminas A1 (q0, suave) y A2 (theta, no suave), ida y vuelta |
| `MS26_E11_Atlas_A4_codim2.m` | Lámina A4, plano (c, theta), y pruebas contra artefactos |
| `MS26_E11_Atlas_A5_galeria.m` | Lámina A5, series de tiempo de 4 regímenes |
| `MS26_E11_Atlas_A7_faro.m` | Lámina A7, tabla por representación y tamaño |
| `MS26_E11_techo_calidad.m` | Submodelo estático que calibra Q* (genera sus propios datos sintéticos) |

## Resultados esperados (para comprobar tu corrida)

- theta_B = 0.3659, theta_T = 0.5009, theta_P(0.05) = 0.5979, punto codim 2 en c = 0.592/día.
- Error relativo del período numérico frente al analítico: 6.4e-05.
- Plano codim 2: 97.4 % de coincidencia con las regiones analíticas; 99.9 % igual con dt/2.
