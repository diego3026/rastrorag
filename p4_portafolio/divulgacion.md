# Tu asistente de código te está hablando de un código que ya no existe

*Entrada de blog · RastroRAG · E11*

Le preguntas al asistente de tu equipo cómo se llama la función que valida usuarios. Te responde con seguridad. El problema: esa función se borró hace dos semanas. No es que el asistente «alucine»: está leyendo un índice viejo.

Los asistentes que responden sobre un repositorio (los llamados RAG) no leen el código en vivo. Leen una copia indexada que se hizo en algún momento. Cada commit hace que esa copia se aleje un poco más de la realidad. A eso lo llamamos **desfase**.

La mayoría de los equipos resuelve esto con el calendario: reindexar cada noche, cada semana o después de cada versión. Funciona, pero a ciegas: a veces se reindexa sin necesidad y a veces se llega tarde.

Lo que más me interesó al modelarlo no fue el índice, sino **la gente**. La confianza de un equipo en su asistente no baja de a poco. Mientras las respuestas sean, en promedio, mejores de lo que el equipo exige, la confianza crece. Cuando el promedio cae por debajo, se apaga: el equipo simplemente deja de preguntar, y nadie avisa.

Con un modelo matemático encontré ese punto de quiebre: con los parámetros de ejemplo, el índice puede pasar como máximo unos 12 días sin reindexarse antes de que la confianza colapse. Y medí cómo cambia el código en cinco proyectos abiertos (flask, requests, fastapi, django y commons-lang): en promedio poco, pero en ráfagas. En casi la mitad de los periodos medidos, el índice se pasó de su límite antes de que llegara la reindexación del calendario.

La alternativa es reindexar por **umbral**: cuando haya cambiado una fracción de los archivos del índice (con los parámetros de ejemplo, el 25 %). Con los commits reales de fastapi y el mismo número de reindexaciones, el índice pasó 3 días desactualizado en vez de 93.

Todavía falta medir cuánto daña el desfase la calidad de las respuestas: ese es mi siguiente paso. Mientras tanto, el modelo, los datos y un tablero para jugar con las perillas están abiertos en github.com/diego3026/rastrorag.
