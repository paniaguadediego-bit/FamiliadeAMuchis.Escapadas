# FamiliadeAMuchis · Escapadas (Tenerife)

PWA para el móvil (instalable, sin conexión) para descubrir Tenerife en grupo: sitios por **municipio**, marcarlos
(🔖 Quiero ir / ✅ Visitado / ✖️ No) con ⭐ y nota, ver al momento lo que marca cada miembro del grupo, eventos de la
isla y planes de fin de semana. Aquí está lo que hace falta SIEMPRE; el detalle, en `.claude/rules/`. La historia de cada
versión, en `PROGRESO.md` (no ponerla aquí). Ideas del usuario para más adelante: `IDEAS.md` (mirarlo al empezar).

## Reglas
1. Repo PÚBLICO (GitHub Pages, vive en /FamiliadeAMuchis.Escapadas/). Nunca subir direcciones de casa, emails, teléfonos,
   cuentas de servicio ni claves privadas. La configuración web de Firebase (`FIREBASE_CONFIG`) sí va en el código (lo protegen las reglas).
2. HTML, CSS y JS puro: sin frameworks, sin CDN, sin build. Única excepción: Firebase (Auth con Google y Firestore), con su
   SDK copiado en `vendor/firebase-10.14.1/`.
3. Rutas relativas en todo; manifest con start_url "./index.html", sin id ni scope.
4. Sin conexión: todo se guarda primero en el móvil (localStorage, claves `esc.*`) y Firestore lo sube al volver la red.
5. No inventar horarios, precios, teléfonos, coordenadas, fechas ni fotos: cada dato con su fuente; lo dudoso lleva
   `verificar` (el texto de lo que hay que comprobar) y se ve como ⚠️ VERIFICAR.
6. Mobile-first, una mano, tema claro/oscuro. Un icono por significado en cada contexto (lista abajo).
7. Fuentes externas: respetar robots.txt y bloqueos. NO saltarse Cloudflare/403/certificados, NO hacerse pasar por un
   navegador. User-Agent identificable sin datos personales:
   `EscapadasCatalogo/1.0 (https://github.com/paniaguadediego-bit/FamiliadeAMuchis.Escapadas)`, con pausas entre peticiones.
8. Fotos propias o del usuario: sin EXIF. Fotos de otros: solo con licencia libre, y con `autor` y `licencia`. Nada de datos personales del usuario en peticiones a terceros.
9. Cada sesión QUE CAMBIE ALGO DE LA APP acaba con: versión subida en 3 sitios iguales (CACHE de `sw.js`, `VERSION` de `app.js`, `--css-ver` de
   `styles.css`), `PROGRESO.md` y `HANDOFF.md` al día (y este archivo o `.claude/rules/` si cambia cómo funciona algo), pruebas pasadas, commit en la rama de trabajo y fusión a `main`.
   Respuesta en español: cómo probarlo en modo avión, resumen en 5 líneas y «Para continuar escribe: Sigue».
   Si solo se cambian documentos o pruebas, sin subir versión. Si solo se pregunta algo, se responde y ya.
10. El usuario prefiere explicaciones con analogías y preguntas aclaratorias antes de cambios grandes: pantallas nuevas, datos del
   grupo o quitar algo. Con «Sigue» se continúa lo propuesto sin volver a preguntar.

## Detalle por zonas (`.claude/rules/`, se cargan solas al abrir sus archivos; si no, leerlas ANTES de tocar esa zona)
- `catalogo.md`: campos de `sitios.json`, municipios, tipos, fuentes y fotos.
- `pantallas.md`: navegación, las cuatro habitaciones, los modos del diseño de antes y qué hay en cada pestaña.
- `grupo.md`: marcas, grupos, planes, Firestore y sus reglas.
- `eventos.md`: agendas, avisos de ayuntamientos, cine, miniaturas, qué webs NO se leen y por qué.

## Archivos
- `index.html` · `styles.css` · `sw.js` · `manifest.json` · `icons/` (archipiélago; `icons/cat/*.webp` = dibujos del usuario).
- Orden de carga: firebase-config, islas, festivos, nube, eventos, planes, propios, palabras, finde, diario, favoritos, movimiento, nuevo, app.
  Los anteriores a `app.js` no usan `load`/`save`/`SITIOS` al cargar, solo dentro de funciones.
