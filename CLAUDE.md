# FamiliadeAMuchis · Escapadas (Tenerife)

PWA para el móvil (instalable, sin conexión) para descubrir Tenerife en grupo: sitios por **municipio**, marcarlos
(🔖 Quiero ir / ✅ Visitado / ✖️ No) con ⭐ y nota, ver al momento lo que marca cada miembro del grupo, eventos de la
isla y planes de fin de semana. Este archivo describe **cómo es la app ahora**; la historia de cada versión está en
`PROGRESO.md` (y en git). Ideas del usuario para más adelante: `IDEAS.md` (mirarlo al empezar).

## Reglas
1. Repo PÚBLICO (GitHub Pages, vive en /FamiliadeAMuchis.Escapadas/). Nunca subir direcciones de casa, emails, teléfonos,
   cuentas de servicio ni claves privadas. El `firebaseConfig` de la app web sí va en el código (lo protegen las reglas).
2. HTML, CSS y JS puro: sin frameworks, sin CDN, sin build. Única excepción: Firebase (Auth con Google y Firestore), con su
   SDK copiado en `vendor/firebase-10.14.1/`.
3. Rutas relativas en todo; manifest con start_url "./index.html", sin id ni scope.
4. Sin conexión: todo se guarda primero en el móvil (localStorage, claves `esc.*`) y Firestore lo sube al volver la red.
5. No inventar horarios, precios, teléfonos, coordenadas, fechas ni fotos: cada dato con su fuente; lo dudoso lleva
   `verificar` (true o el texto de lo que hay que comprobar) y se ve como ⚠️ VERIFICAR.
6. Mobile-first, una mano, tema claro/oscuro. Un icono por significado (lista abajo).
7. Fuentes externas: respetar robots.txt y bloqueos. NO saltarse Cloudflare/403/certificados, NO hacerse pasar por un
   navegador. User-Agent identificable sin datos personales:
   `EscapadasCatalogo/1.0 (https://github.com/paniaguadediego-bit/FamiliadeAMuchis.Escapadas)`, con pausas entre peticiones.
8. Fotos propias o del usuario: sin EXIF. Nada de datos personales del usuario en peticiones a terceros.
9. Cada sesión acaba con: versión subida en 3 sitios iguales (CACHE de `sw.js`, `VERSION` de `app.js`, `--css-ver` de
   `styles.css`), `PROGRESO.md` y este archivo al día, pruebas pasadas, commit en la rama de trabajo y fusión a `main`.
   Respuesta en español: cómo probarlo en modo avión, resumen en 5 líneas y «Para continuar escribe: Sigue».
10. El usuario prefiere preguntas aclaratorias antes de cambios grandes y explicaciones con analogías.

## Archivos
- `index.html` · `styles.css` · `sw.js` · `manifest.json` · `icons/` (archipiélago; `icons/cat/*.webp` = dibujos del usuario).
- Orden de carga: firebase-config, islas, festivos, nube, eventos, planes, propios, palabras, finde, diario, favoritos, movimiento, app.
  Los anteriores a `app.js` no usan `load`/`save`/`SITIOS` al cargar, solo dentro de funciones.
- `app.js`: núcleo (pestañas y navegación, Explorar, fichas, marcas, Mapa, Más, menú ⋮, buscador, modo sencillo).
- `nube.js`: Firebase (Google, perfil, grupos, marcas compartidas, pestaña Grupo). `firebase-config.js`: `window.FIREBASE_CONFIG`.
- `eventos.js`: reglas de fecha, agendas automáticas, pestañas Eventos/Teatro/Cine, ¡Nuevo!, avisos de ayuntamientos.
- `planes.js`: planes del grupo, disponibilidad, calendario, rueda de findes. `finde.js`: Planes (portada), tiempo, ubicación (`pedirAqui`).
- `propios.js`: sitios del grupo (`mezclarSitios()` → `SITIOS`). `diario.js`: diario, Resumen del año (PDF por Imprimir), pasaporte.
- `festivos.js` + `data/festivos.json`: festivos (BOE) y locales (BOC). `islas.js`: islas (solo Tenerife activa) y `MUNI`.
- `favoritos.js`: 💛 menú de favoritos con fotos y ventana de bienvenida (`abrirBienvenida`, `esc.bienvenida` pendiente|hecha; solo móviles nuevos,
  detectados en `app.js` antes del primer `save`). `favs()`, `alternarFav` y `TEATROS` siguen en `app.js`.
