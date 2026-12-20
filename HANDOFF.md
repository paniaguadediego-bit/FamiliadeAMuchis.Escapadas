# HANDOFF · FamiliadeAMuchis · Escapadas

## Estado
PWA de escapadas por Tenerife (HTML/CSS/JS puro + Firebase), publicada en GitHub Pages. Versión actual **v140**, en `main`
y en la rama de trabajo `claude/claude-md-s1-1yc1xi` (sincronizadas). Tarea en curso: **ninguna**. La última (v140, app más rápida, barra fija, filtros arriba y lagenda.org) está cerrada, probada y subida.

## Hecho en esta sesión (v112 → v137)
- **Modo sencillo, el de por defecto** (v112-v123, v131): interruptor «Activar modo completo» en el menú ⋮ y en Más
  (`[data-alternasencillo]`). Barra Planes · Mapa · Eventos · Grupo · Más; rueda grande con los 3 findes. Archivos:
  `app.js`, `finde.js`, `eventos.js`, `styles.css`, `pruebas/sencillo.js`, `pruebas/comun.js`.
- **Rendimiento de Eventos** (v114, v118, v132): fuera `content-visibility`; miniaturas propias de 160 px
  (`herramientas/miniaturas_eventos.py` → `fotos/ev/`, `data/miniaturas.json`, en `eventos.yml` y `noticias.yml`);
  la ficha no salta al abrirla (`fijarFicha`, `overflow-anchor: none`).
- **Portada** (v117-v118): saludo y 📖 palabra canaria de la semana (Academia Canaria de la Lengua):
  `palabras.js` y `herramientas/palabras_acl.py`, con 5 palabras para dic. 2026 y 52 para 2027.
- **Mapa** (v119-v120, v128, v130): «🥾 Modo pateo» y «🍷 Modo guachincheo» debajo del mapa; filtros centrados; iconos
  desde el zoom 11 sin modo.
- **Navegación** (v122): el botón atrás lleva a Planes.
- **Eventos y Teatro**:
  - semanas con franjas de degradado pegadas arriba (v124, v126, v133);
  - dibujo de categoría grande (v125);
  - pegatina con el número en ¡Nuevo! (v133);
  - foto Candlelight (v129);
  - zonas con casillas, varias a la vez (v136);
  - sin repetidos por palabra-código como «K42» (v136).
- **Más fuentes** (v134-v136) en `herramientas/noticias_aytos.py`:
  - agendas de Candelaria y El Sauzal (API «The Events Calendar») y noticias de Tacoronte;
  - noticias de La Laguna leídas desde la lista, porque cada noticia carga el texto con JavaScript;
  - el lector entiende «este fin de semana» y «hasta el N de M»;
  - filtro de trámites.
- **Catálogo** (v134): 7 sitios nuevos en los municipios más flojos (`data/sitios.json`, `data/fotos.json`).
- **Limpieza** (v137):
  - fuera 21 funciones, 9 manejadores y ~100 reglas CSS sin uso;
  - CLAUDE.md reescrito como foto del estado actual (162 líneas);
  - SIMULACION.md borrado;
  - `pruebas/revision.js` y `pruebas/v36.js` puestas al día.
- **Entorno**: el usuario autorizó en el entorno de la sesión los hosts de academiacanarialengua.org y de varios
  ayuntamientos.

## Siguiente paso exacto
Leer `IDEAS.md` y `PROGRESO.md` (cabecera) y preguntar al usuario qué quiere hacer. No queda nada a medias. Si no dice
nada concreto, proponer los pendientes de abajo por orden de impacto.

## Pendiente pedido por el usuario (20-dic): revisar la interfaz con «unslop-anything» (SIN instalarla)
Pasos que pidió, en este orden y sin tocar código hasta que apruebe: (1) `npm pack unslop-anything` en el scratchpad, extraer y leer su
instalador y scripts (qué hacen, si escriben archivos o usan red) antes de ejecutar nada; (2) no instalarla ni crear `.unslop-anything/`;
(3) leer su SKILL.md y seguir a mano «review»: stack, `scripts/detect.js … --json --platform web`, comprobar cada aviso en el código;
(4) arrancar la app y capturas a 375 y 1280 px (y modo oscuro), diciendo qué pantallas no se vieron y por qué; (5) informe: primero lo que
estorba al usar (accesibilidad, botones que parecen desactivados, textos cortados), luego lo estético, separando avisos reales de falsos
positivos; (6) maquetas antes/después inyectando CSS solo en el navegador de prueba y preguntar cuáles aplicar; (7) solo entonces cambiar
código y probar. Particularidades del repo: las de CLAUDE.md (arranque con el servidor de `pruebas/comun.js`, no tocar `vendor/`, se publica
fusionando a `main`).

