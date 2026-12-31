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
   UNA sola subida a `main` por sesión (cada una publica la web y gasta minutos de GitHub) y ningún robot nuevo: todo va en `datos.yml`.
   Si solo se cambian documentos o pruebas, sin subir versión. Si solo se pregunta algo, se responde y ya.
10. El usuario prefiere explicaciones con analogías y preguntas aclaratorias antes de cambios grandes: pantallas nuevas, datos del
   grupo o quitar algo. Con «Sigue» se continúa lo propuesto sin volver a preguntar.

## Detalle por zonas (`.claude/rules/`, se cargan solas al abrir sus archivos; si no, leerlas ANTES de tocar esa zona)
- `catalogo.md`: campos de `sitios.json`, municipios, tipos, fuentes y fotos.
- `pantallas.md`: navegación, las cuatro habitaciones, favoritos y qué hay en cada pestaña.
- `grupo.md`: marcas, grupos, planes, Firestore y sus reglas.
- `guia.md`: la guía de uso y las personas con las que se pensó.
- `eventos.md`: agendas, avisos de ayuntamientos, cine, miniaturas, qué webs NO se leen y por qué.

## Archivos
- `index.html` · `styles.css` · `sw.js` · `manifest.json` · `icons/` (el Teide, elegido en la v175; los PNG salen de `icon.svg` y, a sangre, de `icon-maskable.svg`; `icons/cat/*.webp` = dibujos del usuario).
- Orden de carga: firebase-config, islas, festivos, avatares, nube, eventos, planes, propios, palabras, escena, finde, diario, favoritos, movimiento, nuevo, juego, casas, oficios, animales, misfotos, guia, app.
  Los anteriores a `app.js` no usan `load`/`save`/`SITIOS` al cargar, solo dentro de funciones.
- `app.js`: núcleo (pestañas y navegación, Explorar, fichas, marcas, Mapa, secciones (`secsMas`), buscador, instalar).
- `icons/compartir.png`: la tarjeta que enseña WhatsApp (`og:` de `index.html`).
- `avatares.js` + `icons/avatares.png`: 🙂 iconos de perfil en pixel art (`AVATARES`, `iconoDe`), generados por `herramientas/avatares.py`.
- `nube.js`: Firebase (Google, perfil, grupos, marcas compartidas, pestaña Grupo). `firebase-config.js`: `window.FIREBASE_CONFIG`.
- `eventos.js`: reglas de fecha, agendas automáticas, pestañas Eventos/Teatro/Cine, «Más adelante» y «Nuevo», avisos de ayuntamientos.
- `planes.js`: planes del grupo, ventana del plan, disponibilidad, bloques de días (`bloqueDe`). `finde.js`: Planes (portada), tiempo, ubicación (`pedirAqui`).
- `escena.js`: 🌄 el tiempo de hoy en pixel art (`ESCENA.pintar`, `escenaHTML`, `montarEscena`), traído de la app de casa del usuario; `finde.js` pone zonas, días por horas y finde (`viewTiempo`).
- `propios.js`: sitios del grupo (`mezclarSitios()` → `SITIOS`). `diario.js`: diario, Resumen del año (PDF por Imprimir), pasaporte.
- `festivos.js` + `data/festivos.json`: festivos (BOE) y locales (BOC). `islas.js`: islas (solo Tenerife activa) y `MUNI`.
- `favoritos.js`: 📍 tu zona (un botón y una ventana: `zonaBtnHTML`, `abrirZona`), 💛 teatros y cines, y ventana de bienvenida (`abrirBienvenida`, `esc.bienvenida` pendiente|hecha; solo móviles nuevos,
  detectados en `app.js` antes del primer `save`). `favs()`, `alternarFav` y `TEATROS` siguen en `app.js`.
