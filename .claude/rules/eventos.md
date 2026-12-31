---
paths:
  - "eventos.js"
  - "data/agenda*.json"
  - "data/revision.json"
  - "data/cine.json"
  - "data/miniaturas.json"
  - "herramientas/agenda_*.py"
  - "herramientas/noticias_aytos.py"
  - "herramientas/cartelera_sensacine.py"
  - "herramientas/miniaturas_eventos.py"
  - "herramientas/conservar.py"
  - ".github/workflows/*.yml"
  - "pruebas/repetidos.js"
  - "pruebas/lectores.py"
---
# Eventos automáticos (GitHub Actions)
- UN SOLO robot, `datos.yml`: una pasada de madrugada que lee todas las webs a la vez (`herramientas/leer_todo.sh`) y sube una vez; la repesca de las 9:17 UTC acaba en segundos si ya se leyó
  (la fecha de `data/cine.json` lo dice). Una fuente nueva se añade a `LECTORES` en ese archivo, NUNCA como otro robot: el usuario no quiere gastar minutos de GitHub (31-12-2026; eran 4 robots y ≈ 45 minutos al día).
  No se lanza al cambiar un lector: probar con `pruebas/lectores.py`; a mano desde Actions, solo si hace falta.
- Agendas: `agenda_webtenerife.py` (agenda de Turismo, schema.org Event, 12 meses), `agenda_auditorio.py`
  (sitemap), `agenda_tickety.py`, `agenda_fever.py` → `data/agenda*.json`; luego `miniaturas_eventos.py`.
- Ayuntamientos: `noticias_aytos.py` → `data/revision.json` y miniaturas. Lee: Arona (RSS), Adeje (agenda),
  La Orotava (agenda y noticias), Puerto de la Cruz (WordPress), La Laguna (eventos y la LISTA de noticias, porque cada
  noticia carga el texto con JavaScript), Candelaria (API «The Events Calendar»), Tacoronte (WordPress), Güímar (v176, lista de noticias de `www.guimar.es`; muchos programas solo en PDF: no se leen),
  Arafo (v178, `arafo`: últimas páginas del sitemap; casi todo trámites y carteles en imagen) y las fiestas de Arafo y Fasnia en festivalesdeespana.com (`festivales`, `FESTIVALES` con su mes;
  `DUDOSA` tira las fechas «previsiblemente»; campo `fuente` en el aviso). La Navidad de Arafo llega por lagenda.org.
  NO se leen: eldigitalsur.com (Cloudflare) ni la web de Fasnia (error 500 en todo el 25-12-2026: volver a mirarla). Santa Cruz (no responde a programas), Santa Úrsula y El Sauzal (robots.txt lo prohíbe; El Sauzal, fuera en la v152: sus eventos llegan por canarias.events, tenerife.music y Tickety), Los Realejos (certificado no
  válido), Granadilla (corta), Icod (noticias de 2025). Las noticias entran si suenan a evento (`EVENTO`/`NO_EVENTO`, sin
  empleo ni trámites) y tienen fecha: del texto, «este sábado», «este fin de semana», «hasta el N de M».
- `agenda_otras.py`: tenerife.music (música, mes a mes), hoytenerife.app y canarias.events (fichas
  del sitemap, schema.org «Event») → `data/agenda_tenerifemusic|hoytenerife|canariasevents.json`; caché `ignorar` por lastmod y
  `completo`; todo con VERIFICAR. canarias.events (ojo: publicó la Navidad 2026-27 con un año de más; se corrige en `ANIO_DE_MAS`, solo tras comprobarlo con otra fuente, y lo nuevo a 330 días o más avisa): sitemap + portada y páginas de mes (`de_portada`, v153: el sitemap no las trae todas). Tomaticket NO se lee.
  Guagua de un ayuntamiento a la fiesta de otro municipio: lo dice el nombre (`salida_en_guagua`, v172); no es un duplicado de la fiesta (p. ej. la del Socorro).
