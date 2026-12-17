# Shark Capital relámpago (ensayo) · Brújula RastroRAG v1.4.0

Guía W2-3, sección 10.2. Ensayo corrido con Claude como Shark Capital simulado el 17-dic-2026; se repite en vivo con la tríada.

## Pitch del tablero (90 s)

«Tu asistente RAG lee una copia del código que envejece con cada commit. La Brújula RastroRAG le dice al líder de ingeniería cuándo reindexar: cuando la calidad toca el umbral θ, antes de que el equipo deje de confiar. Arriba ves para quién es, qué decide y el TRL 4. En Simulación mueves θ y el ritmo de commits y ves el día en que la confianza se apaga: bajo θ = 0,501 el índice no puede pasar más de 11,8 días sin reindexarse. En Versiones comparo mi modelo con Cho y Garcia-Molina (2003), que refrescan por calendario, y lo reproduzco con error 1,3·10⁻⁷. En Políticas cargo commits reales: con el mismo número de reindexaciones, el umbral deja el índice desactualizado 1 día en flask y el calendario 17. En Métricas todo sale de un script, y la robustez de v1 está en rojo, 0,525. En Roadmap: hoy TRL 4, en marzo TRL 5 calibrando γ.»

## Tres preguntas del Shark Capital

1. «¿Quién paga por esto y cuánto le ahorra?» → Equipos que ya pagan un asistente RAG; el ahorro se mide en días con el índice desactualizado evitados (16 en flask, 90 en fastapi en 180 días) y en reindexaciones innecesarias.
2. «Tu robustez está en rojo, ¿por qué invertiría?» → Porque el rojo dice exactamente qué medir: ningún θ la sube a 0,9 sin conocer q0 y γ, y eso es el Hito 1 con fecha y criterio.
3. «¿Qué tienes en marzo que hoy no tengas?» → γ con intervalo de confianza del 95 % de ancho < 0,15 en 2 repositorios y θ_T recalculado con ese γ.

**Decisión del Shark Capital (simulado):** Contraoferta: invierte si la utilidad se repite en los 5 repositorios medidos.

## Ángel y demonio del tablero (tríada)

- **Ángel (P-ST-04, la fortaleza mejor respaldada):** la comparación umbral frente a calendario usa commits reales y el mismo número de reindexaciones, así que la diferencia (1 frente a 17 días) no es un artefacto del presupuesto.
- **Demonio (P-ST-03, el supuesto más frágil):** γ = 0,4 es supuesto y mueve θ_T, los 11,8 días y la regla del 25 %; mientras no se mida, la recomendación es un ejemplo, no una calibración.

## Tres cambios priorizados para la entrega v1 (22-dic)

1. Repetir la comparación umbral frente a calendario en django y commons-lang y mostrar los 5 repositorios en Políticas.
2. Mostrar en Métricas la región robusta de θ (barrido 0,50–0,62) y no solo el punto nominal.
3. Escribir el manual de uso del tablero y el Reporte v1 con estos resultados.