- `juego.js` + `icons/finca.png`: 🥔 la finca del grupo (`viewFinca`, `tocarParcela`, `CULTIVOS`, `ADORNOS`, `VECINOS`, `FI_CHARLAS`, `fiEncargo`), dibujos de `herramientas/finca.py`; reglas en `.claude/rules/grupo.md`.
- `casas.js`: 🥔 las casas del grupo en la finca (`viewCasas`, `MUEBLES`, `caCambia`). Quién vive dónde, solo en Firestore: nunca en el repositorio.
- `oficios.js`: 🥔 pescar, recolectar, cocinar, recados y perras (`viewOficio`, `PECES`, `SILVESTRE`, `PLATOS`, `ofD`, `MUEBLES_TIENDA`).
- `animales.js`: 🥔 criar animales canarios (`ESPECIES`, `biD`, `biAhora`, `biStat`, entrenos `biEntrena`), con clases ya pensadas para los combates.
- `misfotos.js`: 📷 tu foto en un sitio, solo en el móvil (IndexedDB `esc-fotos`, `MIS_FOTOS`; nunca a Firestore ni a terceros) y en la copia.
- `guia.js`: 👣 guía para quien no conoce la app: pantallas en miniatura (`GUIA_PANT`), recorridos sobre la app de verdad (`GUIA_REC`), dudas (`GUIA_DUDAS`), invitación en Planes y enlace `#guia`.
- `movimiento.js`: entrada por el lado (`sentidoVista`), tarjetas que suben (`alAparecer`), iconos que saltan (`saltar`).
- `nuevo.js` + `nuevo.css`: 🎨 las pantallas (nació como «diseño nuevo»; único desde la v170): colores, iconos dibujados (`icN`), cartelera
  de Eventos, agenda de Planes (`agendaHTML`), Explorar (`explorarHTML`) sendero con su trazado (`senderoHTML`),
  Grupo (`grupoNuevoHTML`), secciones repartidas (`seccionesHTML`, `abrirSec`), tu cara (`loTuyoHTML`), Mapa (`mapaNuevoHTML`), portada (`portadaNuevaHTML`), Teatro (`teatroCarteles`), Cine (`cineCabNuevoHTML`) y corazones (`favFichaHTML`, `favFila`).
  Su CSS cuelga de `[data-nuevo]`, fijo en `<html>`, para ganar a `styles.css`. Letra Archivo en `fuentes/` (licencia OFL al lado). Maquetas en `IDEAS.md`.
- `palabras.js`: 📖 palabra canaria de la semana (generado). `firebase/firestore.rules` (+ `firebase.json`).
- `data/`: `sitios.json` (catálogo), `fotos.json`, `senderos.json`, `agenda*.json`, `revision.json`, `cine.json`, `miniaturas.json`.
- `fotos/`: `ev/` miniaturas de eventos (automáticas), `cines/` (ilustraciones del usuario), `portada.webp` (El Médano, la de repuesto de la portada).
- `.claude/rules/`: el detalle por zonas (abajo). `pruebas/`: Playwright (`comun.js`, `humo.js` y uno por función). `herramientas/`: lectores y generadores (abajo).
- `tareas/`, `logs/`, `ESTADO_AGENTES.md`, `pruebas/capturas/` no se suben (agentes de OpenCode, ver al final).

## Iconos (uno por significado)
🏠 Planes · 🧭 Explorar · 🗺️ Mapa · 🎟️ Eventos (pestaña y tipo de sitio) · 🎭 Teatro · 🎬 Cine · 👥 Grupo · 🌤️ tiempo.
Marcas: 🔖 Quiero ir · ✅ Visitado (dato `fuimos`) · ✖️ No · ⭐ valoración · 📝 nota · 🧸 bien con niños.
🌐 Google Maps · 🔍 buscar · ⚠️ VERIFICAR · 📚 fuente · 📤 compartir · 🗣️ versión original · 💛 favorito (🤍 no) ·
📰 aviso de ayuntamiento (y «Anunciados sin fecha») · 📖 palabra canaria · 🅱️ plan B · 💫 mejor día · 🗳️ votar fechas · 🎠 este finde · 💡 idea ·
🔎 zoom del mapa · 🕐 media jornada · 👍 puedo · 🙅 no puedo · 🎉 festivo · 🌆 víspera · 🛂 pasaporte · 🥔 la finca (juego) · 🥾 sendero, pateo y km · 🍷 guachinche · 📍 dónde está, tu zona o cerca de mí · 📅 fecha o día ·
🔗 web y entradas · 🕰️ sigue abierto · 📋 lista o programa por días · 📷 foto (la tuya, su crédito y la sección Fotos) · 🔁 circular · ⛰️ desnivel · 🏞️ orden por zona · 👣 guía · 📲 instalar · 🔑 código del grupo.
La barra y la cabecera llevan los mismos significados con iconos de trazo (`IC_NUEVO`).

