# HANDOFF · FamiliadeAMuchis · Escapadas

## Estado
PWA de escapadas por Tenerife (HTML/CSS/JS puro + Firebase), publicada en GitHub Pages. Versión **v174**, en `main` y en la rama
`claude/claude-md-s1-1yc1xi`. Un solo diseño y un solo modo.

## Últimas versiones (todas, con detalle, en `PROGRESO.md`)
- **v174** al añadir un sitio o evento, el municipio sale de la ubicación (antes, «Adeje» de entrada); si lo eliges tú, manda el tuyo.
- **v173** el formulario de añadir se abre siempre a la vista y no desaparece al cambiar entre sitio y evento (`verFormPropio`).
- **v172** el formulario dice «evento» cuando lo es; la guagua de El Sauzal al Socorro, con su nombre (no era un duplicado).
- **v171** 📷 tu foto en un sitio, solo en tu móvil (`misfotos.js`, `pruebas/fotos_mias.js`); va en la copia.
- **v170** 🧹 quitado del todo el diseño de antes (sigue en git, v169); lo que se ve no cambia.
- **v169** 🎨 «cuatro habitaciones» y un solo modo en el diseño nuevo; al tocar un día en Planes, solo ese (`pruebas/nuevo_habitaciones.js`).
- **v168** 🎨 diseño nuevo de serie; lo tuyo de entrada, «Otra zona» por un día y tarjeta que pide favoritos; repaso con letra grande (`pruebas/letra_grande.js`).
- **v167** el menú de la cabecera no pasa por debajo de la barra (letra grande, móviles bajos).
- **v166** 🎨 portada en mosaico, Teatro en carteles, Cine sin ruleta y franjas lisas en el diseño nuevo.
- **v165** 🎨 cabecera (🔍 y tu cara) y favoritos («Todo | Mis favoritos» y botón en la ficha) del diseño nuevo.
- **v164** 🎨 diseño nuevo, parte 3: Grupo, Más y Mapa.
- **v163** 🎨 diseño nuevo, parte 2: agenda de Planes sin rueda, Explorar y ficha de sendero.
- **v162** 🎨 diseño nuevo a prueba (apagado de serie): `nuevo.js`, `nuevo.css`, cartelera de Eventos.
- **v161** `CLAUDE.md` revisado y repartido en `.claude/rules/`; `pruebas/coherencia.js`; autor y licencia en todas las fotos.
- **v160** fotos para 9 sitios más; los 29 que quedan sin foto no la tienen libre en Commons (no volver a buscar: pedirlas al grupo).
- **v159** portada siempre con foto (El Médano dentro de la app) y el 429 de Wikimedia ya no se guarda como foto.
- **v158** fotos de Commons para 27 sitios nuevos (con autor y licencia); Pino Gordo en su punto.
- **v157** 58 sitios de webtenerife.com en 21 municipios.
- **v156** siete sitios (La Guancha y San Miguel) y portada legible.
- **v155** botones tapados (Contraer, puntitos), textos sin asteriscos, `pruebas/tapados.js`.
- **v154** portada «de un vistazo» (`portadaHTML`, `portadaBotones`, `zonaPortada`).
- **v153** canarias.events por portada y meses (60 eventos más; cubre El Sauzal).

## Siguiente paso
Esperar su opinión de las fotos propias (v171) en el móvil. Sin decidir: que las vea también el grupo (habría que subirlas a la nube; preguntar antes).
Hay 29 sitios sin foto libre: ya se les puede poner la propia.

## Por probar en el móvil del usuario
- Poner una foto con la cámara y desde la galería (en las pruebas, solo con archivos simulados).
- Planes con otra persona del grupo (proponer, apuntarse, votar, comentar) y el botón atrás con la app instalada.
- Parpadeo: el usuario dijo (21-12-2026) que ve «menos»; sin medir en su móvil.

## Restricciones activas (además de las reglas de `CLAUDE.md`)
- Webs que NO se leen y por qué: `.claude/rules/eventos.md`.
- unslop-anything: no instalarla ni crear `.unslop-anything/`.
- Al fusionar puede haber conflictos en `data/*.json` (suben datos cada mañana): quedarse con lo de `main` y rehacer miniaturas.
- Wikimedia: el buscador se satura; ir por categorías, con pausas y respetando `Retry-After`. Fotos solo desde `thumb.wikimedia.org`.

## Verificación
```bash
node pruebas/coherencia.js            # versiones, documentos y datos (1 segundo)
ls pruebas/*.js | grep -v comun | xargs -P 4 -I{} sh -c 'timeout 110 node {} >/tmp/s.$$ 2>&1 && echo "ok {}" || { echo "MAL {}"; grep "❌" /tmp/s.$$; }'
python3 pruebas/lectores.py | tail -1 # «Todo bien»
for w in eventos lagenda noticias cine; do gh api "repos/paniaguadediego-bit/FamiliadeAMuchis.Escapadas/actions/workflows/$w.yml/runs?per_page=1" --jq '.workflow_runs[0].conclusion'; done
```
En el móvil: tu botón de arriba a la derecha, abajo del todo, debe poner v174.
