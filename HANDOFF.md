# HANDOFF · FamiliadeAMuchis · Escapadas

## Estado
PWA de escapadas por Tenerife (HTML/CSS/JS puro + Firebase), publicada en GitHub Pages. Versión **v212**, en `main` y en la rama
`claude/claude-md-s1-1yc1xi`. Tarea cerrada: no queda código a medias. El juego de la finca lleva 3 de sus 4 fases; la 4.ª (combates) está ⏸️ **en pausa**
por decisión del usuario, que pidió que se lo recordáramos más adelante.

## Hecho en esta sesión (lo último; v170-v198 y el detalle, en `PROGRESO.md`)
- **Robots** (sin versión): de cuatro a uno, `datos.yml` + `herramientas/leer_todo.sh`, para gastar menos minutos de GitHub. ⏰ Mirar que la primera pasada programada haya ido bien.
- **v212** Senderos: `cerrado: "tramos"` en 9 (⏰ repasar cada mes; Viñátigos y los PR-TF 69 y 70, los primeros) y `cierre` con días. Falta saber qué cuatro senderos de Cruz del Carmen piden reserva. Prueba: `pruebas/cerrados.js`.
- **v211** Campo `cerrado` en 4 sitios (⏰ repasar cada pocos meses: Benijo, Las Gaviotas, Punta de Teno, La Centinela) y horarios. Prueba: `pruebas/cerrados.js`.
- **v210** Primera tanda de sitios por verificar (51 de 237; quedan 201 avisos). ⏰ En marzo de 2027, mirar si ha reabierto la TF-445 y quitar el aviso de `punta-teno` y `sen-pr-tf-51`.
- **v209** Las fotos de eventos pasados se borran del móvil (`limpiarMinis`, `app.js`). Prueba: `pruebas/limpiar_minis.js`.
- **v208** Explorar ligero: `muniFichas`/`llenarMuni` y `cuerpoHTML`/`llenarFicha` en `app.js`. Prueba: `pruebas/explorar_ligero.js`.
- **v207** 🔑 Cambiar el código del grupo y quitar a alguien, solo quien lo creó (`cambiarCodigo`, `entrarConCodigo`, `fueraDelGrupo` en `nube.js`; reglas `codigos` y `entradas`). Prueba: `pruebas/codigo_grupo.js`.
- **v206** Auditoría: votación de fechas a prueba de datos raros (`planLimpio` en `planes.js` y reglas), «%» al pegar ubicación, repetidos del Carnaval. Prueba: `pruebas/datos_raros.js`.
- **v205** Fechas de Eventos y Festivos legibles otra vez: chocaban dos usos de la clase `fi-d`; la de la finca es ahora `fi-dib` (`juego.js`, `nuevo.css`). Prueba: `pruebas/fechas_visibles.js`.
- **v204** Nombres de animales hasta 16 letras; salían cortados (`animales.js`).
- **v203** 🥔 Criar animales: seis especies, cuidados, crecimiento por días, entrenos y clases (`animales.js`, reglas `a-{uid}`). Prueba: `pruebas/animales.js`.
- **v202** 🥔 Pescar, recolectar, cocinar, recados y tienda (`oficios.js`, reglas `m-{uid}`). Prueba: `pruebas/oficios.js`.
- **v201** 🥔 Mundo vivo (andar, azada, charlas) y casas del grupo (`casas.js`, reglas `h-{uid}`). Prueba: `pruebas/casas.js`.
- **v199-v200** 🥔 La finca del grupo, vecinos, encargos y foto (`juego.js`, `herramientas/finca.py`, `icons/finca.png`). Prueba: `pruebas/finca.js`.
- Las reglas nuevas (`firebase/firestore.rules`) están publicadas; se publican solas al llegar a `main`.

## Siguiente paso exacto
Recordar al usuario que los combates están en pausa y preguntarle si los retoma. No empezarlos sin su «sí» o «Sigue».
- **Si los retoma:** releer `.claude/rules/grupo.md` y la fase 4 de `IDEAS.md`, y hacer primero los combates contra el móvil. Propuesta ya contada al usuario: equipos de 3 por turnos;
  ataque, defensa, esquivo, superataque y superdefensa; Volcán gana a Monte, Monte a Cumbre y Cumbre a Volcán (`BI_GANA`); estadísticas de `biStat`; rivales: los vecinos y los equipos del grupo
  (`NUBE.finca.a`); perder no castiga (cansados, no enfermos); ganar da perras y experiencia; con menos de tres animales, los vecinos prestan. Los retos en vivo, después.
- **Si no:** arreglar lo que cuente del móvil y, si no hay nada, buscar fuentes de eventos para los municipios sin lector: Arico, Garachico, Los Silos, Buenavista, Santiago del Teide y
  Guía de Isora (contar antes los eventos por municipio en `data/agenda*.json` y `data/revision.json`, y mirar el `robots.txt` antes de la primera lectura).

