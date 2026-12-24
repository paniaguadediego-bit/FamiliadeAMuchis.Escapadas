---
paths:
  - "app.js"
  - "finde.js"
  - "eventos.js"
  - "planes.js"
  - "diario.js"
  - "favoritos.js"
  - "movimiento.js"
  - "palabras.js"
  - "nube.js"
  - "propios.js"
  - "index.html"
  - "styles.css"
---
# Pantallas: navegación, modos y pestañas
## Navegación y modos
- **Diseño nuevo (v169): cuatro habitaciones y un solo modo.** Barra `TABS_NUEVO`: Planes · Explorar · Eventos · Grupo; `CASA_DE` dice cuál se marca. `sencillo()` siempre es falso.
  Lo que estaba en ☰ Más sale de `secsMas()` y se pinta con `seccionesHTML(claves)`: `SECS_PLANES` (tiempo, festivos), `SECS_GRUPO` (pasaporte sin grupo, diario, resumen);
  favoritos y `SECS_AJUSTES`, en «Lo tuyo» (`loTuyoHTML`, vista `mas`), que se abre con tu cara (`#menubtn`; ya no hay menú) y vuelve a donde estabas (`vueltaA`, `volverDeMas`, también con
  «atrás»). Para abrir una sección, `abrirSec(k)`, no `ir('mas')`. Selector de caras `selHTML`: Todo · Teatro · Cine y Lista · Mapa.
  Eventos: día a día (`eventosCartelera`) y, detrás de «Filtros» (`evFiltros`), categorías y fechas; `evLargo` = por semanas, en lista y con ¡Nuevo!. Desde portada o agenda, `evPorDia`.
- Lo que sigue sobre modos y ☰ Más vale solo para el diseño de antes.
- Vistas internas: `finde` (Planes), `sitios` (Explorar), `mapa`, `eventos`, `cultura` (Teatro o Cine según `culSec`),
  `tiempo`, `grupo`, `mas`. `ir(t)` (`'explorar'` → sitios; `'cine'|'teatro'` → cultura) y `pestañaDe(t)` marca la de abajo.
- **Modo sencillo, el de por defecto** (`sencillo()` = `esc.sencillo !== false`, `data-sencillo` en <html>). Interruptor
  «Activar modo completo» (`sencilloHTML()`, `[data-alternasencillo]`; NUNCA `[data-sencillo]`, que es el atributo de <html>)
  en el menú ⋮ y en Más. Sencillo: barra Planes · Explorar · Eventos · Grupo · Más (`TABS_SENCILLO`; el Mapa, dentro de Explorar con
  📋 Lista / 🗺️ Mapa, `listaMapaHTML`); Teatro, Cine y Tiempo desde Más; Planes = portada + rueda + «📅 Próximos planes» (`proximosPlanesHTML`: los que no caen en los 3 findes); fichas solo con foto, descripción, lugar, marcas y los botones de web, cómo llegar y 📤 Compartir; Eventos sin ¡Nuevo!, dibujos ni
  los filtros de fecha, zona y categoría: solo tres atajos, Hoy, Este finde y Cerca de mí (`eventosSencillo`). Completo: 8 pestañas (`TABS`). Las pruebas abren en completo (`abrir({ sencillo: true })`).
- Botón atrás: desde cualquier pestaña vuelve a Planes (`history.pushState({escTab:1})` al salir de Planes; `popstate`).
  No añadir más entradas de historial. Enlaces `#f=<id>` (ficha) y `#d=AAAA-MM-DD` (día del calendario): `abrirEnlace()`.
- Arranque (`app.js`): agendas y avisos se cargan a la vez y se pintan una vez (`AGENDAS_LISTAS`); lo demás con `renderPronto`.
  `main` mide 720 px centrado (NO `main, .card {max-width:100%}`); la barra de arriba cubre todo el ancho.
