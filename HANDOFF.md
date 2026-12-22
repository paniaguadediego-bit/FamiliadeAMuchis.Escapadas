# HANDOFF · FamiliadeAMuchis · Escapadas

## Estado
PWA de escapadas por Tenerife (HTML/CSS/JS puro + Firebase), publicada en GitHub Pages. Versión **v160**, en `main` y en la rama
`claude/claude-md-s1-1yc1xi`. Auditoría completa y corregida.

## Hecho en esta sesión (v138 → v144; detalle en `PROGRESO.md`)
- **v138** caja «📰 Anunciados sin fecha» al final de Eventos (`eventos.js`, `pruebas/sinfecha.js`).
- **v139** tres agendas nuevas: tenerife.music, hoytenerife.app, canarias.events (`herramientas/agenda_otras.py`, `eventos.yml`).
- **v140** lagenda.org de madrugada (`herramientas/agenda_lagenda.py`, `lagenda.yml`); arranque con una sola pintada y semanas
  perezosas; barra superior a todo el ancho; filtros de fecha y zona arriba (`app.js`, `eventos.js`, `styles.css`).
- **v141** iconos de categoría bajo los filtros; también filtran ¡Nuevo!.
- **v142** revisión con unslop-anything (sin instalarla): foco verde, zonas táctiles, `aria-label`, barra inferior a 720 px en PC,
  rango del finde en domingo, colores y etiquetas (`styles.css`, `app.js`, `nube.js`, `planes.js`, `propios.js`).
- **v143** 💛/🤍 en la cabecera (`#favbtn`, `pintarFavBtn`) en vez de «Solo mis favoritos»: rueda de Planes, Eventos, ¡Nuevo!, Teatro.
- **v144** arreglo: el 💛 no filtraba Eventos en modo sencillo; pantallas de ~188 px sin nada cortado (`pruebas/estrecho.js`).

- **v145** 1.ª parte de la auditoría (detalle en `PROGRESO.md`).
- **v146** ventana de bienvenida y menú de favoritos con fotos (`favoritos.js`), pedido por el usuario.
- **v147** 2.ª parte de la auditoría: lectores, repetidos, reglas de Firestore, horas de los robots.
- **v148** arreglos tras probarla como alguien nuevo (ficha, orden de Eventos, Explorar con el Mapa dentro, buscador, bienvenida).
- **v149** atajos en Eventos (Hoy, Este finde, Cerca de mí), compartir en la ficha sencilla; fuera Sorpréndeme, ¿Qué hay? y la foto de Candlelight.
- **v150** todos los eventos con foto (lectores y `apoyoDe`), `movimiento.js` y arreglos del recorrido en grupo.
- **v151** remates visuales (esquinas de las franjas y otros), `pruebas/remates.js`.
- **v152** ventana del plan (`planVisto`), robots.txt comprobado en código (El Sauzal fuera).
- **v153** canarias.events por portada y meses (60 eventos más; cubre El Sauzal).
- **v160** fotos para 9 sitios más; los 29 que quedan sin foto no la tienen libre en Commons (no volver a buscar: pedirlas al grupo).
- **v159** portada siempre con foto (El Médano dentro de la app) y el 429 de Wikimedia ya no se guarda como foto.
- **v158** fotos de Commons para 27 sitios nuevos (con autor y licencia); Pino Gordo en su punto.
- **v157** 58 sitios de webtenerife.com en 21 municipios.
- **v156** siete sitios (La Guancha y San Miguel) y portada legible.
- **v155** botones tapados (Contraer, puntitos), textos sin asteriscos, `pruebas/tapados.js`.
- **v154** portada «de un vistazo» (`portadaHTML`, `portadaBotones`, `zonaPortada`).

## Siguiente paso exacto
La auditoría está corregida entera (v145 y v147). No hay tarea en curso: mirar `IDEAS.md` y las decisiones abiertas, y preguntar al usuario.

## Decisiones abiertas (esperan al usuario)
- **La Guancha y San Miguel**: muy pocos sitios. ¿Se buscan más? El portal del Cabildo está bloqueado y no se fuerza.
- **Por probar en el móvil del usuario**: planes con otra persona del grupo (proponer, apuntarse, votar, comentar) y el botón
  atrás con la app instalada.
- Velocidad: el usuario dice (21-12-2026) que ahora ve «menos» parpadeo; sin medir en su móvil.

## Restricciones activas
- Reglas de `CLAUDE.md`: repo público sin datos personales ni claves; no inventar datos; no tocar `vendor/`; robots.txt y bloqueos
  (no leer Tomaticket, FilmAffinity, El Corte Inglés ni los ayuntamientos de Santa Cruz, Santa Úrsula, Los Realejos y Granadilla).
- unslop-anything: no instalarla ni crear `.unslop-anything/`.
- Cada versión: 3 números iguales, `PROGRESO.md` y `CLAUDE.md` al día, pruebas, commit en la rama y fusión a `main`; respuesta en
  español con pasos en modo avión, resumen y «Para continuar escribe: Sigue».
- Probar en modo sencillo Y completo (las pruebas abren en completo salvo `abrir({ sencillo: true })`).
- Al fusionar puede haber conflictos en `data/*.json` (suben datos cada mañana): quedarse con lo de `main` y rehacer miniaturas.
- El usuario prefiere preguntas aclaratorias antes de cambios grandes y explicaciones con analogías.

## Verificación
```bash
for f in *.js; do node --check $f; done
ls pruebas/*.js | grep -v comun | xargs -P 4 -I{} sh -c 'echo "{} $(timeout 110 node {} 2>&1 | grep "Errores de p")"'
grep -n "v160" app.js sw.js styles.css    # las 3 versiones iguales
for w in eventos lagenda noticias cine; do gh api "repos/paniaguadediego-bit/FamiliadeAMuchis.Escapadas/actions/workflows/$w.yml/runs?per_page=1" --jq '.workflow_runs[0].conclusion'; done
```
Todas deben decir «ninguno». También `python3 pruebas/lectores.py`. El 21-dic las 4 tareas automáticas acabaron en verde y lagenda.org ya está completa (58 eventos). En el móvil: ☰ Más debe poner v160.
