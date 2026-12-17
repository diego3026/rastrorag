# Demo cruzada en bina · Brújula RastroRAG v1.4.0

Guía W2-3, sección 10.1. Bina vigente: **E11 + E07** (navega primero E11). Duración: 10 minutos.
Tablero: https://diego3026.github.io/rastrorag/ (o `RastroRAG_app.html` con doble clic).

## Guion para la bina (yo solo observo y anoto dónde se traba)

1. Abre el tablero y, **sin hacer clic**, dime para quién es y qué decide. (P3.1)
2. Ve a **Versiones**. Pon v0 en A y v1 en B y explica qué cambia. Luego pon la versión de la literatura. (P3.2)
3. Ve a **Literatura**. Léeme la cita completa y muéstrame dónde se ve la curva de la literatura sobre la mía. (P3.3)
4. Ve a **Métricas y pruebas**. Léeme las cuatro métricas de v1 y di cuál está en rojo y por qué. (P3.4)
5. Ve a **Roadmap TRL**. Dime en qué TRL está, con qué evidencia y cuál es el siguiente hito. (P3.5)
6. Pregunta libre: mueve el umbral θ en Simulación hasta que la confianza colapse y dime en qué valor pasa.

## Registro (llenar en vivo con E07)

| Mínimo | La bina, sin ayuda… | Sí | Con ayuda | No | Dónde se trabó |
|---|---|---|---|---|---|
| P3.1 | dice para quién es y qué decide, solo con la cabecera | | | | |
| P3.2 | cambia de versión y explica la diferencia | | | | |
| P3.3 | encuentra la cita completa y la curva superpuesta | | | | |
| P3.4 | lee las cuatro métricas y su semáforo | | | | |
| P3.5 | dice el TRL, su evidencia y el siguiente hito | | | | |

## Prueba previa automática (17-dic-2026)

`python3 scripts/demo_cruzada_auto.py`: un navegador sin ayuda encuentra P3.1 a P3.5 en pantalla (5 de 5). No reemplaza a la bina.

**Cambio que salió de la prueba previa:** la cabecera solo decía el nombre del tablero; ahora muestra «Para: líder de ingeniería…», «Decide: cuándo reindexar el índice (umbral θ)» y la insignia TRL 4, leídos de `identidad.json` y `trl.json` (v1.4.0).