## Lecciones (no repetir)
- NADA de `content-visibility` (dejaba trozos negros al desplazar en el móvil del usuario).
- Animaciones solo con transform/opacity y dentro de `prefers-reduced-motion: no-preference`.
- `overflow-anchor: none` en las listas de eventos (con franjas pegadas, el navegador desplazaba la ficha abierta).
- Foco visible (`:focus-visible` verde), botones táctiles ≥ 40 px y `aria-label` en todo campo con placeholder.
- Enlaces que escribe el grupo o llegan de fuera: siempre por `webDe` (solo http/https).
- Un atributo `hidden` no oculta si el CSS le da `display`: comprobar con `isVisible`, no con `.hidden` (el 🤍 salía en todas).
- `button` mide 100 % de ancho por defecto: en filas de botones, `width: auto` (los atajos salieron apilados en la v149). Capturar también tras el ÚLTIMO cambio de CSS.
- Degradado con borde semitransparente: `background-origin: border-box` (si no, se repite bajo el borde y sale una raya). Revisar capturas AMPLIADAS.
- Un botón puede verse y no recibir el toque (texto transparente encima, zonas táctiles ampliadas que se pisan): `pruebas/tapados.js`.
- Las vistas se repintan solas (llega algo del grupo): todo campo nuevo debe conservar lo escrito (`BORRADOR` en `planes.js`).
- Lo que se abre por enlace o buscador puede estar filtrado: `evFoco` lo enseña aparte; los enlaces se reintentan al cargar las agendas.
- Nada que se desplace en vertical dentro de la página: atrapa el dedo al bajar (la rueda que tenía Planes, queja del usuario). Lo que se desliza, de lado (`data-lado`).
- Service worker: una respuesta `opaque` puede ser un error; de Wikimedia y OSM se pide con CORS y solo se guarda si `r.ok` (`guardarSiVale`).
- La app instalada se queda abierta días: lo que dependa de la fecha se pone al día al volver (`revisarDia`, v193).
- Campos con letra ≥ 16 px (Safari hace zoom solo) y `color-scheme` según el tema: `pruebas/moviles.js` (v194).
- En iPhone, la app instalada no comparte datos con Safari, y Safari borra lo guardado tras 7 días sin usarla.
- Las clases CSS son de toda la app: antes de estrenar una, buscarla (`fi-d` era ya la fecha de Eventos y la finca la dejó sin fondo seis versiones).
- Al subir versión, mirar que cambien las 3 (el CACHE de sw.js se quedó atrás una vez).
- Ventanas y menús fijos: probarlos con letra grande y en móvil bajo (360×640); deben acabar encima de la barra (`--nav-h`) y llegar a su última opción.
- Al limpiar CSS, comparar capturas antes/después (una clase que parecía sin uso pintaba el mapa del Tiempo; en la v170, `:is(summary, .x)` se llevó las franjas).

## Pruebas y agentes
- TODAS antes de publicar: `pruebas/*.js` (menos `comun.js`), en partes en paralelo, y `python3 pruebas/lectores.py`. Un `❌` o un error es fallo.
- `node pruebas/coherencia.js`: las 3 versiones iguales, los nombres que citan estos documentos existen y toda foto tiene autor y licencia.
- `node pruebas/humo.js` (todas las pestañas, con y sin grupo falso) y uno por función (el nombre lo dice). `comun.js`: `ok(nombre, condición)` (un `false` impreso también es fallo; sin internet), `abrir`,
  `conGrupo` (Firestore falso), `conNube` (sin grupo: para crear y unirse), `tab`, `captura`.
- Agentes de OpenCode (para ahorrar; mirar antes con `opencode --version` si están instalados): `AGENTS.md` (sus reglas) y `.opencode/agents/`
  (explorador, editor, versionador, probador, investigador, vigia; ninguno hace push ni toca `vendor/`). Se lanzan con
  `herramientas/lanzar_agente.sh <agente> <tema> [modelo]` tras escribir `tareas/<agente>_<tema>.md`; revisar su entrega.
- Decisiones del usuario vigentes: un solo diseño, con «cuatro habitaciones» y un solo modo (v169; el de antes, quitado en la v170); la zona elegida se queda hasta cambiarla (v183); favoritos solo de teatros y cines (no de sitios o eventos sueltos); solo Tenerife por ahora (el esqueleto de otras islas queda en `islas.js`); avisos al
  móvil descartados por ahora; Sorpréndeme y ¿Qué hay? quitados (v149; en git); Trivial descartado.

## Forma de las respuestas

@.claude/skills/respuestas-accionables/SKILL.md

Si choca con otra regla del proyecto, manda la del proyecto. Se apaga en la sesión con «modo normal».
