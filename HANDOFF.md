# HANDOFF · FamiliadeAMuchis · Escapadas

## Estado
PWA de escapadas por Tenerife (HTML/CSS/JS puro + Firebase), publicada en GitHub Pages. Versión **v205**, en `main` y en la rama
`claude/claude-md-s1-1yc1xi`. Un solo diseño y un solo modo. Tarea cerrada: no queda nada a medias.

## Hecho en esta sesión (v170-v205; el detalle y lo anterior, en `PROGRESO.md`)
- **v170** 🧹 quitado del todo el diseño de antes (sigue en git, v169): casi todos los `.js`, `styles.css`, `nuevo.css`, `index.html`, pruebas y `.claude/rules/pantallas.md`.
- **v171** 📷 tu foto en un sitio, solo en tu móvil y sin datos ocultos; va en la copia: `misfotos.js` (nuevo), `app.js`, `nuevo.js`, `pruebas/fotos_mias.js`.
- **v172** el formulario dice «evento» o «sitio» (`propios.js`); la guagua de El Sauzal al Socorro lo dice en el nombre, no era un duplicado
  (`salida_en_guagua` en `herramientas/agenda_otras.py`, `pruebas/lectores.py`).
- **v173** el formulario de añadir se abre a la vista y no desaparece al cambiar de tipo (`verFormPropio` en `propios.js`).
- **v174** el municipio sale de la ubicación; si lo eliges tú, manda el tuyo (`ponerUbicacion`, `muniMano` en `propios.js`). Prueba: `pruebas/formulario_propio.js`.
- **v175** icono y pantalla de arranque nuevos, el Teide (`icons/`, `manifest.json`, `index.html`): opción C, elegida por el usuario.
- **v176** programas día a día de lagenda.org, Ayuntamiento de Güímar, «En los pueblos de al lado», centros de municipio (`agenda_lagenda.py`, `noticias_aytos.py`,
  `eventos.js`, `nuevo.js`) y repaso de los formularios de `planes.js`. Prueba: `pruebas/programas.js`.
- **v177** Eventos y Teatro en tres vistas, filtros de Eventos y Explorar rehechos, tiempo y festivo bajo la fecha (`eventos.js`, `nuevo.js`, `app.js`, `nuevo.css`); años de las noticias
  (`noticias_aytos.py`). Pruebas: `pruebas/filtros_arriba.js`, `pruebas/novedades.js`.
- **v178** El tiempo en pixel art (`escena.js`, `finde.js`), festivos claros (`festivos.js`), Arafo y Fasnia (`noticias_aytos.py`). Prueba: `pruebas/tiempo.js`.
- ⏸️ **Recordar al usuario:** los combates de la finca (fase 4 de `IDEAS.md`) están en pausa; pidió que se lo recordáramos más adelante.
- **v205** Fechas de Eventos y Festivos visibles otra vez (choque de la clase `fi-d`).
- **v204** Nombres de animales hasta 16 letras (salían cortados).
- **v203** 🥔 Criar animales (`animales.js`, reglas `a-{uid}`).
- **v202** 🥔 Oficios (`oficios.js`, reglas `m-{uid}`): pescar, recolectar, cocinar, recados y tienda.
- **v201** 🥔 Mundo vivo (andar, azada, charlas) y casas del grupo (`casas.js`, reglas `h-{uid}`). 
- **v200** 🥔 Vecinos, encargos, animales y foto en la finca (reglas nuevas: `e-{día}`).
- **v199** 🥔 La finca: juego del grupo (Grupo → La finca), con reglas nuevas de Firestore.
- **v198** Atrás dos veces para salir; atrás cierra lo abierto.
- **v197** Probada en su dirección real; avisos claros si fallan el tiempo o Google.
- **v196** Senderos circulares corregidos, eventos repetidos y anuncios fuera, nombres limpios.
- **v195** Iconos de perfil en pixel art (caras, animales, personajes y trajes) y color del aro explicado.
- **v194** Revisada en 7 móviles simulados (iPhone y Android): zoom de Safari, botones pequeños, modo oscuro.
- **v193** Repaso como persona nueva: cambio de día al volver, tarjeta de WhatsApp, instalar, enlaces a eventos sin tapar.
- **v192** La invitación al grupo es un enlace con el código puesto.
- **v191** Proponer un plan y el grupo: avisos sin red, llevar al plan recién propuesto, días de la votación.
- **v190** Auditoría de usuario nuevo: fechas de Navidad con un año de más, Teatro, buscador, tarjeta del mapa, fotos que fallan y grupo sin red.
- **v189** Teatro: de entrada, abierto solo «Este finde y estos días».
- **v188** Quitado el «Ver lo que viene más adelante» del final de Eventos y Teatro.
- **v187** La palabra canaria, debajo del tiempo y el festivo.
- **v186** «Proponer un plan»: formulario suelto y sin día (`planForm.suelto`).
- **v185** «Todo» del mapa enseña todos los sitios; senderos y guachinches, de lejos, en puntos suaves.
- **v184** Botones del mapa: fijos, se suman todos (`mpTocaTipo`, `MP_DENSOS`; sin modos).
- **v183** 📍 Tu zona: un botón y una ventana (`zonaBtnHTML`, `abrirZona`, en `favoritos.js`); lo elegido se queda. 💛 solo teatros y cines.
- **v182** La guía vuelve a donde estabas sin dejar nada abierto (`guFoto`, `guLimpia`, `guSale`) y cada miniatura acaba en el menú.
- **v181** 📱 Pantallas en miniatura en la guía (`GUIA_PANT` en `guia.js`), como MIO-Check; conviven con los recorridos (decisión del usuario).
- **v180** Correcciones tras usarla como diez personas simuladas (`pruebas/personas.js`).
- **v179** 👣 Guía (`guia.js`; el porqué, en `.claude/rules/guia.md`). Prueba: `pruebas/guia.js`. Falta: verla en un móvil real y con alguien que no conozca la app.