- Cabecera: `#yo` (icono del grupo + tu emoji, abre el menú) · 🔍 buscador de todo (`abrirBusca`) · 💛/🤍 filtro de favoritos (solo Planes/Eventos/Teatro) · ⋮ menú (`menuHTML`:
  perfil, grupos, modo, tema 🌓☀️🌙, letra). El menú y los desplegables se cierran al tocar fuera o al desplazar.
- Letra (`esc.letra`: compacta 14,5 px por defecto, normal, grande; `data-letra`): todo en `rem`.
- `confirmar({…})` en vez de `confirm()`.

## Diseño nuevo (`nuevo()`, `nuevo.js`)
- Planes = portada + `agendaHTML`: días de `agendaDias` (sin elegir, hoy y el finde; al tocar uno, `calSel`, `[data-agsel]`, SOLO ese día), `agendaDiaHTML`, planes con
  `planCartelHTML` y «¿Vamos?» (`data-carrusel="a"`: el formulario sale en ese día y con esa fecha). `ladoX` recuerda lo deslizado de lado.
- Portada: `portadaNuevaHTML` (mosaico `.pn`: foto, `portadaBotones` y plan; misma foto y mismos datos que la de siempre).
- Teatro: `teatroCarteles` y `teatroGrande`; color por día de la semana (`ct-d0`…`ct-d6`, `teatroDia`). Cine: `cineCabNuevoHTML` (`.cn-tira`, sin ruleta).
- Franjas (`.ev-sem`, ¡Nuevo!, sin fecha): color liso, y pegadas a la cabecera (`--cab-h` menos los 14 px de margen que añade `altoCab`).
- Explorar: `explorarCab` + `explorarHTML` sin búsqueda ni filtros; si no, la lista de siempre. Senderos: `trazoSVG` con `TRAZOS`.
- Grupo: `grupoNuevoHTML` (lo llama `viewNube` cuando hay grupo); `ganasNuevoHTML`, `pasaporteNuevoHTML` (`pasAbierto`; los números, de `datosPasaporte`).
- Cabecera: `#yo` y `#favbtn` ocultos; `#menubtn` lleva tu cara (`pintarMenuBtn`). Favoritos: `loMioHTML` («Mis favoritos | Toda la isla | Otra zona»). De entrada, lo tuyo si
  hay zonas o municipios (`hayZonaFav`); lo demás va en `loMio` (sin guardar, caduca al cambiar de día, `lmVer`). Filtrar SIEMPRE con `pasaFav(s)`. En el nuevo no se usan `esc.evsolofav` ni `esc.evzonas`.
  `invitaHTML`: tarjeta sin favoritos (`esc.favaviso` = {n, hasta}). Zona de un municipio: `muniEnZona` (La Orotava: Norte y Teide).
  `favFichaHTML` en la ficha y `[data-favir]` abre Lo tuyo → Favoritos.
- Mapa: `mapaNuevoHTML`; el color de puntos y filtros sale de la clase `ct-t-<tipo>` de `nuevo.css`, la misma de Explorar.

## Pestañas
- **Planes** (`viewFindeS5`): portada «de un vistazo» (elegida por el usuario: pase de fotos que al tocarlas abren su ficha, fecha, tiempo de
  la zona favorita con `zonaPortada`, y tres botones: hoy, este finde, próximo plan; cuentan con `listaSencillo`, igual que Eventos; fotos de una en una y solo ya cargadas, `pfPide`/`pfPon`, con `PF_BASE` de repuesto) → 📖 palabra canaria (`palabraHTML`) → rueda de findes en 3 páginas (este, el que
  viene, en 2 semanas; `paginadorFindes`, `girarRuedas`) → calendario (solo con grupo). En sencillo la rueda ocupa el alto
  libre (`--rh`). Palabras: `palabras.js` (cada una con su `lunes`; dic. 2026 + 52 de 2027, luego se repiten), generado por
  `herramientas/palabras_acl.py` (lista y orden en el propio script).