## Pendiente de la v139-v140
- **lagenda.org** (hecho en v140): comprobar que `lagenda.yml` acaba en verde la primera madrugada y que `completo` pasa a true (~1-2 noches).
- Comprobar en el primer día de Actions que `eventos.yml` acaba en verde con el paso nuevo y que `completo` pasa a true.

## Decisiones abiertas (esperan al usuario)
- **Sorpréndeme y ¿Qué hay?**: ocultos desde v127 y sin acceso desde ningún sitio. ¿Se recuperan, por ejemplo en ☰ Más,
  o se quedan fuera? El código sigue en `finde.js` y `agenda.js`.
- **Foto de Candlelight** (`fotos/salas/candlelight.webp`): la dio el usuario y el repo es público. Se le avisó de que,
  si viene de la web de Candlelight o Fever, los derechos son suyos. No ha respondido.
- **Anunciados sin fecha** (v138, hecho): caja al final de Eventos. Si se cuela alguna noticia o falta un plan, afinar
  `SF_SI`/`SF_NO`/`SF_PASADO` en `eventos.js`.
- **Foto de Candlelight**: el usuario respondió «No lo sé» (6-dic). Sigue pendiente.
- **Municipios con pocos sitios**: La Guancha y San Miguel siguen con muy pocos (Wikipedia solo tiene barrios). El portal
  de datos del Cabildo devuelve una página de bloqueo y no se ha forzado.
- **Pendiente de probar en el móvil del usuario**: planes con otra persona del grupo (proponer, apuntarse, votar,
  comentar), y el botón atrás con la app instalada.

## Restricciones activas
- Todas las reglas de `CLAUDE.md`, en especial:
  - repo público: sin datos personales ni claves;
  - no inventar datos;
  - respetar robots.txt y bloqueos: no leer Santa Úrsula, Los Realejos, Granadilla, Santa Cruz, FilmAffinity,
    Tomaticket ni El Corte Inglés;
  - fotos sin EXIF.
- Cada versión:
  - subir CACHE (`sw.js`), VERSION (`app.js`) y `--css-ver` (`styles.css`), los 3 iguales;
  - actualizar PROGRESO.md y CLAUDE.md;
  - commit en `claude/claude-md-s1-1yc1xi` y fusión a `main`;
  - respuesta en español con pasos en modo avión, resumen en 5 líneas y «Para continuar escribe: Sigue».
- Al fusionar a `main` suele haber conflictos con `data/revision.json` y `data/miniaturas.json`, porque las tareas
  automáticas suben datos cada mañana. Se resuelve quedándose con la versión de la rama
  (`git checkout --theirs …`) y, si hace falta, volviendo a ejecutar `herramientas/miniaturas_eventos.py`.
- Lecciones:
  - nada de `content-visibility`;
  - en listas, solo miniaturas (nunca la foto original);
  - el interruptor del modo es `[data-alternasencillo]`, nunca `[data-sencillo]`;
  - al limpiar CSS, comparar capturas antes y después;
  - las pruebas que dependen de «este finde» pueden fallar en domingo.
- El usuario prefiere preguntas aclaratorias antes de cambios grandes y explicaciones con analogías.

## Verificación
```bash
cd /home/user/FamiliadeAMuchis.Escapadas
for f in *.js; do node --check $f; done
node pruebas/humo.js            # todas las pestañas, con y sin grupo: «Errores de página: ninguno»
for t in sencillo cultura novedades revision favoritos menu_busca senderos guachinches portada v36 grupos rueda paginas sinfecha agendas_otras filtros_arriba; do node pruebas/$t.js | grep Errores; done
grep -n "v140" app.js sw.js styles.css    # las 3 versiones iguales
gh api "repos/paniaguadediego-bit/FamiliadeAMuchis.Escapadas/actions/workflows/noticias.yml/runs?per_page=1" --jq '.workflow_runs[0].conclusion'
```
En el móvil: en ☰ Más debe poner v140. En modo avión, recorrer las pestañas y abrir eventos: no salta la ficha y no
aparecen trozos negros.