- `app.js`: núcleo (pestañas y navegación, Explorar, fichas, marcas, Mapa, secciones de Más (`secsMas`), menú ⋮, buscador, modo sencillo del diseño de antes).
- `nube.js`: Firebase (Google, perfil, grupos, marcas compartidas, pestaña Grupo). `firebase-config.js`: `window.FIREBASE_CONFIG`.
- `eventos.js`: reglas de fecha, agendas automáticas, pestañas Eventos/Teatro/Cine, ¡Nuevo!, avisos de ayuntamientos.
- `planes.js`: planes del grupo, disponibilidad, calendario, rueda de findes. `finde.js`: Planes (portada), tiempo, ubicación (`pedirAqui`).
- `propios.js`: sitios del grupo (`mezclarSitios()` → `SITIOS`). `diario.js`: diario, Resumen del año (PDF por Imprimir), pasaporte.
- `festivos.js` + `data/festivos.json`: festivos (BOE) y locales (BOC). `islas.js`: islas (solo Tenerife activa) y `MUNI`.
- `favoritos.js`: 💛 menú de favoritos con fotos y ventana de bienvenida (`abrirBienvenida`, `esc.bienvenida` pendiente|hecha; solo móviles nuevos,
  detectados en `app.js` antes del primer `save`). `favs()`, `alternarFav` y `TEATROS` siguen en `app.js`.
- `movimiento.js`: carteles de Eventos (`postersHTML`), entrada por el lado (`sentidoVista`), tarjetas que suben (`alAparecer`), iconos que saltan (`saltar`).
- `nuevo.js` + `nuevo.css`: 🎨 diseño nuevo, de serie desde la v168 (`nuevo()`, `esc.nuevo`; se puede apagar): colores, iconos dibujados (`icN`), cartelera
  de Eventos, agenda de Planes sin rueda (`agendaHTML`), Explorar (`explorarHTML`) sendero con su trazado (`senderoHTML`),
  Grupo (`grupoNuevoHTML`), secciones repartidas (`seccionesHTML`, `abrirSec`), tu cara (`loTuyoHTML`), Mapa (`mapaNuevoHTML`), portada (`portadaNuevaHTML`), Teatro (`teatroCarteles`), Cine (`cineCabNuevoHTML`) y favoritos (`loMioHTML`, `favFichaHTML`).
  Todo su CSS cuelga de `[data-nuevo]`; apagado no cambia nada. Letra Archivo en `fuentes/` (licencia OFL al lado). Maquetas en `IDEAS.md`.
- `palabras.js`: 📖 palabra canaria de la semana (generado). `firebase/firestore.rules` (+ `firebase.json`).
- `data/`: `sitios.json` (catálogo), `fotos.json`, `senderos.json`, `agenda*.json`, `revision.json`, `cine.json`, `miniaturas.json`.
- `fotos/`: `ev/` miniaturas de eventos (automáticas), `cines/` (ilustraciones del usuario), `portada.webp` (El Médano, la de repuesto de la portada).
- `.claude/rules/`: el detalle por zonas (abajo). `pruebas/`: Playwright (`comun.js`, `humo.js` y uno por función). `herramientas/`: lectores y generadores (abajo).
- `tareas/`, `logs/`, `ESTADO_AGENTES.md`, `pruebas/capturas/` no se suben (agentes de OpenCode, ver al final).

## Iconos (uno por significado)
🏠 Planes · 🧭 Explorar · 🗺️ Mapa · 🎟️ Eventos (pestaña y tipo de sitio) · 🎭 Teatro · 🎬 Cine · 👥 Grupo · ☰ Más (solo diseño de antes) · 🌤️ tiempo.
Marcas: 🔖 Quiero ir · ✅ Visitado (dato `fuimos`) · ✖️ No · ⭐ valoración · 📝 nota · 🧸 bien con niños.
🌐 Google Maps · 🔍 buscar · ⚠️ VERIFICAR · 📚 fuente · 📤 compartir · 🗣️ versión original · 💛 favorito (🤍 no) ·
📰 aviso de ayuntamiento (y «Anunciados sin fecha») · 📖 palabra canaria · 🅱️ plan B · 💫 mejor día · 🗳️ votar fechas · 🎠 finde de la rueda · 💡 idea ·
🔎 zoom del mapa · 🕐 media jornada · 👍 puedo · 🙅 no puedo · 🎉 festivo · 🌆 víspera · 🛂 pasaporte · 🥾 sendero, pateo y km · 🍷 guachinche y su modo del mapa · 📍 dónde está o cerca de mí · 📅 fecha o día ·
🌿 modo sencillo/completo · 🔗 web y entradas · 🕰️ sigue abierto · 📋 lista · 🔁 circular · ⛰️ desnivel · 🏞️ orden por zona · 🎨 diseño nuevo (interruptor).
En el diseño nuevo, la barra y la cabecera llevan los mismos significados con iconos de trazo (`IC_NUEVO`).

