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
  Las secciones salen de `secsMas()` y se pintan con `seccionesHTML(claves)`: `SECS_PLANES` (tiempo, festivos; desde la v177 son los dos botones de la portada, `portadaChips`), `SECS_GRUPO` (pasaporte sin grupo, diario, resumen);
  favoritos y `SECS_AJUSTES`, en «Lo tuyo» (`loTuyoHTML`, vista `mas`), que se abre con tu cara (`#menubtn`, `pintarMenuBtn`; no hay menú) y vuelve a donde estabas (`vueltaA`,
  `volverDeMas`, también con «atrás»). Para abrir una sección, `abrirSec(k)`, no `ir('mas')`. Selector de caras `selHTML`: Todo · Teatro · Cine y Lista · Mapa.
- Vistas internas: `finde` (Planes), `sitios` (Explorar), `mapa`, `eventos`, `cultura` (Teatro o Cine según `culSec`),
  `tiempo`, `grupo`, `mas`. `ir(t)`: `'explorar'` → sitios; `'cine'|'teatro'` → cultura.
- Botón atrás (v198): siempre hay una entrada de más (`ponerGuarda`); atrás cierra lo abierto (`atrasDentro`: añadir ahí cada ventana nueva), si no vuelve a Planes y,
  en Planes, avisa: solo sale si se repite en 2,5 s. Prueba: `pruebas/atras.js`.
  No añadir más entradas de historial. Enlaces `#f=<id>` (ficha) , `#g=…` (invitación al grupo) y `#d=AAAA-MM-DD` (día de la agenda): `abrirEnlace()`.
- Arranque (`app.js`): agendas y avisos se cargan a la vez y se pintan una vez (`AGENDAS_LISTAS`); lo demás con `renderPronto`.
  `main` mide 720 px centrado (NO `main, .card {max-width:100%}`); la barra de arriba cubre todo el ancho.
- Cabecera: 🔍 buscador de todo (`abrirBusca`) y tu cara. `applyNuevo` pone sus iconos y el color de la barra del móvil.
- Letra (`esc.letra`: compacta 14,5 px por defecto, normal, grande; `data-letra`): todo en `rem`.
- `confirmar({…})` en vez de `confirm()`.

## Tu zona (📍) y favoritos (💛 solo de teatros y cines), v183
- `zonaBtnHTML` (el botón, igual en Planes, Eventos y Teatro) abre `abrirZona`: `zonaFilasHTML` (cinco zonas, `ZONAS_LM`, con sus pueblos; también en la bienvenida). Se guarda al tocar
  (`zonaGuarda`: `esc.favareas`, `esc.favmunis`) y se queda; vacío = toda la isla (`hayZona`). Filtrar SIEMPRE con `pasaFav(s)` (tu zona más tus teatros 💛). Pueblos de una zona: `muniEnQuick`
  (sin repetir; para el tiempo, `muniEnZona`). Sin zona, `invitaHTML` la pide en Planes (`esc.favaviso` = {n, hasta}). Corazones: `favFila`, en la ficha de una obra (`favFichaHTML`) y en Cine.

## Pestañas
- **Planes** (`viewFindeS5`) = portada + `agendaHTML`. Portada: `portadaHTML` reúne los datos y `portadaNuevaHTML` pinta el mosaico `.pn` (foto que abre su ficha, tiempo de
  la zona favorita con `zonaPortada`, y `portadaBotones`: hoy, este finde, próximo plan; cuentan con `listaEventos`, igual que Eventos). Fotos de una en una y solo ya cargadas
  (`pfPide`/`pfPon`, con `PF_BASE` de repuesto). Entre el tiempo y el festivo y la foto, 📖 palabra canaria (`palabraHTML`; `palabras.js`, cada una con su `lunes`; dic. 2026 + 52 de 2027, luego se repiten;
  la genera `herramientas/palabras_acl.py`).
  Agenda: días de `agendaDias` (sin elegir, hoy y el finde con su puente; al tocar uno, `calSel`, `[data-agsel]`, SOLO ese día), `agendaDiaHTML`, planes con
  `planCartelHTML` y «¿Vamos?» (`data-carrusel="a"`: el formulario sale en ese día y con esa fecha). `ladoX` recuerda lo deslizado de lado.
- Explorar no pinta lo cerrado (v208): municipios con `muniFichas` → `llenarMuni`, y el cuerpo de la ficha (`cuerpoHTML`) con `llenarFicha`, al abrirse (`toggle`). Quien necesite algo de dentro de una ficha cerrada, que la abra antes.
- **Explorar** (`viewSitios`): `explorarCab` + `explorarHTML` sin búsqueda ni filtros; si no, lista por municipio (banners con «N ✅ · total» sin eventos ni senderos,
  `cuentaTicks`), por zona u otros órdenes. Panel de «Filtros» (`filtrosHTML`, `exFiltros`): pastillas de tipo y especial, una línea para marcas, grupo y orden, y «Ver N sitios»; lo puesto sale fuera (`.fx`) y se quita de un toque. Senderos: `trazoSVG` con `TRAZOS`.
