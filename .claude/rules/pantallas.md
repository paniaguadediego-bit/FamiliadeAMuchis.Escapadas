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
  - "nuevo.js"
  - "nuevo.css"
---
# Pantallas: navegación y pestañas
Desde la v170 hay UN solo diseño y un solo modo (el de antes, con sus modos sencillo/completo, ☰ Más, rueda y calendario, está en git hasta la v169).
`data-nuevo="1"` va fijo en `<html>`: `nuevo.css` cuelga de él para ganar a `styles.css`; no quitarlo.

## Navegación
- **Cuatro habitaciones** (v169). Barra `TABS`: Planes · Explorar · Eventos · Grupo; `CASA_DE` dice cuál se marca (`pestañaDe`).
  Las secciones salen de `secsMas()` y se pintan con `seccionesHTML(claves)`: `SECS_PLANES` (tiempo, festivos), `SECS_GRUPO` (pasaporte sin grupo, diario, resumen);
  favoritos y `SECS_AJUSTES`, en «Lo tuyo» (`loTuyoHTML`, vista `mas`), que se abre con tu cara (`#menubtn`, `pintarMenuBtn`; no hay menú) y vuelve a donde estabas (`vueltaA`,
  `volverDeMas`, también con «atrás»). Para abrir una sección, `abrirSec(k)`, no `ir('mas')`. Selector de caras `selHTML`: Todo · Teatro · Cine y Lista · Mapa.
- Vistas internas: `finde` (Planes), `sitios` (Explorar), `mapa`, `eventos`, `cultura` (Teatro o Cine según `culSec`),
  `tiempo`, `grupo`, `mas`. `ir(t)`: `'explorar'` → sitios; `'cine'|'teatro'` → cultura.
- Botón atrás: desde cualquier pestaña vuelve a Planes (`history.pushState({escTab:1})` al salir de Planes; `popstate`).
  No añadir más entradas de historial. Enlaces `#f=<id>` (ficha) y `#d=AAAA-MM-DD` (día de la agenda): `abrirEnlace()`.
- Arranque (`app.js`): agendas y avisos se cargan a la vez y se pintan una vez (`AGENDAS_LISTAS`); lo demás con `renderPronto`.
  `main` mide 720 px centrado (NO `main, .card {max-width:100%}`); la barra de arriba cubre todo el ancho.
- Cabecera: 🔍 buscador de todo (`abrirBusca`) y tu cara. `applyNuevo` pone sus iconos y el color de la barra del móvil.
- Letra (`esc.letra`: compacta 14,5 px por defecto, normal, grande; `data-letra`): todo en `rem`.
- `confirmar({…})` en vez de `confirm()`.

## Favoritos (💛 solo de zonas, municipios, teatros y cines)
- `loMioHTML` («Mis favoritos | Toda la isla | Otra zona»). De entrada, lo tuyo si hay zonas o municipios (`hayZonaFav`); lo demás va en `loMio` (sin guardar, caduca al
  cambiar de día, `lmVer`). Filtrar SIEMPRE con `pasaFav(s)`. `invitaHTML`: tarjeta sin favoritos (`esc.favaviso` = {n, hasta}). Zona de un municipio: `muniEnZona` (La Orotava: Norte y Teide).
  `favFichaHTML` en la ficha y `[data-favir]` abre Lo tuyo → Favoritos.

## Pestañas
- **Planes** (`viewFindeS5`) = portada + `agendaHTML`. Portada: `portadaHTML` reúne los datos y `portadaNuevaHTML` pinta el mosaico `.pn` (foto que abre su ficha, tiempo de
  la zona favorita con `zonaPortada`, y `portadaBotones`: hoy, este finde, próximo plan; cuentan con `listaEventos`, igual que Eventos). Fotos de una en una y solo ya cargadas
  (`pfPide`/`pfPon`, con `PF_BASE` de repuesto). Debajo, 📖 palabra canaria (`palabraHTML`; `palabras.js`, cada una con su `lunes`; dic. 2026 + 52 de 2027, luego se repiten;
  la genera `herramientas/palabras_acl.py`).
  Agenda: días de `agendaDias` (sin elegir, hoy y el finde con su puente; al tocar uno, `calSel`, `[data-agsel]`, SOLO ese día), `agendaDiaHTML`, planes con
  `planCartelHTML` y «¿Vamos?» (`data-carrusel="a"`: el formulario sale en ese día y con esa fecha). `ladoX` recuerda lo deslizado de lado.