- `movimiento.js` (v150): carteles de Eventos (`postersHTML`), entrada por el lado (`sentidoVista`), tarjetas que suben (`alAparecer`), iconos que saltan (`saltar`).
- `palabras.js`: 📖 palabra canaria de la semana (generado). `firebase/firestore.rules` (+ `firebase.json`).
- `data/`: `sitios.json` (catálogo), `fotos.json`, `senderos.json`, `agenda*.json`, `revision.json`, `cine.json`, `miniaturas.json`.
- `fotos/`: `ev/` miniaturas de eventos (automáticas), `cines/` (ilustraciones del usuario), `portada.webp` (El Médano, la de repuesto de la portada, v159).
- `pruebas/`: Playwright (`comun.js`, `humo.js` y uno por función). `herramientas/`: lectores y generadores (abajo).
- `tareas/`, `logs/`, `ESTADO_AGENTES.md`, `pruebas/capturas/` no se suben (agentes de OpenCode, ver al final).

## Datos del catálogo (`data/sitios.json`)
`{id, municipio, nombre, tipo, lat, lon, desc, fuente, url, verificar?, duracion?, dificultad?, acceso?, ninos?, destacado?,
cuando?, cuandoTxt?, km?, desnivel?, circular?}`, un objeto por línea.
- `id` corto, sin tildes, ESTABLE (las marcas van por id). `municipio`: uno de los 31. `desc`: redacción propia, 1-3 frases.
- Tipos: `sendero` 🥾, `playa` 🏖️, `mirador` 👀, `pueblo` 🏘️, `museo` 🏛️, `naturaleza` 🌳, `guachinche` 🍷, `restaurante` 🍽️,
  `evento` 🎟️, `curioso` ✨.
- Municipios (31): Adeje, Arafo, Arico, Arona, Buenavista del Norte, Candelaria, El Rosario, El Sauzal, El Tanque, Fasnia,
  Garachico, Granadilla de Abona, Guía de Isora, Güímar, Icod de los Vinos, La Guancha, La Matanza de Acentejo, La Orotava,
  La Victoria de Acentejo, Los Realejos, Los Silos, Puerto de la Cruz, San Cristóbal de La Laguna, San Juan de la Rambla,
  San Miguel de Abona, Santa Cruz de Tenerife, Santa Úrsula, Santiago del Teide, Tacoronte, Tegueste, Vilaflor de Chasna.
- Fuente principal: Wikipedia en español (geosearch + intro; coordenadas y municipio del artículo; 429 → pausas).
  Senderos: «Itinerarios de la isla» del Cabildo (`senderos_cabildo.py`, ids `sen-<matrícula>`; datos del CSV, línea del
  GeoJSON) → trazados en `senderos.json`. Guachinches: censo del Cabildo (`guachinches_cabildo.py`, ids `gua-`, solo nombre,
  municipio y coordenadas, VERIFICAR). Fiestas patronales: día festivo local del BOC (`fiestas_boc.py`, ids `fiesta-`).
  Donde Wikipedia no llega: fichas de webtenerife.com (`…/municipios/<x>/lugares-interes/`, en su sitemap; coordenadas en `/api/custom/Map/MapGetItemLocation?id=`),
  sin copiar sus fotos (v156). Restaurantes y lo que falte: los añade el grupo. El portal de datos del Cabildo devuelve ahora una página de bloqueo.