- **Explorar** (`viewSitios`): por municipio (banners con «N ✅ · total» sin eventos ni senderos, `cuentaTicks`), por zona u
  otros órdenes; tipos en una fila y más filtros plegados (marcas, grupo, 🧸, colecciones 🌧️/💦).
- **Fichas** (`fichaHTML`): marcas arriba; ⭐/🧸/nota solo con marca; caritas del grupo; planes; pie con fuente, 🌐, 📤, 🗺️.
  Eventos: hojita de fecha (`hojaHTML`), dibujo de categoría en la esquina (`.cat-esquina`, `catSello`), foto de la sala de
  fondo (`salaFoto`: Leal, Guimerá, Auditorio; Candlelight, un degradado `velas`). Al abrir una ficha no debe saltar (`fijarFicha`).
  `irHTML`: «🔗 Web y entradas» / «📚 Más información» y «🌐 Cómo llegar», con texto (y 📤 Compartir en sencillo); `verificarHTML`: frase entera.
- **Mapa** (propio, sin librerías; calles de OSM con conexión): zoom 9-16 (`MPZ`), puntitos y desde el zoom 11 iconos (12 en
  los modos, `mpzIconos`). Filtros de tipo centrados arriba; debajo del mapa «🥾 Modo pateo» y «🍷 Modo guachincheo»
  (`MP_MODOS`, `mpModo`): con modo solo ese tipo (pateo con trazados); sin modo, el resto. Panel «📍 Municipios».
- **Eventos / Teatro / Cine**: arriba del todo, fechas (`RANGOS`; Teatro `esc.culrango`) y zonas (`filtrosArribaHTML`) y, solo en Eventos, justo debajo los iconos de
  categoría; todos filtran también ¡Nuevo!; semanas plegadas perezosas (`semHTML`/`llenarSem`: las fichas se crean al abrir); categorías con dibujos (`CAT_EV`, `CAT_IMG`; cine y teatro van aparte, `CULTURA`), rango
  (`RANGOS`, por defecto 2 meses), zonas con casillas (varias, `evZonas`), plegar/desplegar. «Solo mis favoritos» ya no está en la lista: es el botón 💛/🤍 de la cabecera (`#favbtn`, `pintarFavBtn`, solo en Planes, Eventos y Teatro) y filtra también la rueda y ¡Nuevo!.
  En sencillo, arriba: 📅 Hoy · 🎠 Este finde · 📍 Cerca de mí (`atajosHTML`, `evVer`, `evCerca`, 15 km; no se guardan).
  Dentro de cada semana, por días (`porDiasHTML`); lo ya abierto que dura > 4 días, en «🕰️ También sigue abierto»
  (`sigueAbierto`, `sigueHTML`; en la rueda, una tarjeta final `data-versiguen`).
  Semanas en franjas de color con degradado (`.sem-hoy`, `.sem-0`…`.sem-4`) pegadas arriba al desplazar (`--cab-h`); se
  abre por defecto la de este finde. «¡Nuevo!» (`novedadesHTML`, Eventos y Teatro, nunca Cine): anunciado en los últimos 7
  días y que empieza dentro de ≥ 3 días, con pegatina del número; abierto, enmarcado y con el banner pegado.
  Cine: cartelera diaria de SensaCine con rueda de cines, VOSE, sinopsis y notas.
- **Grupo** (`nube.js`): miembros, pasaporte 🛂, con ganas de ir, código para invitar, ajustes (icono del grupo, salir).
- **Más** (diseño de antes): interruptor de modo, Tiempo/Explorar/Teatro/Cine (según modo), favoritos (municipios, áreas, cines, teatros:
  solo aquí se marcan; no reordenan nada), festivos, diario, resumen, fotos sin conexión, copia de marcas, borrar.
- **Tiempo** (`viewTiempo`): Open-Meteo, 6 zonas (`ZONAS`: Oeste, Sur, Este, La Laguna, Norte, Teide; cada una con su
  `lugar`), 16 días; mapa del día y tabla del finde. Caché `esc.tiempo16h` (cada 3 h como mucho).