## Siguiente paso exacto
Si el usuario cuenta cómo le ha ido en el móvil, arreglar eso primero. Si solo dice «Sigue» o «continúa»: ver qué municipios siguen con pocos eventos fuera de Navidad
(contar por municipio en `data/agenda*.json` y `data/revision.json`) y buscarles una fuente que lo permita, empezando por los que no tienen lector: Arico,
Garachico, Los Silos, Buenavista, Santiago del Teide y Guía de Isora. Mirar su `robots.txt` antes de la primera lectura.

## Decisiones abiertas (esperan al usuario)
- Que el grupo vea las fotos propias: habría que subirlas a la nube. No hacerlo sin que lo pida.
- Otras islas: aplazado por el usuario (esqueleto en `islas.js`).
- Coordenada dudosa de la Ermita de Santa Catalina: sin fuente que la confirme.

## Por probar en el móvil del usuario (nada de v170-v205 se ha visto en un móvil real)
- Si cambia el icono en la app ya instalada (puede tardar días; si no, reinstalar).
- Poner una foto con la cámara y desde la galería (en las pruebas, solo archivos simulados).
- Si el teclado tapa algo en el formulario de añadir.
- Planes con otra persona del grupo (proponer, apuntarse, votar, comentar) y el botón atrás con la app instalada.
- Parpadeo: el usuario dijo (21-12-2026) que ve «menos»; sin medir en su móvil.

## Restricciones activas (además de las reglas de `CLAUDE.md`)
- Webs que NO se leen y por qué: `.claude/rules/eventos.md`.
- unslop-anything: no instalarla ni crear `.unslop-anything/`.
- Fotos propias: nunca a Firestore ni a terceros. Para saber si un sitio tiene foto, `tieneFoto(id)`, no `FOTOS[id]`.
- `data-nuevo="1"` va fijo en `<html>`: el CSS de `nuevo.css` depende de él; no quitarlo.
- 29 sitios sin foto libre en Commons (v160): no volver a buscarla; se les puede poner la propia.
- Al fusionar puede haber conflictos en `data/*.json` (suben datos cada mañana): quedarse con lo de `main` y rehacer miniaturas.
- Wikimedia: el buscador se satura; ir por categorías, con pausas y respetando `Retry-After`. Fotos solo desde `thumb.wikimedia.org`.
- Maquetas A/B/C del rediseño (enlace en `IDEAS.md`): no borrarlas.

## Verificación
Última pasada (v205): 46 pruebas, lectores y modo avión, bien.
```bash
node pruebas/coherencia.js            # versiones, documentos y datos (1 segundo)
ls pruebas/*.js | grep -v comun | xargs -P 4 -I{} sh -c 'timeout 110 node {} >/tmp/s.$$ 2>&1 && ! grep -q "❌" /tmp/s.$$ && echo "ok {}" || { echo "MAL {}"; grep "❌" /tmp/s.$$; }'
python3 pruebas/lectores.py | tail -1 # «Todo bien»
for w in eventos lagenda noticias cine; do gh api "repos/paniaguadediego-bit/FamiliadeAMuchis.Escapadas/actions/workflows/$w.yml/runs?per_page=1" --jq '.workflow_runs[0].conclusion'; done
```
Modo avión: la prueba usada no está en el repo (`comun.js` bloquea el service worker). Con Playwright: abrir con el service worker permitido, recargar, `setOffline(true)`,
recargar y comprobar que `SITIOS` y las agendas cargan sin errores.
En el móvil: tu botón de arriba a la derecha, abajo del todo, debe poner v205.