- Senderos que están en Wikipedia y en el Cabildo: `UNIDOS` en `app.js` (se enseña uno, con las marcas de los dos); no borrar del JSON.
- Fotos (`data/fotos.json` = `{id: {src 960px, archivo, autor?, licencia?}}`): foto principal del artículo (Commons) o, si no hay, de las
  categorías de Commons (`categorymembers` del municipio: el buscador se satura; autor y licencia obligatorios y mirarlas antes, v158), sin banderas, escudos,
  logos ni mapas; miniatura = 330px. Sin foto → icono o banner de color, nunca inventada.
- Eventos con regla de fecha `cuando` (de la fuente, literal): `fija` {mes, dia, dias} · `pascua` {desde, hasta} · `semana`
  {mes, dow, n} · `fechas` {lista}. `destacado: true` = los grandes (Carnaval, Corpus de La Orotava, Romería del Socorro…).

## Iconos (uno por significado)
🏠 Planes · 🧭 Explorar · 🗺️ Mapa · 🎟️ Eventos · 🎭 Teatro · 🎬 Cine · 👥 Grupo · ☰ Más · 🌤️ tiempo.
Marcas: 🔖 Quiero ir · ✅ Visitado (dato `fuimos`) · ✖️ No · ⭐ valoración · 📝 nota · 🧸 bien con niños.
🌐 Google Maps · 🔍 buscar · ⚠️ VERIFICAR · 📚 fuente · 📤 compartir · 🗣️ versión original · 💛 favorito (🤍 no) ·
📰 aviso de ayuntamiento (y «Anunciados sin fecha») · 📖 palabra canaria · 🅱️ plan B · 💫 mejor día · 🗳️ votar fechas · 🎠 finde de la rueda · 💡 idea ·
🔎 zoom del mapa · 🕐 media jornada · 👍 puedo · 🙅 no puedo · 🎉 festivo · 🌆 víspera · 🛂 pasaporte · 🥾/🍷 modos del mapa ·
🌿 modo sencillo/completo · 🔗 web y entradas · 🕰️ sigue abierto · 📋 lista · 🔁 circular · ⛰️ desnivel · 🏞️ orden por zona.

## Navegación y modos
- Vistas internas: `finde` (Planes), `sitios` (Explorar), `mapa`, `eventos`, `cultura` (Teatro o Cine según `culSec`),
  `tiempo`, `grupo`, `mas`. `ir(t)` (`'explorar'` → sitios; `'cine'|'teatro'` → cultura) y `pestañaDe(t)` marca la de abajo.
- **Modo sencillo, el de por defecto** (`sencillo()` = `esc.sencillo !== false`, `data-sencillo` en <html>). Interruptor
  «Activar modo completo» (`sencilloHTML()`, `[data-alternasencillo]`; NUNCA `[data-sencillo]`, que es el atributo de <html>)
  en el menú ⋮ y en Más. Sencillo: barra Planes · Explorar · Eventos · Grupo · Más (`TABS_SENCILLO`; el Mapa, dentro de Explorar con
  📋 Lista / 🗺️ Mapa, `listaMapaHTML`, v148); Teatro, Cine y Tiempo desde Más; Planes = portada + rueda + «📅 Próximos planes» (`proximosPlanesHTML`: los que no caen en los 3 findes); fichas solo con foto, descripción, lugar, marcas y los botones de web y cómo llegar; Eventos sin ¡Nuevo!, dibujos ni
  filtros (`eventosSencillo`). Completo: 8 pestañas (`TABS`). Las pruebas abren en completo (`abrir({ sencillo: true })`).
- Botón atrás: desde cualquier pestaña vuelve a Planes (`history.pushState({escTab:1})` al salir de Planes; `popstate`).
  No añadir más entradas de historial. Enlaces `#f=<id>` (ficha) y `#d=AAAA-MM-DD` (día del calendario): `abrirEnlace()`.
- Arranque (`app.js`): agendas y avisos se cargan a la vez y se pintan una vez (`AGENDAS_LISTAS`); lo demás con `renderPronto`.
  `main` mide 720 px centrado (NO `main, .card {max-width:100%}`); la barra de arriba cubre todo el ancho.