- **Explorar** (`viewSitios`): `explorarCab` + `explorarHTML` sin búsqueda ni filtros; si no, lista por municipio (banners con «N ✅ · total» sin eventos ni senderos,
  `cuentaTicks`), por zona u otros órdenes; más filtros plegados (marcas, grupo, 🧸, colecciones 🌧️/💦). Senderos: `trazoSVG` con `TRAZOS`.
- **Fichas** (`fichaHTML`): marcas arriba; ⭐/🧸/nota solo con marca; caritas del grupo; planes; pie con fuente, 📤, 🗺️.
  Eventos: hojita de fecha (`hojaHTML`), dibujo de categoría en la esquina (`.cat-esquina`, `catSello`), foto de la sala de
  fondo (`salaFoto`: Leal, Guimerá, Auditorio; Candlelight, un degradado `velas`). Al abrir una ficha no debe saltar (`fijarFicha`).
  `irHTML`: «🔗 Web y entradas» / «📚 Más información» y «🌐 Cómo llegar», con texto; `verificarHTML`: frase entera.
- **Mapa** (`viewMapa` → `mapaNuevoHTML`; propio, sin librerías; calles de OSM con conexión): zoom 9-16 (`MPZ`), puntitos y desde el zoom 11 iconos (12 en
  los modos, `mpzIconos`). Modos 🥾 pateo y 🍷 guachincheo (`MP_MODOS`, `mpModo`): solo ese tipo (pateo con trazados). Panel «📍 Municipios».
  El color de puntos y filtros sale de la clase `ct-t-<tipo>` de `nuevo.css`, la misma de Explorar.
- **Eventos**: día a día (`eventosCartelera`; el día es `evVer`; `evCerca` = a menos de 15 km, no se guarda) y, detrás de «Filtros» (`evFiltros`), categorías (`CAT_EV`, `CAT_IMG`;
  cine y teatro van aparte, `CULTURA`) y fechas; `evLargo` = por semanas, en lista y con ¡Nuevo!. Desde portada o agenda, `evPorDia`.
  Semanas plegadas perezosas (`semHTML`/`llenarSem`: las fichas se crean al abrir), por días (`porDiasHTML`); lo ya abierto que dura > 4 días, en «🕰️ También sigue abierto» (`sigueAbierto`, `sigueHTML`).
  Franjas (`.ev-sem`, ¡Nuevo!, sin fecha): color liso, pegadas a la cabecera (`--cab-h` menos los 14 px de margen que añade `altoCab`).
  «¡Nuevo!» (`novedadesHTML`, Eventos y Teatro, nunca Cine): anunciado en los últimos 7 días y que empieza dentro de ≥ 3.
- **Teatro**: `teatroCarteles` y `teatroGrande`; color por día de la semana (`ct-d0`…`ct-d6`, `teatroDia`); fechas `RANGOS` (`esc.culrango`, `filtrosArribaHTML`).
- **Cine**: `cineCabNuevoHTML` (`.cn-tira`) + `carteleraHTML`: cartelera diaria de SensaCine, VOSE, sinopsis y notas.
- **Grupo** (`viewNube`, y con grupo `grupoNuevoHTML`): miembros, invitar, próximo plan, `ganasNuevoHTML`, `pasaporteNuevoHTML` (`pasAbierto`; los números, de `datosPasaporte`), secciones y ajustes (icono, salir).
- **Tiempo** (`viewTiempo`, desde Planes): Open-Meteo, 6 zonas (`ZONAS`: Oeste, Sur, Este, La Laguna, Norte, Teide; cada una con su
  `lugar`), 16 días; mapa del día y tabla del finde. Caché `esc.tiempo16h` (cada 3 h como mucho).