- **Fichas** (`fichaHTML`): marcas arriba; ⭐/🧸/nota solo con marca; caritas del grupo; planes; pie con fuente, 📤, 🗺️.
  Eventos: hojita de fecha (`hojaHTML`), dibujo de categoría en la esquina (`.cat-esquina`, `catSello`), foto de la sala de
  fondo (`salaFoto`: Leal, Guimerá, Auditorio; Candlelight, un degradado `velas`). Al abrir una ficha no debe saltar (`fijarFicha`).
  `irHTML`: «🔗 Web y entradas» / «📚 Más información» y «🌐 Cómo llegar», con texto; `verificarHTML`: frase entera.
- **Mapa** (`viewMapa` → `mapaNuevoHTML`; propio, sin librerías; calles de OSM con conexión): zoom 9-16 (`MPZ`), puntitos y desde el zoom 11 iconos (12 en
  senderos y guachinches, `mpPunto`). Tipos: `mpTocaTipo`, se suman; sin ninguno, todos los sitios, con senderos y guachinches (`MP_DENSOS`) en puntos `suave` de lejos; los eventos de agenda, solo con «Eventos». Senderos, con trazados. Panel «📍 Municipios».
  El color de puntos y filtros sale de la clase `ct-t-<tipo>` de `nuevo.css`, la misma de Explorar.
- **Eventos y Teatro, tres vistas** (v177, `evSec`, `evSecHTML`): «Estos días» (`dias`: 14 días, `DIAS_CERCA`; en Eventos día a día con `eventosCartelera`, el día es `evVer`,
  `evCerca` = a menos de 15 km, no se guarda), «Más adelante» (`luego`, `luegoHTML`: desde el día 14, un mes cada vez, `evMes`, 40 filas y «Ver más»; cada evento, en el mes en que
  empieza) y «Nuevo» (`nuevo`, `nuevoAnunciadoHTML`: anunciado en 7 días y que empieza dentro de ≥ 3; botón «Entradas» solo si la web vende, `VENDEN`; si no, «Web»). Nunca en Cine.
  Las dos últimas, en filas (`filaDentro`, `enFila`, fecha en `FILA_F`). `anioRaro`: anunciado casi justo un año antes → aviso de año dudoso, sin corregirlo. Desde portada o agenda, `evPorDia`.
  «Filtros» (`evFiltros`): solo el tipo (`catsHTML`, `CAT_EV`, `CAT_IMG`; cine y teatro van aparte, `CULTURA`): tocar uno deja solo ese, luego se suman, y ninguno = todos (`ponerCats`).
  Lo ya abierto que dura > 4 días, en «🕰️ También sigue abierto» (`sigueAbierto`, `sigueHTML`; plegado perezoso con `semHTML`/`llenarSem`).
  Franjas (`.ev-sem`, sin fecha): color liso, pegadas a la cabecera (`--cab-h` menos los 14 px de margen que añade `altoCab`).
- **Teatro**: `teatroCarteles` y `teatroGrande`; color por día de la semana (`ct-d0`…`ct-d6`, `teatroDia`); en «Estos días», por semanas.
- **Cine**: `cineCabNuevoHTML` (`.cn-tira`) + `carteleraHTML`: cartelera diaria de SensaCine, VOSE, sinopsis y notas.
- **Grupo** (`viewNube`, y con grupo `grupoNuevoHTML`): miembros, invitar, próximo plan, `ganasNuevoHTML`, `pasaporteNuevoHTML` (`pasAbierto`; los números, de `datosPasaporte`), secciones y ajustes (icono, salir).
- **Tiempo** (`viewTiempo`, desde Planes): Open-Meteo, 6 zonas (`ZONAS`: Oeste, Sur, Este, La Laguna, Norte, Teide; cada una con su
  `lugar`), 16 días y 5 por horas (`tiempo.h`). Desde la v178: `t-zonas` (zona en `tZona`), `escenaHTML`/`montarEscena` (`escena.js`, 12 fps solo a la vista; quieta con «reducir movimiento»), `diaTiempoHTML` y tabla del finde. Caché `esc.tiempo16h` (cada 3 h como mucho).
- (v180) Buscador: `corregirBusca` (erratas), `buscaMas` («Ver N más»), `buscaNadaHTML` (salidas sin resultados). De Lista a Mapa se lleva el tipo filtrado. `invitaHTML` solo en Planes y de una en una con `guInvita`. `VER_INTERNO`: notas de revisión que no se enseñan tal cual.