- Cabecera: `#yo` (icono del grupo + tu emoji, abre el menú) · 🔍 buscador de todo (`abrirBusca`) · 💛/🤍 filtro de favoritos (solo Planes/Eventos/Teatro) · ⋮ menú (`menuHTML`:
  perfil, grupos, modo, tema 🌓☀️🌙, letra). El menú y los desplegables se cierran al tocar fuera o al desplazar.
- Letra (`esc.letra`: compacta 14,5 px por defecto, normal, grande; `data-letra`): todo en `rem`.
- `confirmar({…})` en vez de `confirm()`.

## Pestañas
- **Planes** (`viewFindeS5`): portada «de un vistazo» (v154, elegida por el usuario: pase de fotos que al tocarlas abren su ficha, fecha, tiempo de
  la zona favorita con `zonaPortada`, y tres botones: hoy, este finde, próximo plan; cuentan con `listaSencillo`, igual que Eventos; fotos de una en una y solo ya cargadas, `pfPide`/`pfPon`, con `PF_BASE` de repuesto, v159) → 📖 palabra canaria (`palabraHTML`) → rueda de findes en 3 páginas (este, el que
  viene, en 2 semanas; `paginadorFindes`, `girarRuedas`) → calendario (solo con grupo). En sencillo la rueda ocupa el alto
  libre (`--rh`). Palabras: `palabras.js` (cada una con su `lunes`; dic. 2026 + 52 de 2027, luego se repiten), generado por
  `herramientas/palabras_acl.py` (lista y orden en el propio script).
- **Explorar** (`viewSitios`): por municipio (banners con «N ✅ · total» sin eventos ni senderos, `cuentaTicks`), por zona u
  otros órdenes; tipos en una fila y más filtros plegados (marcas, grupo, 🧸, colecciones 🌧️/💦).
- **Fichas** (`fichaHTML`): marcas arriba; ⭐/🧸/nota solo con marca; caritas del grupo; planes; pie con fuente, 🌐, 📤, 🗺️.
  Eventos: hojita de fecha (`hojaHTML`), dibujo de categoría en la esquina (`.cat-esquina`, `catSello`), foto de la sala de
  fondo (`salaFoto`: Leal, Guimerá, Auditorio; Candlelight, un degradado `velas`). Al abrir una ficha no debe saltar (`fijarFicha`).
  (v148) `irHTML`: «🔗 Web y entradas» / «📚 Más información» y «🌐 Cómo llegar», con texto (y 📤 Compartir en sencillo, v149); `verificarHTML`: frase entera.
- **Mapa** (propio, sin librerías; calles de OSM con conexión): zoom 9-16 (`MPZ`), puntitos y desde el zoom 11 iconos (12 en
  los modos, `mpzIconos`). Filtros de tipo centrados arriba; debajo del mapa «🥾 Modo pateo» y «🍷 Modo guachincheo»
  (`MP_MODOS`, `mpModo`): con modo solo ese tipo (pateo con trazados); sin modo, el resto. Panel «📍 Municipios».
- **Eventos / Teatro / Cine**: arriba del todo, fechas (`RANGOS`; Teatro `esc.culrango`) y zonas (`filtrosArribaHTML`) y, solo en Eventos, justo debajo los iconos de
  categoría; todos filtran también ¡Nuevo!; semanas plegadas perezosas (`semHTML`/`llenarSem`: las fichas se crean al abrir); categorías con dibujos (`CAT_EV`, `CAT_IMG`; cine y teatro van aparte, `CULTURA`), rango
  (`RANGOS`, por defecto 2 meses), zonas con casillas (varias, `evZonas`), plegar/desplegar. «Solo mis favoritos» ya no está en la lista: es el botón 💛/🤍 de la cabecera (`#favbtn`, `pintarFavBtn`, solo en Planes, Eventos y Teatro) y filtra también la rueda y ¡Nuevo!.
  (v149) En sencillo, arriba: 📅 Hoy · 🎠 Este finde · 📍 Cerca de mí (`atajosHTML`, `evVer`, `evCerca`, 15 km; no se guardan).
  (v148) Dentro de cada semana, por días (`porDiasHTML`); lo ya abierto que dura > 4 días, en «🕰️ También sigue abierto»
  (`sigueAbierto`, `sigueHTML`; en la rueda, una tarjeta final `data-versiguen`).
  Semanas en franjas de color con degradado (`.sem-hoy`, `.sem-0`…`.sem-4`) pegadas arriba al desplazar (`--cab-h`); se
  abre por defecto la de este finde. «¡Nuevo!» (`novedadesHTML`, Eventos y Teatro, nunca Cine): anunciado en los últimos 7
  días y que empieza dentro de ≥ 3 días, con pegatina del número; abierto, enmarcado y con el banner pegado.
  Cine: cartelera diaria de SensaCine con rueda de cines, VOSE, sinopsis y notas.
