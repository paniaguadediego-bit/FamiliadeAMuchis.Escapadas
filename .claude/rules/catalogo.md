---
paths:
  - "data/sitios.json"
  - "data/fotos.json"
  - "misfotos.js"
  - "data/senderos.json"
  - "propios.js"
  - "islas.js"
  - "herramientas/*cabildo*.py"
  - "herramientas/fiestas_boc.py"
---
# Catálogo de sitios (`data/sitios.json`) y fotos
`{id, municipio, nombre, tipo, lat, lon, desc, fuente, url, verificar?, aprox?, matricula?, dificultad?, acceso?, ninos?, destacado?,
cuando?, cuandoTxt?, km?, desnivel?, circular?}`, un objeto por línea. `circular` lo decide el trazado, no la modalidad del Cabildo (v196).
- `id` corto, sin tildes, ESTABLE (las marcas van por id). `municipio`: uno de los 31. `desc`: redacción propia, 1-3 frases.
- `cerrado: true` (v211): cerrado al público por ahora. Sale «Cerrado por ahora» sin abrir la ficha, y ni Explorar ni el plan B lo proponen; el motivo y desde cuándo, en `verificar`. Quitarlo al reabrir. En senderos, `cerrado: "tramos"` (v212): sale «Tramos cerrados».
- `cierre: {dias: [AAAA-MM-DD, en orden], txt}` (v212): cierre con día fijo; sale con 📅 y se quita solo al pasar el último día. El plan B no lo propone esos días.
- Dónde mirar cierres: playas, `https://www3.gobiernodecanarias.org/sanidad/scs/MapaPlayasWeb/playa.xhtml?codigo=20261564` (año + 1521 a 1572, por orden de municipio; robots lo permite, con pausas; Benijo no está en ese censo). Senderos: tenerifeon.es responde con el control de Cloudflare a los lectores automáticos: NO leerla, mirarla a mano. Su lista, copiada con fecha, en `https://sitiosdeinteres.es/senderos-cerrados` (robots lo permite). Cierres por muflón y permisos: BOC. `senderos_cabildo.py` conserva los avisos puestos a mano.
- `verificar`: SIEMPRE un texto con lo que hay que comprobar (se ve entero en la ficha); si no hay nada, no se pone. Escrito para quien va a ir, no notas de la revisión (lo comprueba `coherencia.js`). `acceso`: una línea corta, sale con 🚗. `aprox`: punto aproximado.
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
  sin copiar sus fotos. Restaurantes y lo que falte: los añade el grupo. El portal de datos del Cabildo devuelve
  una página de bloqueo: sus dos lectores no se pueden repetir por ahora (los datos ya están guardados).
- Senderos que están en Wikipedia y en el Cabildo: `UNIDOS` en `app.js` (se enseña uno, con las marcas de los dos); no borrar del JSON.
- Fotos (`data/fotos.json` = `{id: {src 960px, archivo, autor?, licencia?}}`): foto principal del artículo (Commons) o, si no hay, de las
  categorías de Commons (`categorymembers` del municipio: el buscador se satura; autor y licencia obligatorios y mirarlas antes), sin banderas, escudos,
  logos ni mapas; miniatura = 330px. Un SITIO sin foto → icono o banner de color, nunca
  inventada (los EVENTOS sí llevan siempre foto: `eventos.md`). `autor` y `licencia` en TODAS: lo comprueba `pruebas/coherencia.js`.
- Foto propia (v171, `misfotos.js`): cualquiera pone la suya en un sitio (no en eventos). `fotoPropia` da primero la de `MIS_FOTOS`, luego `FOTOS` y las agendas; para saber
  si un sitio tiene foto, `tieneFoto(id)`. Se redibuja (1280 y 330 px, JPEG), así pierde el EXIF. Solo en ese móvil: que la vea el grupo está sin decidir.
- Eventos con regla de fecha `cuando` (de la fuente, literal): `fija` {mes, dia, dias} · `pascua` {desde, hasta} · `semana`
  {mes, dow, n} · `fechas` {lista}. `destacado: true` = los grandes (Carnaval, Corpus de La Orotava, Romería del Socorro…).
