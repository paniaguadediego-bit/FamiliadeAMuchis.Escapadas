# HANDOFF · FamiliadeAMuchis · Escapadas

## Estado
PWA de escapadas por Tenerife (HTML/CSS/JS puro + Firebase), publicada en GitHub Pages. Versión **v146**, en `main` y en la rama
`claude/claude-md-s1-1yc1xi`. Tarea en curso: **corregir todo lo encontrado en la auditoría** («Corrige todo lo que has encontrado»). Hecha la v145; falta la 2.ª parte (v147).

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

## Siguiente paso exacto
Hacer la **v147** (ya aprobada por el usuario):
- `agenda_auditorio.py`: el año se decide fecha a fecha y «Lohengrin» sale 21 nov 2026 → 15 nov 2027 (real: 15-21 nov 2026); corregir también el JSON.
- Webtenerife, auditorio, SensaCine y `noticias_aytos.py`: si la web falla, conservar lo anterior (hoy lo vacían y reaparece como ¡Nuevo!).
- `noticias_aytos.py`: el texto de «N fechas más» se añade después de guardar: moverlo antes.
- Repetidos entre agendas (~38 estimados, `cargarAgenda`), sin fundir eventos distintos; quitar las entradas de Pirámides de Güímar (`NO_EVENTO` y JSON).
- Horas de `cine.yml`, `eventos.yml` y `lagenda.yml`: GitHub las retrasa varias horas; adelantarlas.
- `firestore.rules`: `perfiles` solo `get`; validar `url` de `sitios`, `icono` y campos de `marcas`. Enlaces de sitios solo http/https (`fichaHTML`, `guardarPropio`).
- User-Agent exacto de la regla 7 en los lectores que llevan «Mozilla/5.0 (compatible…)» (después de las protecciones).
- Textos: «dos veces por semana», fuentes que faltan, cabecera de `noticias.yml`. Menores: `girarCines` acumula `resize`; `viewSitios` no despliega con 🧸/colecciones; `evZona` sin uso.

## Decisiones abiertas (esperan al usuario)
- **Sorpréndeme y ¿Qué hay?**: ocultos desde v127 (código en `finde.js` y `agenda.js`). ¿Se recuperan en ☰ Más o se quedan fuera?
- **Foto de Candlelight** (`fotos/salas/candlelight.webp`): repo público y derechos sin aclarar; el usuario respondió «No lo sé».
- **La Guancha y San Miguel**: muy pocos sitios. ¿Se buscan más? El portal del Cabildo está bloqueado y no se fuerza.
- **Por probar en el móvil del usuario**: planes con otra persona del grupo (proponer, apuntarse, votar, comentar) y el botón
  atrás con la app instalada.
- El «x10 más rápido» que pidió no se ha medido en su móvil: preguntarle si sigue viendo parpadeo.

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
grep -n "v144" app.js sw.js styles.css    # las 3 versiones iguales
for w in eventos lagenda noticias cine; do gh api "repos/paniaguadediego-bit/FamiliadeAMuchis.Escapadas/actions/workflows/$w.yml/runs?per_page=1" --jq '.workflow_runs[0].conclusion'; done
```
Todas deben decir «ninguno» salvo `comentarios.js` (ver «Pendiente técnico»). El 21-dic las 4 tareas automáticas acabaron en verde y lagenda.org ya está completa (58 eventos). En el móvil: ☰ Más debe poner v144.