- **Grupo** (`nube.js`): miembros, pasaporte 🛂, con ganas de ir, código para invitar, ajustes (icono del grupo, salir).
- **Más**: interruptor de modo, Tiempo/Explorar/Teatro/Cine (según modo), favoritos (municipios, áreas, cines, teatros:
  solo aquí se marcan; no reordenan nada), festivos, diario, resumen, fotos sin conexión, copia de marcas, borrar.
- **Tiempo** (`viewTiempo`): Open-Meteo, 6 zonas (`ZONAS`: Oeste, Sur, Este, La Laguna, Norte, Teide; cada una con su
  `lugar`), 16 días; mapa del día y tabla del finde. Caché `esc.tiempo16` (cada 3 h como mucho).

## Marcas y grupo (Firebase)
- Marcas en el móvil: `esc.marcas` = `{id: {estado quiero|fuimos|no, estrellas 0-5, nota, fecha, actualizado, ninos?}}`.
  En el grupo: `grupos/{gid}/marcas/{uid}_{id}`. Quitar = subirla vacía, nunca borrar el documento (`esc.borradas`).
  Al conectar gana lo más reciente (`sincronizarMias`). Las de todos por `onSnapshot` → `NUBE.marcasGrupo`.
- Firestore: `perfiles/{uid}` {nombre, emoji, color} · `grupos/{gid}` {nombre, codigoInvitacion, miembros, creadoPor, creado,
  icono} (el id ES el código de 8 caracteres de `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`; uno se añade a sí mismo) ·
  subcolecciones `marcas`, `planes` {sitioId, destino, fecha, hasta, nota, propone, apuntados, planB, opciones, votos},
  `disponibilidad/{uid}` {si, no: claves 'AAAA-MM-DD' o 'AAAA-MM-DDT' (tarde)}, `comentarios` {planId, uid, texto ≤300},
  `sitios` (del grupo; solo el autor edita), `revision`. Varios grupos: `NUBE.misGrupos`, `cambiarGrupo`, `esc.grupo`.
- Entrada con Google por `signInWithPopup` (el redirect falla en la PWA instalada). `grupoEsperado()` evita parpadeos.
- Reglas en `firebase/firestore.rules`: las publica GitHub Actions al cambiar en `main` (secreto `FIREBASE_REGLAS_KEY`, que
  NUNCA va al repo ni al chat). Tras cambiarlas, comprobar que la ejecución acaba en verde.
- (v152) Tocar un plan en la rueda abre su ventana (`planVisto`, `pintarPlanVisto`, `[data-verplan]`): votar, comentar, plan B, cancelar. Va la primera de `<body>`.
- Planes: proponer (con plan B 🅱️ y hasta 3 fechas para votar 🗳️), apuntarse, comentar; 💫 mejor día según 👍/🙅;
  vísperas 🌆 y puentes; aviso «🌧️ El tiempo pinta mal» con plan B o ideas.

## Eventos automáticos (GitHub Actions)
- `eventos.yml` (cada mañana): `agenda_webtenerife.py` (agenda de Turismo, schema.org Event, 12 meses), `agenda_auditorio.py`
  (sitemap), `agenda_tickety.py`, `agenda_fever.py` → `data/agenda*.json`; luego `miniaturas_eventos.py`.