## Decisiones abiertas (esperan al usuario)
- De la auditoría (31-12-2026), contadas y sin decidir: 232 sitios con ⚠️ VERIFICAR (97 guachinches, 42 fiestas del BOC y el resto, consejos útiles); Vilaflor sin eventos.
- Cuándo retomar los combates. Si quiere un aviso con fecha, tiene que decir el día.
- Sixtolo: solo consta la frase de los coyotes (la dice Yeray). Si pasa otras, se añaden.
- Que el grupo vea las fotos propias: habría que subirlas a la nube. No hacerlo sin que lo pida.
- Otras islas: aplazado por el usuario (esqueleto en `islas.js`).
- Coordenada dudosa de la Ermita de Santa Catalina: sin fuente que la confirme.

## Por probar en móviles reales
El usuario usa la app en su Android (mandó una captura de Eventos el 26-12-2026). De ahí salió el fallo de las fechas; falta que confirme que en la v205 las ve bien. Sin confirmar:
- Quitar a alguien y cambiar el código con un grupo real (v207). Si quien creó el grupo se sale, nadie puede hacerlo mientras esté fuera.
- La finca entre dos personas de un grupo real: huerto, casas, despensa y animales (aquí solo con Firestore simulado).
- iPhone y Safari reales.
- Si cambia el icono en la app ya instalada (puede tardar días; si no, reinstalar).
- Poner una foto con la cámara y desde la galería; si el teclado tapa algo en el formulario de añadir.
- Planes con otra persona (proponer, apuntarse, votar, comentar) y el doble «atrás» para salir.
- La guía con alguien que no conozca la app. Parpadeo: el usuario dijo (21-12-2026) que ve «menos».

## Restricciones activas (además de las reglas de `CLAUDE.md`)
- Finca: quién vive dónde y los nombres del grupo, solo en Firestore; nunca en código, pruebas ni documentos. Los animales enferman pero NUNCA mueren. Lo que cría cada persona es suyo.
- Personajes: no retratar a particulares ni a fallecidos, ni atribuir a nadie real frases que no consten. Pepe Benavente solo dice «¡Quiero ser como Pepe!» y no pide recados.
  Las quejas de los vecinos van a la situación, nunca a un colectivo.
- Dato nuevo en `finca/{fid}` = regla nueva en `firebase/firestore.rules`; comprobar después que la ejecución «Publicar reglas de Firestore» sale bien. Especie nueva: también en las reglas.
- Clases CSS: buscarlas antes de estrenarlas (`fi-`, `of-`, `bi-` y `ca-` son de la finca, salvo `fi-d`, `fi-t` y `fi-v`, que son de las filas de Eventos y Festivos).
- Webs que NO se leen y por qué: `.claude/rules/eventos.md`.
- unslop-anything: no instalarla ni crear `.unslop-anything/`.
- Fotos propias: nunca a Firestore ni a terceros. Para saber si un sitio tiene foto, `tieneFoto(id)`, no `FOTOS[id]`.
- `data-nuevo="1"` va fijo en `<html>`: el CSS de `nuevo.css` depende de él; no quitarlo.
- 29 sitios sin foto libre en Commons (v160): no volver a buscarla; se les puede poner la propia.
- Al fusionar puede haber conflictos en `data/*.json` (suben datos cada mañana): quedarse con lo de `main` y rehacer miniaturas.
- Wikimedia: el buscador se satura; ir por categorías, con pausas y respetando `Retry-After`. Fotos solo desde `thumb.wikimedia.org`.
- Maquetas A/B/C del rediseño (enlace en `IDEAS.md`): no borrarlas.

## Verificación
Última pasada (v212): 66 pruebas, lectores y modo avión, bien. Reglas: emulador oficial (`cloud-firestore-emulator-v1.19.8.jar` de storage.googleapis.com, con `java -jar … --rules firebase/firestore.rules` y peticiones REST).
```bash
node pruebas/coherencia.js            # versiones, documentos y datos (1 segundo)
ls pruebas/*.js | grep -v "comun\|fotos_red" | xargs -P 7 -I{} sh -c 'timeout 170 node {} >/tmp/s.$$ 2>&1 && ! grep -q "❌" /tmp/s.$$ && echo "ok {}" || { echo "MAL {}"; grep "❌" /tmp/s.$$; }'
node pruebas/fotos_red.js             # sola, al final: se mide con reloj y falla si el equipo va cargado
python3 pruebas/lectores.py | tail -1 # «Todo bien»
gh api "repos/paniaguadediego-bit/FamiliadeAMuchis.Escapadas/actions/workflows/datos.yml/runs?per_page=1" --jq '.workflow_runs[0].conclusion'
```
Modo avión: la prueba usada no está en el repo (`comun.js` bloquea el service worker). Con Playwright: abrir con el service worker permitido, recargar, `setOffline(true)`,
recargar y comprobar que `SITIOS` y las agendas cargan sin errores.
En el móvil: tu botón de arriba a la derecha, abajo del todo, debe poner v212.