- lagenda.org: `agenda_lagenda.py` → `data/agenda_lagenda.json`; 10 s entre peticiones (Crawl-delay), ≤ 150 fichas
  nuevas o 20 min por noche, caché `ignorar`/`completo`; ficha leída por su texto (no hay datos estándar).
  (v176) `programa` = {día: [[hora, acto], …]} en las de varios días (`programa()`; se releen cada `REPASO` días, campo `leido`). En la app, `proximaVez` da el
  próximo día con actos (no sale como «sigue abierto»), `programaHTML` los lista y `juntarProg` une dos fichas del mismo programa.
- Evento sin coordenadas → `centroMuni` (el pueblo o, en seis municipios, un sitio de su casco: `CASCO`). Favoritos sin nada ese día → `vecinosHTML` (≤ 15 km).
- Cine: `cartelera_sensacine.py` → `data/cine.json` (5 cines, solo el día: robots).
- Bloquean y NO se leen: FilmAffinity, Tomaticket, El Corte Inglés (solo enlaces de búsqueda que abre la persona).
- GitHub lanza lo programado con 5-8 h de retraso: horas de madrugada.
  Si una web falla se conserva lo anterior (`conservar.py`: `leer`, `rescatar`, `sospechoso`; `FORZAR=1`).
- Auditorio: el año, de la cabecera de la página («15 | nov 26»); nunca suponerlo.
- Al subir datos: `git pull --rebase -X theirs` con 3 intentos y se rehace `miniaturas.json`. Fuente nueva → su primera lectura con `visto: ''` (no ¡Nuevo!).
- En la app: `cargarAgenda(d, fuente)` junta las agendas (`FUENTE_AG`) quitando repetidos: mismo nombre, día y municipio; y entre
  agendas distintas, `mismoEvento` (firma sin genéricas ni ordinales, inglés → español, mismo municipio y día, sitio compatible).
  Carnaval (v206): su apertura por un lado y el Carnaval entero por otro (`carnaval` en `firmaEv`). Probar cambios con `pruebas/repetidos.js`. `AGENDA_ALIAS`: id del repetido → el que se enseña (`sitio()` lo resuelve).
  Avisos de ayuntamientos con fecha → eventos (`aplicarRevision`, `REV_NO` filtra); sin fecha → caja plegada
  «📰 Anunciados sin fecha» al final de Eventos (`sinFechaHTML`: `SF_SI`/`SF_NO`/`SF_PASADO`, ≤ 45 días, ✖️ `data-sfno`). Sin coordenadas → centro del
  municipio (`aprox`): fuera de Explorar; en el mapa solo con el tipo Evento.
- Diseño nuevo, día a día: `eventosCartelera` (`nuevo.js`); `evVer` puede ser también una fecha. El cartel es `fichaHTML` con otra tapa
  (`cartelHTML`), con la miniatura de 160 px; solo el cartel grande pide la foto original.
- **Todo evento lleva foto** (pedido del usuario): la suya → la de su sitio o municipio (`apoyoDe`, siempre dicho: 📍 y crédito) → el dibujo
  de su categoría. Fuente nueva: comprobar que su lector recoge la foto (a veces no va en schema.org ni en og:image).
- robots.txt: `permitida(url)` (`conservar.py`: True/False/None) en avisos y miniaturas. Arona deja leer su agenda, no sus fotos (`/Portals/`): sin miniatura.
  Fuente nueva: comprobarlo ANTES de la primera lectura, también para el servidor de las fotos.
- Miniaturas de eventos: en listas, SIEMPRE `fotos/ev/<id>.webp` (160 px, `MINIS`, `fotoSrc(id, true)`), nunca la foto original
  (agotaba la memoria del móvil). La grande solo al abrir la ficha.
- (v196) `cargarAgenda` limpia nombres (`nombreLimpio`), quita lo que no es un plan (`NO_ES_PLAN`) y junta el mismo evento largo con distinto inicio (`claveLarga`).