- `noticias.yml` (cada mañana): `noticias_aytos.py` → `data/revision.json` y miniaturas. Lee: Arona (RSS), Adeje (agenda),
  La Orotava (agenda y noticias), Puerto de la Cruz (WordPress), La Laguna (eventos y la LISTA de noticias, porque cada
  noticia carga el texto con JavaScript), Candelaria (API «The Events Calendar»), Tacoronte (WordPress).
  NO se leen: Santa Cruz (no responde a programas), Santa Úrsula y El Sauzal (robots.txt lo prohíbe; El Sauzal, fuera en la v152: sus eventos llegan por canarias.events, tenerife.music y Tickety), Los Realejos (certificado no
  válido), Granadilla (corta), Icod (noticias de 2025). Las noticias entran si suenan a evento (`EVENTO`/`NO_EVENTO`, sin
  empleo ni trámites) y tienen fecha: del texto, «este sábado», «este fin de semana», «hasta el N de M».
- `agenda_otras.py` (también en `eventos.yml`, v139): tenerife.music (música, mes a mes), hoytenerife.app y canarias.events (fichas
  del sitemap, schema.org «Event») → `data/agenda_tenerifemusic|hoytenerife|canariasevents.json`; caché `ignorar` por lastmod y
  `completo`; todo con VERIFICAR. canarias.events: sitemap + portada y páginas de mes (`de_portada`, v153: el sitemap no las trae todas). Tomaticket NO se lee.
- `lagenda.yml` (0:17 UTC, de madrugada, v140): `agenda_lagenda.py` → `data/agenda_lagenda.json`; 10 s entre peticiones (Crawl-delay), ≤ 150 fichas
  nuevas o 40 min por noche, caché `ignorar`/`completo`; ficha leída por su texto (no hay datos estándar).
- `cine.yml` (0:11, 6:17 y 11:17 UTC): `cartelera_sensacine.py` → `data/cine.json` (5 cines, solo el día: robots).
- Bloquean y NO se leen: FilmAffinity, Tomaticket, El Corte Inglés (solo enlaces de búsqueda que abre la persona).
- GitHub lanza lo programado con 5-8 h de retraso: horas de madrugada (v147). En una misma cola (`concurrency`) solo espera uno: cine y
  lagenda tienen la suya. Si una web falla se conserva lo anterior (`conservar.py`: `leer`, `rescatar`, `sospechoso`; `FORZAR=1`).
- Auditorio: el año, de la cabecera de la página («15 | nov 26»); nunca suponerlo.
- Al subir datos: `git pull --rebase -X theirs` con 3 intentos y se rehace `miniaturas.json`. Fuente nueva → su primera lectura con `visto: ''` (no ¡Nuevo!).
- En la app: `cargarAgenda(d, fuente)` junta las agendas (`FUENTE_AG`) quitando repetidos: mismo nombre, día y municipio; y entre
  agendas distintas, `mismoEvento` (firma sin genéricas ni ordinales, inglés → español, mismo municipio y día, sitio compatible).
  Probar cambios con `pruebas/repetidos.js`. `AGENDA_ALIAS`: id del repetido → el que se enseña (`sitio()` lo resuelve).
  Avisos de ayuntamientos con fecha → eventos (`aplicarRevision`, `REV_NO` filtra); sin fecha → caja plegada
  «📰 Anunciados sin fecha» al final de Eventos (`sinFechaHTML`: `SF_SI`/`SF_NO`/`SF_PASADO`, ≤ 45 días, ✖️ `data-sfno`). Sin coordenadas → centro del
  municipio (`aprox`): fuera de Explorar; en el mapa solo con el tipo Evento.
- **Todo evento lleva foto** (pedido del usuario, v150): la suya → la de su sitio o municipio (`apoyoDe`, siempre dicho: 📍 y crédito) → el dibujo
  de su categoría. Fuente nueva: comprobar que su lector recoge la foto (a veces no va en schema.org ni en og:image).
- robots.txt: `permitida(url)` (`conservar.py`: True/False/None) en avisos y miniaturas. Arona deja leer su agenda, no sus fotos (`/Portals/`): sin miniatura.
  Fuente nueva: comprobarlo ANTES de la primera lectura, también para el servidor de las fotos.