## Lecciones (no repetir)
- NADA de `content-visibility` (dejaba trozos negros al desplazar en el móvil del usuario).
- Animaciones solo con transform/opacity y dentro de `prefers-reduced-motion: no-preference`.
- `overflow-anchor: none` en las listas de eventos (con franjas pegadas, el navegador desplazaba la ficha abierta).
- Foco visible (`:focus-visible` verde), botones táctiles ≥ 40 px y `aria-label` en todo campo con placeholder.
- Enlaces que escribe el grupo o llegan de fuera: siempre por `webDe` (solo http/https).
- En el diseño nuevo hay UN solo modo (`sencillo()` es falso) y 4 pestañas; en el de antes, dos modos: probar lo que se toque en ambos (`eventosSencillo` va aparte): el 💛 salió sin filtrar ahí en la v143.
- Un atributo `hidden` no oculta si el CSS le da `display`: comprobar con `isVisible`, no con `.hidden` (el 🤍 salía en todas).
- `button` mide 100 % de ancho por defecto: en filas de botones, `width: auto` (los atajos salieron apilados en la v149). Capturar también tras el ÚLTIMO cambio de CSS.
- Degradado con borde semitransparente: `background-origin: border-box` (si no, se repite bajo el borde y sale una raya). Revisar capturas AMPLIADAS.
- Un botón puede verse y no recibir el toque (texto transparente encima, zonas táctiles ampliadas que se pisan): `pruebas/tapados.js`.
- Las vistas se repintan solas (llega algo del grupo): todo campo nuevo debe conservar lo escrito (`BORRADOR` en `planes.js`).
- Lo que se abre por enlace o buscador puede estar filtrado: `evFoco` lo enseña aparte; los enlaces se reintentan al cargar las agendas.
- Nada que se desplace en vertical dentro de la página: atrapa el dedo al bajar (la rueda de Planes, queja del usuario). Lo que se desliza, de lado (`data-lado`).
- Service worker: una respuesta `opaque` puede ser un error; de Wikimedia y OSM se pide con CORS y solo se guarda si `r.ok` (`guardarSiVale`).
- Al subir versión, mirar que cambien las 3 (el CACHE de sw.js se quedó atrás una vez).
- Ventanas y menús fijos: probarlos con letra grande y en móvil bajo (360×640); deben acabar encima de la barra (`--nav-h`) y llegar a su última opción.
- Al limpiar CSS, comparar capturas antes/después (una clase que parecía sin uso pintaba el mapa del Tiempo).

## Pruebas y agentes
- TODAS antes de publicar: `pruebas/*.js` (menos `comun.js`), en partes en paralelo, y `python3 pruebas/lectores.py`. Un `❌` o un error es fallo.
- `node pruebas/coherencia.js`: las 3 versiones iguales, los nombres que citan estos documentos existen y toda foto tiene autor y licencia.
- Mientras convivan los dos diseños, probar ambos: `DISENO=nuevo node pruebas/<prueba>.js` (humo, tapados, estrecho…) además de `pruebas/nuevo.js`, `nuevo_planes.js`, `nuevo_grupo.js`, `nuevo_cabecera.js`, `nuevo_cartelera.js`, `nuevo_favoritos.js` y `nuevo_habitaciones.js` (`favbtn.js` y `ojos_nuevos.js` son solo del de siempre).
- `node pruebas/humo.js` (todas las pestañas, con y sin grupo falso) y uno por función (el nombre lo dice). `comun.js`: `ok(nombre, condición)` (un `false` impreso también es fallo; sin internet), `abrir`,
  `conGrupo` (Firestore falso), `tab`, `captura`.
- Agentes de OpenCode (para ahorrar; mirar antes con `opencode --version` si están instalados): `AGENTS.md` (sus reglas) y `.opencode/agents/`
  (explorador, editor, versionador, probador, investigador, vigia; ninguno hace push ni toca `vendor/`). Se lanzan con
  `herramientas/lanzar_agente.sh <agente> <tema> [modelo]` tras escribir `tareas/<agente>_<tema>.md`; revisar su entrega.
- Decisiones del usuario vigentes: diseño nuevo de serie, con «cuatro habitaciones» y un solo modo (v169); favoritos solo de zonas, teatros y cines (no de sitios o eventos sueltos); solo Tenerife por ahora (el esqueleto de otras islas queda en `islas.js`); avisos al
  móvil descartados por ahora; Sorpréndeme y ¿Qué hay? quitados (v149; en git); Trivial descartado.
