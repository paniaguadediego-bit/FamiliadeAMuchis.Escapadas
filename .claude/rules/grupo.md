---
paths:
  - "nube.js"
  - "planes.js"
  - "propios.js"
  - "juego.js"
  - "casas.js"
  - "oficios.js"
  - "animales.js"
  - "firebase/**"
  - "firebase-config.js"
  - "firebase.json"
  - ".github/workflows/reglas-firestore.yml"
---
# Marcas y grupo (Firebase)
- Marcas en el móvil: `esc.marcas` = `{id: {estado quiero|fuimos|no, estrellas 0-5, nota, fecha, actualizado, ninos?}}`.
  En el grupo: `grupos/{gid}/marcas/{uid}_{id}`. Quitar = subirla vacía, nunca borrar el documento (`esc.borradas`).
  Al conectar gana lo más reciente (`sincronizarMias`). Las de todos por `onSnapshot` → `NUBE.marcasGrupo`.
- Firestore: `perfiles/{uid}` {nombre, emoji, color} · `grupos/{gid}` {nombre, codigoInvitacion, miembros, creadoPor, creado,
  icono} (al crearlo, el id ES el código de 8 caracteres de `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`; uno se añade a sí mismo) ·
  subcolecciones `marcas`, `planes` {sitioId, destino, fecha, hasta, nota, propone, apuntados, planB, opciones, votos},
  `disponibilidad/{uid}` {si, no: claves 'AAAA-MM-DD' o 'AAAA-MM-DDT' (tarde)}, `comentarios` {planId, uid, texto ≤300},
  `sitios` (del grupo; solo el autor edita), `revision`. Varios grupos: `NUBE.misGrupos`, `cambiarGrupo`, `esc.grupo`.
- Entrada con Google por `signInWithPopup` (el redirect falla en la PWA instalada). `grupoEsperado()` evita parpadeos.
- Reglas en `firebase/firestore.rules`: las publica GitHub Actions al cambiar en `main` (secreto `FIREBASE_REGLAS_KEY`, que
  NUNCA va al repo ni al chat). Tras cambiarlas, comprobar que la ejecución acaba en verde.
- Tocar un plan en la agenda abre su ventana (`planVisto`, `pintarPlanVisto`, `[data-verplan]`): votar, comentar, plan B, cancelar. Va la primera de `<body>`.
- Icono de cada persona (v195): `av-<clave>` en el campo `emoji` del perfil (máximo 16 letras, lo exigen las reglas) o un emoji de antes; se pinta siempre con `iconoDe(persona)`, nunca con `esc(emoji)`. El color es el aro de `carita`.
- Invitar (v192): enlace `#g=CÓDIGO~Nombre` (`enlaceGrupo`, `recibirInvitacion`); queda en `esc.invita` hasta unirse y siempre pide tocar «Unirme» (`invitacionHTML`). El nombre viene del enlace: se escapa.
- Código y expulsar (v207): solo `creadoPor` (`soyCreador`, `cambiarCodigo`); quitar a alguien cambia SIEMPRE el código, en el mismo `batch`. El id del grupo no cambia: para enseñar o comparar el código, `codigoDe(g)` y `grupoMio(cod)`, nunca `g.id`.
  `codigos/{código}` {gid} solo existe si se cambió; para entrar con él se escribe `grupos/{gid}/entradas/{uid}` {codigo} y las reglas lo comparan con el vigente. A quien quitan, `fueraDelGrupo`. Marcas y planes de quien no está se filtran en `juntarMarcas` y `montarPlanes`. Prueba: `pruebas/codigo_grupo.js`.
- Lo que llega de Firestore no se da por bueno (v206): los planes pasan por `planLimpio` y todo se pinta con `esc`. Prueba: `pruebas/datos_raros.js`.
- Planes: proponer (al enviarlo, la pantalla va hasta él: `ensenarPlan`; crear grupo o unirse, con `entrarEn`, avisa sin red) (con plan B 🅱️ y hasta 3 fechas para votar 🗳️), apuntarse, comentar; 💫 mejor día según 👍/🙅;
  vísperas 🌆 y puentes; aviso «🌧️ El tiempo pinta mal» con plan B o ideas.
- 🥔 La finca (v199): `grupos/{gid}/finca/p0…p24` {cultivo, plantado, quien, riegos: {día: uid}} (las toca cualquiera) y `j-{uid}` {cosecha} (solo la suya).
  Un riego por día y parcela; crece al día siguiente; nada se seca. Semillas por cosechas de todos (`c`) o municipios visitados (`m`); un adorno por municipio.
  Regar = `update` de solo ese día, para no pisar cambios de otra persona. Sin grupo o sin permiso, `esc.finca` en el móvil. Cultivo nuevo: también en las reglas. Prueba: `pruebas/finca.js`.
  Encargos (v200): cada 5 días un vecino pide algo (`fiEncargo`, igual para todo el grupo); entregar crea `e-{día}` {cultivo, n, quien, creado} una sola vez; despensa = cosechado − entregado; animales por entregas (`FI_LOGROS`).
  Vecinos inventados. No retratar a particulares ni a personas fallecidas, ni atribuir a nadie real frases que no consten (Pepe Benavente, artista público: solo el título de su programa).
  Mundo vivo (v201): lo tocado va a `fiCola` y se hace al llegar andando (`fiTrabaja`, `FI_PASOS`); al salir, `fiVaciar` lo termina de golpe. `fiAg` = vecinos, animales y gente; `fiVida` = paseos y charlas. Sin animaciones (reduced-motion), todo al momento.
  Las quejas de `FI_CHARLAS` van a la situación, nunca a un colectivo; Pepe Benavente no opina de nada.
  Casas (v201): `h-{uid}` {isla, muni, barrio, con: [uids], muebles: {casilla: mueble}, pared, suelo}; la cambian quien la hizo y quien vive en ella, campo a campo. De noche los animales duermen repartidos en ellas. Prueba: `pruebas/casas.js`.
  Oficios (v202): `m-{uid}` {cosas, album, gasto, perras, cana, cesta, compras, hechos, recados, actualizado}, solo el suyo; copia en `esc.oficio.{uid}` y gana el `actualizado` más nuevo. Sube cada 4 s como mucho (`ofGuarda` → `ofSube`), no en cada toque.
  Despensa = cosechado − entregado − `gasto` de todos. Las perras solo compran mejoras y muebles de `MUEBLES_TIENDA`; los demás muebles son gratis. Pepe Benavente no pide recados. Prueba: `pruebas/oficios.js`.
  Animales (v203): `a-{uid}` {bichos: {especie: {n, dias, h, m, l, t, malo, p, hoy}}, actualizado}, solo los suyos; copia en `esc.bichos.{uid}`. `h`/`m`/`l` son comida, mimos y limpieza en el momento `t`: lo de ahora se calcula (`biAhora`), no hay reloj en marcha.
  Un día cuidado = las tres cosas el mismo día. Enferma tras un día con la comida a cero; se cura con 2 de tomillo; NUNCA muere (decisión del usuario). 3 entrenos y 3 mejoras de comida al día. Especie nueva: también en las reglas. Prueba: `pruebas/animales.js`.