- Miniaturas: en listas, SIEMPRE `fotos/ev/<id>.webp` (160 px, `MINIS`, `fotoSrc(id, true)`), nunca la foto original
  (agotaba la memoria del móvil). La grande solo al abrir la ficha.

## Lecciones (no repetir)
- NADA de `content-visibility` (dejaba trozos negros al desplazar en el móvil del usuario).
- Animaciones solo con transform/opacity y dentro de `prefers-reduced-motion: no-preference`.
- `overflow-anchor: none` en las listas de eventos (con franjas pegadas, el navegador desplazaba la ficha abierta).
- Foco visible (`:focus-visible` verde), botones táctiles ≥ 40 px y `aria-label` en todo campo con placeholder (v142).
- Enlaces que escribe el grupo o llegan de fuera: siempre por `webDe` (solo http/https) (v147).
- Probar lo nuevo TAMBIÉN en modo sencillo (`eventosSencillo` va aparte): el 💛 salió sin filtrar ahí en la v143.
- Un atributo `hidden` no oculta si el CSS le da `display`: comprobar con `isVisible`, no con `.hidden` (el 🤍 salía en todas) (v148).
- `button` mide 100 % de ancho por defecto: en filas de botones, `width: auto` (los atajos salieron apilados en la v149). Capturar también tras el ÚLTIMO cambio de CSS (v150).
- Degradado con borde semitransparente: `background-origin: border-box` (si no, se repite bajo el borde y sale una raya). Revisar capturas AMPLIADAS (v151).
- Un botón puede verse y no recibir el toque (texto transparente encima, zonas táctiles ampliadas que se pisan): `pruebas/tapados.js` (v155).
- Las vistas se repintan solas (llega algo del grupo): todo campo nuevo debe conservar lo escrito (`BORRADOR` en `planes.js`) (v145).
- Lo que se abre por enlace o buscador puede estar filtrado: `evFoco` lo enseña aparte; los enlaces se reintentan al cargar las agendas (v145).
- Service worker: una respuesta `opaque` puede ser un error; de Wikimedia y OSM se pide con CORS y solo se guarda si `r.ok` (`guardarSiVale`) (v159).
- Al subir versión, mirar que cambien las 3 (el CACHE de sw.js se quedó atrás una vez).
- Al limpiar CSS, comparar capturas antes/después (una clase que parecía sin uso pintaba el mapa del Tiempo).

## Pruebas y agentes
- `node pruebas/humo.js` (todas las pestañas, con y sin grupo falso) y los de cada función (`sencillo`, `cultura`,
  `auditoria`, `bienvenida`, `novedades`, `revision`, `sinfecha`, `agendas_otras`, `filtros_arriba`, `favbtn`, `estrecho`, `favoritos`, `menu_busca`, `senderos`, `guachinches`, `portada`, `repetidos`, `ojos_nuevos`, `atajos`, `movimiento`, `remates`, `plan_ventana`, `tapados`, `fotos_red`, `v36`…) y
  `python3 pruebas/lectores.py` (lectores, sin internet). `comun.js`: `ok(nombre, condición)` (un `false` impreso también es fallo; sin internet), `abrir`,
  `conGrupo` (Firestore falso), `tab`, `captura`.
- Agentes de OpenCode (para ahorrar; no instalados por defecto en la nube): `AGENTS.md` (sus reglas) y `.opencode/agents/`
  (explorador, editor, versionador, probador, investigador, vigia; ninguno hace push ni toca `vendor/`). Se lanzan con
  `herramientas/lanzar_agente.sh <agente> <tema> [modelo]` tras escribir `tareas/<agente>_<tema>.md`; revisar su entrega.
- Decisiones del usuario vigentes: solo Tenerife por ahora (el esqueleto de otras islas queda en `islas.js`); avisos al
  móvil descartados por ahora; Sorpréndeme y ¿Qué hay? quitados (v149; en git, v148); Trivial descartado.
