# PROGRESO

## Robots · Uno en vez de cuatro (2026-12-31, sin versión: la app no cambia)
- El usuario vio el uso de GitHub y no quiere más gasto. En diciembre: 1.522 minutos de reloj entre 170 lecturas y 242 publicaciones de la web.
- `datos.yml` sustituye a los cuatro: lee todo a la vez, sube una vez y publica una vez. Se quita el lanzamiento al cambiar un lector.
- Si un lector falla, los demás se suben igual y GitHub avisa. Prueba: el final de `lectores.py`.

## v212 · Senderos cerrados, con permiso o con día de cierre (2026-12-31)
- 9 senderos con «Tramos cerrados», según la lista de Tenerife ON del 29-12-2026: GR-131, PR-TF 35, 40, 56, 69 y 70, SL-TF 26 y 81 y Viñátigos Centenarios (este, cerrado por viento).
- Campo `cierre` con días: control del muflón el 21, 27, 28 y 29 de enero de 2027 (BOC 258, anuncio 4566). Se quita solo.
- Avisos de permiso: Teide (PNT 07, 09, 10, 23 y 28), El Pijaral, Monte Aguirre, Infierno y Masca. Cruz del Carmen: cuatro senderos con reserva desde el 15-12-2026, sin saber cuáles (aviso en los 7 que salen de ahí).
- `senderos_cabildo.py` ya no borra los avisos puestos a mano al rehacer los senderos.

## v211 · Sitios cerrados, horarios y accesos (2026-12-31)
- Campo nuevo `cerrado`: Benijo (desde julio de 2024), Las Gaviotas (3-6-2026), Punta de Teno (29-10-2026) y Mirador de La Centinela. Se ve sin abrir la ficha y la app ya no los propone (Explorar y plan B).
- Avisos de acceso: Tabaiba, Barranco de Ruiz, Molino de las Pencas, Rambla de Castro, Los Guíos, Abama, Agua de Dios. Masca: los días que abre no coinciden entre fuentes, se quita el dato de la v210.
- Horarios: resuelto el del Parque Los Lavaderos; en otros nueve, el que dan las fuentes y qué falta confirmar. Sin encontrar: ermita de San Antonio Abad y museo etnográfico de La Victoria. El Hotel Taoro reabrió en octubre de 2025.
- Prueba nueva: `cerrados.js`.

## v210 · Sitios por verificar, primera tanda (2026-12-31)
- Revisados los 51 sitios cuyo ⚠️ era una nota interna («no consta en el texto»), con el artículo entero de Wikipedia y webtenerife.com: 37 quedan sin aviso y 14 con uno útil. En total, de 237 avisos a 201.
- Municipio corregido: Montaña Amarilla (San Miguel de Abona), Mirador de Humboldt (La Orotava) y Guajara (Granadilla; también es de La Orotava).
- Punto del mapa corregido: Paisaje Lunar (estaba a 8 km; sigue aproximado), Mirador de Humboldt (1,4 km) y Charco de la Laja (1 km).
- Punta de Teno y el PR-TF 51 avisan de que la TF-445 está cortada desde el 29-10-2026. Masca: entrada y guagua obligatoria. Virgen del Carmen del Puerto: martes anterior al 16 de julio.
- `coherencia.js` falla si un `verificar` vuelve a ser una nota interna.

## v209 · Fuera las fotos de eventos pasados (2026-12-31)
- Unos segundos después de abrir, la app borra del móvil las miniaturas y fotos de eventos que ya no están en las agendas (`limpiarMinis`); antes se acumulaban sin límite.
- No toca las fotos de los sitios, el mapa guardado ni las tuyas; sin las listas cargadas, no borra nada. Prueba nueva: `limpiar_minis.js`.

## v208 · Explorar, más ligero (2026-12-31)
- Los municipios y zonas cerrados se rellenan al abrirlos, y el cuerpo de cada ficha de Explorar, también. Se ve igual.
- En un móvil lento simulado: de 19.477 a 637 elementos y de 0,42 a 0,08 s al entrar. También pesan menos los filtros, la búsqueda y los otros órdenes.
- Prueba nueva: `explorar_ligero.js`.

## v207 · Cambiar el código del grupo y quitar a alguien (2026-12-31)
- Grupo → ⚙️ Ajustes del grupo → «Personas y código»: solo lo ve quien creó el grupo (pedido del usuario). Al quitar a alguien, el código cambia a la vez.
- Los enlaces y el código de antes dejan de valer; quien está dentro sigue dentro. Si te quitan, la app lo dice y tus marcas siguen en tu móvil.
- Las marcas, los votos y los planes de quien ya no está dejan de salir (antes, con «…»).
- Reglas nuevas: `codigos/{código}` y `grupos/{gid}/entradas/{uid}`; 30 casos en el emulador. Prueba nueva: `codigo_grupo.js`.

## v206 · Auditoría: datos raros y eventos repetidos (2026-12-31)
- Votar fechas: lo que llega del grupo se revisa antes de pintarlo (`planLimpio`) y las reglas de Firestore solo admiten fechas de verdad y votos en lista. Antes, una app manipulada de alguien del grupo podía ejecutar código en los demás móviles.
- Pegar una ubicación con un «%» suelto ya no da error.
- Repetidos: la apertura del Carnaval y su programa salen una vez cada uno (eran 4 fichas, son 2) y «Jazz in the Hall» del 14 de enero, una.
- Pruebas: nueva `datos_raros.js`; más casos en `repetidos.js`; `nuevo.js` ya no falla los días sin eventos nuevos. Reglas comprobadas con el emulador de Firestore (13 casos).

## v205 · Las fechas de Eventos se vuelven a ver (2026-12-26)
- Desde la v199, la casilla de la fecha (Eventos y Festivos) compartía la clase `fi-d` con los dibujos de la finca y salía sin fondo y con hojas encima. La de la finca se llama ahora `fi-dib`.
- Prueba nueva: `fechas_visibles.js` (contraste de las fechas y ninguna clase compartida entre la finca y el resto).

## v204 · Nombres de animales enteros (2026-12-26)
- Sin nombre propio, «Lagarto gigante» y «Camello canario» salían cortados: el límite pasa de 14 a 16 letras.

## v203 · 🥔 Criar animales (2026-12-26)
- Seis animales canarios para criar: lagarto gigante, pinzón azul, presa canario, cabra, camello y cochino negro. El primero es gratis; los demás, con perras.
- Comida, mimos y limpieza bajan con las horas; un día con las tres cosas los hace crecer (cría, joven, grande, leyenda). Descuidados enferman, no mueren.
- Tres entrenos con minijuego: fuerza, defensa y agilidad. Lo que comen también mejora. Clases Volcán, Monte y Cumbre, listas para los combates.
- De noche duermen en la casa de su dueño. Reglas nuevas (`a-{uid}`). Prueba nueva: `animales.js`.

## v202 · 🥔 Oficios: algo que hacer siempre (2026-12-26)
- La finca tiene cinco sitios: Huerto, Costa, Monte, Cocina y Casas.
- Pescar (11 capturas, puntería, morena solo de noche), recolectar (7 cosas, regalo a las cinco seguidas) y cocinar (9 platos, de memoria, con estrellas).
- Tres recados siempre abiertos, que pagan perras; con ellas se mejoran la caña y la cesta y se compran 6 muebles especiales.
- Lo cocinado sale de la despensa del grupo; lo demás es de cada persona (`m-{uid}`, reglas nuevas). Prueba nueva: `oficios.js`.

## v201 · 🥔 Mundo vivo y casas (2026-12-26)
- Tu personaje va andando, cava con la azada, siembra, riega y cosecha; se pueden apuntar varias parcelas seguidas. Tocar la hierba pasea, un vecino habla y un animal se deja acariciar.
- Cinco vecinos que pasean y charlan entre ellos: colas, vivienda, vacacional, turismo, sanidad, precios (temas de las encuestas de 2026).
- Casas: cada persona o pareja pone la suya en el mapa (Tenerife u otra isla) y la decora con 20 muebles, 6 paredes y 4 suelos. De noche los animales duermen en ellas.
- Datos de quién vive dónde: solo en el grupo (Firestore). Prueba nueva: `casas.js`.

## v200 · 🥔 Vecinos y encargos en la finca (2026-12-26)
- Cuatro vecinos por turnos, con bocadillo (tocarlo cambia el dicho): Cho Bartolo, Cha Candelaria, el pastor y Pepe Benavente (homenaje).
- Encargos cada 5 días, con el siguiente anunciado; despensa; animales y verbena según las entregas; compartir una foto de la finca.
- Pedidos por el usuario y no retratados: Tatatito (particular), el padre Báez y el señor de «me lo cargo al hombro» (fallecidos; la frase salió de un duelo). Quedan los dichos en vecinos inventados.

## v199 · 🥔 La finca del grupo (2026-12-26)
- Juego en Grupo → La finca: 25 parcelas para todos, a ritmo de días. Plantar, regar y cosechar con un toque; tu personaje va hasta allí y se ve quién ha pasado hoy.
- 8 cultivos: 5 se abren cosechando y 3 visitando municipios. Cada municipio visitado trae un adorno (drago de Icod, pirámide de Güímar…).
- Sin grupo se juega en el móvil. Reglas nuevas de Firestore (`finca`). Dibujos propios (`herramientas/finca.py`). Prueba nueva: `finca.js`.

## v198 · Atrás dos veces para salir (2026-12-26)
- En Planes, el primer «atrás» avisa («Pulsa atrás otra vez para salir») y el segundo, en 2,5 s, sale.
- Atrás cierra antes lo que esté abierto: preguntas, zona, plan, buscador y resumen. Prueba nueva: `atras.js`.

## v197 · Probada en su dirección real (2026-12-26)
- Si la web del tiempo falla, se dice y hay «Probar otra vez» (se quedaba en «Buscando…»); no se insiste hasta pasados 5 min.
- Si Google no puede abrirse, un mensaje que se entiende en vez de «auth/internal-error». Prueba nueva: `fallos_red.js`.

## v196 · Último repaso antes de compartir (2026-12-26)
- Senderos: tres salían «circular, vuelve al inicio» y su trazado no vuelve (PR-TF 06.3, PR-TF 53.1, PNT-14); ahora lineales y con ⚠️. Dos al revés (PNT-13, PNT-07.1). Manda el trazado (`repasa` en `herramientas/senderos_cabildo.py`).
- Eventos: el mismo evento largo con otro día de inicio en otra web sale una vez; si la otra da más días, se dice con ⚠️. Fuera pases de prensa, encuestas y bonos.
- Nombres sin TODO MAYÚSCULAS, ¨comillas¨ ni letras de adorno (`nombreLimpio`). Prueba nueva: `antes_compartir.js`.

## v195 · Iconos de perfil en pixel art (2026-12-26)
- 42 dibujos propios para elegir: 10 caras, 12 animales, 8 personajes y 12 trajes tradicionales (las 8 islas, fallera y Galicia).
- Los hace `herramientas/avatares.py`; los trajes siguen descripciones escritas (fuentes en ese archivo): son dibujos inspirados, no reproducciones.
- «Tu color» ahora es «Color de tu aro», con una muestra de cómo te verán. Quien tenga un emoji lo conserva hasta que elija otro.

## v194 · Revisada como iPhone y como Android (2026-12-26)
- Campos de 16 px o más: Safari ya no hace zoom solo al buscar, escribir el código o elegir orden.
- Botones pequeños agrandados (Quiero ir, 📷 📤 🗺️, desplegar, ajustes del grupo, plan): 42 px o más.
- Modo oscuro: el calendario y las listas del móvil siguen el tema. Cine: el orden de las películas ya no sale cortado.
- iPhone: la invitación avisa de instalar primero y da el código; «Instalar» explica que Safari puede borrar lo no instalado.
- Prueba nueva: `moviles.js`. Safari de verdad sigue sin probar (aquí solo hay Chromium).

## v193 · Repaso antes de compartirla con amistades (2026-12-26)
- La app abierta en segundo plano no cambiaba de día: seguían «Hoy», los eventos y la palabra de la semana anteriores. Ahora se pone al día al volver.
- WhatsApp enseña una tarjeta con dibujo y texto al pegar el enlace (`og:`, `icons/compartir.png`).
- Al abrir un evento por enlace, su título ya no queda tapado por el de la semana.
- Instalar: botón en Android (si el navegador lo ofrece) y pasos en la bienvenida.
- Municipios sin visitar: «8 sitios» en vez de «0 ✅ · 8». Textos cortados de la agenda de Turismo, con «…».

## v192 · La invitación al grupo lleva el código puesto (2026-12-26)
- «Invitar» manda un enlace (`#g=CÓDIGO~Nombre`): quien lo abre ve «Te invitan a …», entra con Google y toca «Unirme». Sin copiar nada.
- La invitación se guarda en el móvil hasta unirse o decir «Ahora no»; nunca une sola. El código sigue en el mensaje por si hace falta.

## v191 · Proponer un plan y el grupo, probados de principio a fin (2026-12-26)
- Crear grupo o unirse sin red: lo dice (los botones se quedaban apagados, sin explicación); salir del grupo sin red ya no se queda esperando.
- Al proponer, la pantalla va hasta el plan. «Proponer uno», en Grupo, abre el formulario. Desde la ficha de un sitio, sin día puesto.
- Plan en votación: «dom 3 o lun 4 ene» en vez de un solo día. El nombre del grupo ya no viene escrito.
- Prueba nueva: `grupo_entero.js` (Firestore de mentira con altas y bajas).

## v190 · Lo que confundía a un usuario nuevo (2026-12-26)
- Auditoría entrando como ocho personas que estrenan la app. Corregido:
- 14 eventos de esta Navidad salían un año tarde por un error de canarias.events (casi todos, de la plaza de Valle de Guerra). Comprobado con otra fuente y corregido en el lector (`ANIO_DE_MAS`); los nuevos que caigan a casi un año avisan (`DUDA_ANIO`).
- Todo ↔ Teatro: siempre por «Estos días»; el aviso de zona vacía ya no habla de fechas en «Nuevo».
- Buscador: «piscina» y «charco», primero lo que lo dice; «comer» no saca «comercio»; con lluvia, museos, cine y teatro.
- Mapa: ⤢ y volver de otra pestaña cierran la tarjeta. Foto que no carga: sin hueco ni crédito. Grupo sin red: lo dice.
- Prueba nueva: `usuario_nuevo.js`.

## v189 · Teatro, plegado (2026-12-26)
- Pedido del usuario: en Teatro, «También sigue abierto», «La semana que viene» y «Semana del finde…» salen plegados. Abierto, solo «Este finde y estos días».

## v188 · Un solo «Más adelante» en Eventos (2026-12-26)
- Pedido del usuario: fuera el botón «Ver lo que viene más adelante» del final de «Estos días», que repetía el de arriba. También en Teatro, por lo mismo.

## v187 · La palabra canaria, más arriba (2026-12-26)
- Pedido del usuario: en Planes, la palabra canaria de la semana va justo debajo del tiempo y el próximo festivo (antes, debajo del mosaico).

## v186 · Proponer un plan, sin día puesto (2026-12-26)
- El botón «Proponer un plan» de Planes daba por hecho el próximo sábado y metía el formulario dentro de ese día (en sábado, en «Hoy»). Ahora sale suelto, encima de los días, y con el día vacío.
- Tocar un día de la tira lo pone en el formulario. Sin día no se propone, y se dice junto al campo. El botón «Plan» de cada día sigue igual.

## v185 · «Todo» en el mapa es todo (2026-12-26)
- Al usuario le resultaba raro que «Todo» no enseñara senderos ni guachinches. De tres ideas eligió que salgan de verdad: 514 sitios.
- Para que no tapen al resto, de lejos van en puntos más pequeños y suaves, por debajo; al acercarse pasan a icono. Si se eligen a propósito, se ven como los demás.
- Los eventos con fecha (unos 600, muchos sin sitio exacto) siguen saliendo solo con «Eventos»; lo dice la nota de debajo del mapa.

## v184 · Los botones del mapa (2026-12-26)
- Queja del usuario: Senderos, Guachinches, Playas… no respondían bien. Al tocar uno aparecía «✕ Quitar» delante y la fila saltaba: el toque siguiente caía en otro. Ahora hay un «Todo» fijo y nada se mueve.
- Senderos y guachinches se suman como los demás (antes eran «modos» que apagaban el resto). Sin nada elegido siguen sin salir, porque llenan el mapa.
- Si donde está el mapa no hay nada de lo elegido, se aleja hasta verlo. El mapa ya no se vuelve a cargar con cada toque.

## v183 · Tu zona: un botón y una ventana (2026-12-26)
- Pedido del usuario: «Mis favoritos / Toda la isla / Otra zona», «Cambiar zona» y cambiar los favoritos era muy lioso. Eligió, con muestra delante, que lo elegido se quede hasta cambiarlo.
- Planes, Eventos y Teatro llevan el mismo botón («📍 Norte y Sur ▾»), que abre una sola ventana: zonas con casilla y, en cada una, sus pueblos. El botón de cerrar dice cuántos eventos hay esta semana.
- Quitados: el selector de tres botones, «Cambiar zona», lo de «solo por hoy», la rejilla de fotos de zonas, las pastillas, «Elegir paso a paso» y el corazón de municipio en las fichas.
- 💛 es solo para teatros y cines, y se marca en la ficha de una obra o en la cartelera del cine. En Explorar, tus pueblos llevan 📍 y siguen saliendo primero.
- Lo que cada persona tenía se conserva. «Teide» y «La Laguna» pasan a sus pueblos, y quien tenía «Este» mantiene Santa Cruz (desde ahora solo está en «Santa Cruz y La Laguna»).
- Bienvenida, tarjeta de Planes, guía y dudas usan la misma ventana o las mismas filas. Prueba: `pruebas/nuevo_favoritos.js`.

## v182 · La guía no deja rastro y cada pantalla acaba en el menú (2026-12-25)
- Pedido del usuario. Al acabar una miniatura (Planes, Explorar…) se vuelve al menú de la guía, con esa marcada como «✓ Vista», para elegir la siguiente.
- Al salir de la guía, por donde sea («Salir», Escape o «atrás» del móvil), se vuelve a la pantalla de antes y a su misma altura. Fichas, filtros, zona, día, orden y mapa quedan como estaban. Lo que marques de verdad no se toca.
- Al terminar «Practica tocando»: «Salir» o «Menú de la guía»; todo lo abierto se cierra. Prueba: `salidas` en `pruebas/guia.js`.

## v181 · 📱 La guía enseña cada pantalla en miniatura (2026-12-25)
- Pedido del usuario: la forma de enseñar de MIO-Check. Cinco pantallas (Planes, Explorar, la ficha de un sitio, Eventos y Grupo) dibujadas en un móvil pequeño, con una zona encendida y numerada, el resto apagado y dos frases. Se puede tocar cualquier zona del dibujo.
- «Llévame» abre la pantalla de verdad con esa misma zona señalada y un botón para volver a donde ibas. Los cuatro recorridos siguen, ahora como «Practica tocando».
- La bienvenida y la invitación de Planes empiezan por las miniaturas. En móviles bajos o con letra grande, el texto y los botones quedan siempre a la vista y el dibujo se coloca solo. Prueba: `pruebas/guia.js`.

## v180 · Corregido lo que se atascaba al usarla como diez personas distintas (2026-12-25)
- Pedido del usuario: usar la app con distintos perfiles (madre, senderista, turista, mayor con letra grande, desconfiado, quien organiza, joven, cine y teatro, coleccionista y escritorio) y arreglar lo que saliera. Personas simuladas. Prueba: `pruebas/personas.js`.
- **Buscador**: entiende erratas («tiede» → ¿Querías decir teide?), «Ver los que faltan» en vez de «afina la búsqueda», «qué hacer hoy» lleva a los eventos de hoy, y sin resultados da salidas (Google Maps, eventos de hoy, sitios por tipo). «niños» pone primero lo que va bien con ellos.
- **Zonas**: la tarjeta «¿Por dónde te mueves?» ya no tapa Eventos ni Teatro; en Planes, una invitación cada vez (antes la guía) y nunca con «Otra zona» abierta.
- **Explorar**: los senderos dicen km y subida en la lista, orden «Senderos más cortos», y con un tipo filtrado el Mapa enseña lo mismo. Con filtro, cada municipio dice cuántos hay. Las notas internas de revisión («texto de fuente vacío») se dicen de forma que se entienda.
- **Eventos**: aviso con enlace a las obras de teatro de ese día y atajo «Buscar planes para ir con niños» (la categoría se quitó en la v93 y sigue quitada). **Cine**: si aquí no hay VOSE, dice en cuáles sí; las sesiones ya empezadas, apagadas.
- **Plan** sin destino: se avisa junto al campo, sin emojis de fiesta. Al abrir una sección, queda a la vista aunque el grupo conecte después.

## v179 · 👣 Guía para quien no conoce la app (2026-12-25)
- Pedido del usuario: una guía como la de MIO-Check, pensada poniéndose en la piel de varias personas (tabla en `.claude/rules/guia.md`). Cuatro recorridos sobre la app de verdad y doce dudas con «Llévame».
- Se llega desde la bienvenida, una invitación en Planes (una vez, también para quien ya tenía la app), «Lo tuyo» y el enlace `#guia`.
- Arreglado de paso: la bienvenida hablaba de un 👤 que ya no existe (es ⋮) y la pantalla de Grupo parecía solo para la Familia de A Muchis; ahora dice que cualquiera crea el suyo, y qué ve el grupo.

## v178 · El tiempo en pixel art, festivos que se entienden, Arafo y Fasnia (2026-12-25)
- El tiempo (pedido del usuario: como en su app LV): seis zonas arriba con el día de hoy, la escena en pixel art con las horas (`escena.js`, el dedo o el teclado cambian la hora), hoy, mañana y
  pasado por horas y cinco días más. Se quedan la tabla del finde (compara zonas); fuera el mapita y la tabla de iconos. Se guardan 5 días por horas y la salida y puesta del sol.
- Festivos: el botón de la portada dice «Próximo festivo»; al abrirlo, los cinco que vienen con los días que faltan y si hacen puente (`puenteDe`), «¿Y los de tu pueblo?» y la fuente plegada.
- Arafo y Fasnia: web de Arafo y festivalesdeespana.com, solo fechas seguras. Hoy no añaden nada: la Navidad de Arafo ya entraba por lagenda.org. La web de Fasnia está caída; El Digital Sur, con Cloudflare, no se lee.

## v177 · Eventos en tres vistas, filtros nuevos y portada más limpia (2026-12-25)
- Pedido del usuario (eligió «A y A» entre las maquetas): en Eventos y en Teatro, tres botones: «Estos días» (2 semanas), «Más adelante» (por meses) y «Nuevo» (lo anunciado en 7 días,
  por día de anuncio, con botón «Entradas» si la web las vende o «Web» si no). Punto rojo si hay algo sin ver. Antes lo nuevo estaba escondido al final de la tira de días.
- Portada: el tiempo y el próximo festivo, en dos botones pequeños bajo la fecha; fuera los dos bloques grandes del final.
- Paneles de «Filtros» rehechos (tampoco le convencían). Eventos: solo «¿Qué te apetece?»; tocar un tipo deja solo ese. Explorar: todo alineado, marcas/grupo/orden en una línea cada uno,
  «Ver N sitios» al final, y lo que está puesto se ve fuera y se quita de un toque.
- Fechas: una noticia de octubre leída en diciembre salía para el octubre siguiente (Periplo); ahora un día sin año se cuenta desde que se publicó. Canarias Events da actos de esta Navidad
  con año 2027: no se corrige a ojo, se avisa en la fila.
- Quitado: las semanas plegadas de Eventos, el «Cuándo» de los filtros y la caja «¡Nuevo!». Pruebas rehechas: `filtros_arriba.js` y `novedades.js`.

## v176 · Eventos en todos los pueblos y formularios de planes (2026-12-25)
- Aviso del usuario: alguien de Güímar no veía ni un evento. Sí estaba «Navidad en Güímar», pero como un solo evento de un mes, escondido en «También sigue abierto».
- 📋 Programa día a día: la ficha de lagenda.org trae cada acto con su hora y el lector lo tiraba. Ahora se guarda (`programa`) y el evento sale en los días con actos,
  con cuántos son y, al abrirlo, la lista de ese día. Vale para la Navidad de casi todos los municipios y para lo que venga (Carnaval, fiestas). Se relee cada 5 días.
- Lectura nueva cada mañana: las noticias del Ayuntamiento de Güímar (su robots.txt lo permite).
- Con favoritos y ningún evento ese día: «En los pueblos de al lado» (a menos de 15 km, lo más cercano primero), y se abre solo lo que sigue abierto.
- Arreglado: los eventos sin coordenadas de Güímar, Candelaria, Icod, La Orotava, Puerto de la Cruz y Tacoronte no salían en el mapa ni en «cerca de mí».
- Formularios de planes: se abren bajo la cabecera; en domingo ya no traen el sábado pasado; si falla el envío no se pierde lo escrito (tampoco un comentario);
  al votar o fijar otra fecha, la vuelta se mueve con la ida; textos de ayuda que caben; «Guardar» del plan B, a la vista en móviles bajos.
- Prueba nueva: `pruebas/programas.js`; y más casos en `pruebas/lectores.py`.

## v175 · Icono nuevo: el Teide (2026-12-25)
- El icono azul con las islas (provisional, de la v11) no pegaba con la interfaz. Elegido por el usuario entre tres: el Teide nevado con el sol coral sobre
  amarillo, en los colores de la app. Cambia en el móvil, en la pantalla que sale al abrir y en el Resumen del año.
- El color de arranque pasa de verde a blanco, como la cabecera.
- Con la app ya instalada, el icono puede tardar unos días en cambiar; si no cambia, quitarla e instalarla otra vez.

## v174 · El municipio, por la ubicación (2026-12-24)
- Al añadir un sitio o un evento salía «Adeje» ya elegido (el primero de la lista). Ahora empieza en «Elige municipio» y se rellena al poner la ubicación.
- Es el del sitio del catálogo más cercano, así que cerca de un límite puede fallar: el formulario lo dice y se puede cambiar. Si lo eliges tú, ya no se toca.
- Arreglado: cancelar mientras llegaba la ubicación del móvil daba un error.

## v173 · El formulario de añadir, siempre a la vista (2026-12-24)
- «Añadir un evento» y «Añadir un sitio» se abrían abajo, medio tapados por la barra: ahora quedan justo debajo de la cabecera, también al editar y al volver de tocar el mapa.
- Arreglado de paso: al cambiar el tipo de evento a sitio (o al revés) el formulario desaparecía de la pantalla; ahora pasa a su pestaña con lo escrito.
- Al cancelar vuelves al botón de añadir. Prueba: `pruebas/formulario_propio.js`.

## v172 · Dos retoques (2026-12-24)
- «Añadir un evento» abría un formulario titulado «Añadir un sitio al grupo»: ahora el título, el ejemplo de nombre y la descripción hablan de lo que añades o editas.
- «Bajada de la Virgen del Socorro» y «Romería del Socorro» NO son lo mismo: la primera es la guagua del Ayuntamiento de El Sauzal para ir a ella (7 de septiembre de 2027, 5:30,
  visto en la ficha de canarias.events). Se quedan las dos y el nombre lo dice. El lector lo hará solo con otras parecidas.

## v171 · 📷 Tu foto en un sitio (2026-12-24)
- En la ficha de un sitio sin foto sale el hueco «Pon tu foto»; en los que ya tienen, 📷 al pie. La tuya va delante, y se puede cambiar o quitar (vuelve la de antes).
- Se queda solo en ese móvil: no se sube al grupo ni a ningún sitio. Se guarda reducida y sin datos ocultos (lugar, fecha, modelo del móvil).
- Sale también en la lista, el mapa y Explorar, y funciona sin conexión. «Borrar mis marcas» no la toca.
- La copia de Lo tuyo lleva ahora marcas y fotos; al importarla no pisa las que ya tengas.
- No vale para eventos. Prueba nueva: `pruebas/fotos_mias.js`.

## v170 · 🧹 Fuera el diseño de antes (2026-12-24)
- Decisión del usuario. Se van el interruptor «Diseño nuevo», los modos sencillo y completo, ☰ Más, el menú ⋮, el corazón de la cabecera, la rueda y el calendario
  de Planes, la ruleta de cines y el pase de carteles. Están en git hasta la v169.
- Lo que se ve no cambia: 216 capturas (54 pantallas; claro, oscuro, letra grande y muy estrecho) comparadas antes y después. Solo falta el interruptor en «Lo tuyo».
- Los móviles que guardaban el diseño o el modo de antes pasan solos al único que hay.
- Pruebas: seis retiradas (solo miraban piezas quitadas) y el resto, en una pasada. `menu_busca.js` → `buscador.js`, `v29.js` → `votar_compartir.js`, `tiempo_planes.js` → `tiempo.js`.

## v169 · 🎨 Cuatro habitaciones y un solo modo (2026-12-24)
- Decisión del usuario. En el diseño nuevo la barra queda en Planes · Explorar · Eventos · Grupo; ☰ Más desaparece y no se pierde nada.
- Eventos: Todo · Teatro · Cine arriba. Explorar: Lista · Mapa. Planes: + el tiempo y los festivos (tocar el tiempo de un día lo abre). Grupo: + diario y resumen del año, también sin grupo.
- Tu botón de arriba a la derecha abre «Lo tuyo»: perfil, grupos, favoritos, tema, letra, fotos sin conexión, copia, instalar, datos y borrar. Otro toque, «Volver» o «atrás» te dejan donde estabas.
- Un solo modo: Eventos va día a día; categorías y fechas, en «Filtros»; las semanas siguientes y ¡Nuevo!, en «Más adelante». Las fichas llevan siempre nota, estrellas y fuente.
- «Todo» pasa a llamarse «Toda la isla» (había otro «Todo» al lado).
- Pedido del usuario: al tocar un día en Planes sale solo ese día; «Otra zona» se marca al abrirla y sus zonas van centradas.
- El diseño de antes no cambia. Prueba nueva: `pruebas/nuevo_habitaciones.js`.

## v168 · 🎨 El diseño nuevo, de serie, y repaso con letra grande (2026-12-24)
- El diseño nuevo sale encendido para todos (decisión del usuario). El de antes sigue en el interruptor «Diseño nuevo» (menú de tu cara o ☰ Más);
  quien lo haya apagado a mano lo conserva apagado.
- Repaso de todas las pestañas, ventanas y formularios con letra grande en 360×640: la segunda fecha de «Proponer un plan» y de «Añadir un evento» se
  salía de la pantalla, los subtítulos de ☰ Más se cortaban y, en el diseño de antes, «＋ Plan este día» también se salía.
- Prueba nueva: `pruebas/letra_grande.js`.
- **Lo tuyo de entrada** (pedido del usuario: la cantidad de eventos de toda la isla abruma). Con zonas o municipios favoritos, Planes, Eventos y Teatro se abren
  con ellos. «Todo» y «Otra zona» (una o varias) son una excepción: valen para ese día y al siguiente, o al volver a abrir la app, vuelves a lo tuyo.
- Sin favoritos, una tarjeta pregunta «¿Por dónde te mueves?» y se eligen ahí mismo. «Ahora no» la aparta 3 días, luego 7 y luego 30. La bienvenida explica para qué sirven.
- «Otra zona» sustituye al desplegable de zonas, que hacía lo mismo por otro lado. ¡Nuevo! y «Anunciados sin fecha» también respetan lo elegido.
- Arreglado: La Orotava no estaba en «Norte» (solo en «Teide»): quien marcaba Norte se perdía sus eventos.
- Prueba nueva: `pruebas/nuevo_favoritos.js`.

## v167 · El menú de la cabecera ya no se mete debajo de la barra (2026-12-24)
Aviso del usuario: con la letra grande, el menú seguía por debajo de la barra inferior y en móviles bajos no se llegaba a la letra ni a la versión.
- El menú acaba siempre encima de la barra; si no cabe, se desliza por dentro y una sombra avisa. En los dos diseños.
- En el diseño nuevo va más compacto: en un móvil normal cabe entero también con letra grande.
- Cambiar el tema o la letra no devuelve el menú arriba. Prueba nueva: `pruebas/menu_letra.js`.

## v166 · 🎨 Diseño nuevo: portada, Teatro, Cine y franjas (2026-12-24)
Solo en el diseño nuevo (apagado de serie); el de siempre no cambia.
- **Portada** en mosaico: la foto limpia, solo con el nombre del sitio; al lado, lo de hoy y lo del finde en bloques de color; debajo, el próximo plan, a lo ancho.
- **Teatro**: carteles como en Eventos, en los dos modos. Cada día de la semana tiene su color y cada cartel dice su fecha; el primero, a lo ancho y con foto.
- **Cine**: los cines en botones que se tocan (sin ruleta), el día en grande, carteles de película mayores y las sesiones VOSE en amarillo.
- **Franjas** de las semanas, «También sigue abierto», ¡Nuevo! y «Anunciados sin fecha»: color liso, y pegadas a la cabecera (por el hueco asomaban trozos de cartel).
- Prueba nueva: `pruebas/nuevo_cartelera.js`.

## v165 · 🎨 Diseño nuevo: cabecera y favoritos (2026-12-23)
Queja del usuario: la barra de arriba (grupo + persona) y la forma de marcar favoritos no funcionaban. Solo en el diseño nuevo.
- **Cabecera**: 🔍 y tu cara, nada más. Antes el círculo doble y ⋮ abrían el mismo menú. Tu cara lo abre: perfil, 💛 Mis favoritos, grupos, tema y letra.
  Con varios grupos, bajo el título se lee en cuál estás. Sin sesión sigue siendo ⋮.
- **Ver solo lo tuyo**: el corazón de arriba parecía «guardar» y era un filtro. Ahora es «Todo | Mis favoritos», encima de las listas de Planes, Eventos y
  Teatro, con «Cambiar» al lado. Si aún no tienes ninguno, los eliges ahí mismo y al acabar ya filtra.
- **Marcar**: dentro de cada ficha, «Añadir Garachico a favoritos» (y el teatro, si lo es), sin ir a ☰ Más.
- Prueba nueva: `pruebas/nuevo_cabecera.js`.

## v164 · 🎨 Diseño nuevo, parte 3: Grupo, Más y Mapa (2026-12-23)
Con esto el diseño nuevo cubre toda la app; sigue apagado de serie y el de siempre no cambia.
- **Grupo**: primero la gente (caras grandes, código e «Invitar»), luego el próximo plan con «Me apunto», lo que apetece con foto y caras, y el pasaporte
  resumido por zonas («Ver los sellos» lo abre entero). El perfil se edita tocando tu cara; el resto, en «Ajustes del grupo».
- **Más**: lo que se mira, en bloques de color con su dato (tiempo de hoy, próximo festivo, visitados); lo que se ajusta, en lista debajo.
- **Mapa**: llena la pantalla, filtros en una fila que se desliza de lado y cada punto del color de su tipo, el mismo que en Explorar. 🔖/✅ en la esquina.
- Prueba nueva: `pruebas/nuevo_grupo.js`.

## v163 · 🎨 Diseño nuevo, parte 2: Planes sin rueda, Explorar y senderos (2026-12-23)
Todo dentro del diseño nuevo (apagado de serie); el de siempre no cambia.
- **Planes**: la rueda vertical atrapaba el dedo al bajar (queja del usuario). Ella y el calendario se juntan en una agenda por días: hoy y el finde con su
  puente, y en cada día el tiempo, «¿Puedes?», «+ Plan», los planes con «Me apunto» y los eventos en una fila que se desliza de lado, cada uno
  con «¿Vamos?» para proponerlo sin salir. Arriba, 5 semanas de días con planes, 👍/🙅, festivos y 💫 mejor día. Lo de más adelante, en «Más planes».
- **Explorar**: foto grande que cambia cada día, 8 tipos en bloques de color, filas de fotos (con ganas de ir, cerca, baño, vistas, caminar, lluvia) y los
  municipios de siempre. Los filtros, detrás de «Filtros y orden».
- **Sendero**: km, subida y tipo en grande, y su trazado real con escala y la isla en pequeño. En las listas, los que no tienen foto llevan su trazado.
- Prueba nueva: `pruebas/nuevo_planes.js`. Falta la parte 3: Grupo, Más y Mapa.

## v162 · 🎨 Diseño nuevo a prueba, parte 1: colores, letra, barra y Eventos (2026-12-23)
- Interruptor «Probar el diseño nuevo» en el menú ⋮ y en ☰ Más, apagado de serie y solo en ese móvil. Apagado, la app es la de siempre.
- Elegido por el usuario entre 3 maquetas (`IDEAS.md`): ciruela y colores planos, letra Archivo (copiada en `fuentes/`), iconos dibujados en barra y cabecera.
- Eventos en modo sencillo es una cartelera: tira de días, un cartel grande y los demás de dos en dos, del color de su categoría; «Todo el finde»
  y «Cerca de mí». Cada cartel es su ficha de siempre (se marca, se comparte y se abre igual). En modo completo cambian los colores, no la lista.
- Faltan: Explorar y ficha de sendero (parte 2), y Planes, Grupo y Más (parte 3). Prueba nueva: `pruebas/nuevo.js`.

## v161 · Documentos al día y créditos de todas las fotos (2026-12-22)
- Autor y licencia en las 180 fotos que solo enlazaban a Wikimedia, y también en las fotos «prestadas» de los eventos (`autorDe`).
- `CLAUDE.md` revisado contra el código (contradicciones y datos viejos corregidos) y repartido: lo de siempre ahí, el detalle en
  `.claude/rules/` (catálogo, pantallas, grupo, eventos). `HANDOFF.md`, `README.md` y `AGENTS.md` al día.
- Prueba nueva `pruebas/coherencia.js`: versiones iguales, lo que citan los documentos existe y toda foto lleva autor y licencia.

## v160 · Fotos para 9 sitios más (2026-12-22)
- Arico Nuevo, Barranco de Ruiz, Isla Cangrejo, Fortín de San Fernando, La Crucita, Lomo Molino, Montaña Grande, San Pedro y El Abrigo
  (Commons, con autor y licencia, miradas una a una). Van 36 de los 65 sitios de webtenerife.com.
- Leídos unos 50 álbumes de Commons: de los 29 que quedan no hay foto libre clara (de La Centinela, solo una panorámica
  demasiado estrecha). Para esos, fotos del grupo.

## v159 · La portada nunca se queda sin foto (2026-12-22)
- El Médano va dentro de la app (`fotos/portada.webp`, dominio público): sale al abrir y siempre que las otras no lleguen. Las demás se piden de
  una en una (antes, las 10 a la vez) y solo se enseñan cuando ya han cargado; la que falla se salta 10 minutos.
- Fallo arreglado en `sw.js`: el «espera» (429) de Wikimedia se guardaba como si fuera la foto y quedaba rota para siempre. Ahora solo se guarda
  lo que vale (también las calles del mapa), y lo guardado antes se renueva solo al volver a verlo.
- «Descargar fotos» (☰ Más) decía «✅ guardadas» aunque fallaran: ahora lo dice y sigue donde iba; y son unos 45 MB (medido), no 15. Autor y licencia en las 10 fotos de la portada.
- Prueba nueva: `pruebas/fotos_red.js`.

## v158 · Fotos para 27 de los sitios nuevos (2026-12-22)
- Fotos libres de Wikimedia Commons, miradas una a una, con su autor y su licencia en la ficha (`autor` y `licencia` en `data/fotos.json`).
  Descartadas las que no enseñaban el sitio (La Crucita con un quitanieves, vista aérea de San Blas…). Las demás siguen con su icono.
- El Pino Gordo ya está en su punto exacto del mapa (posición de las fotos), antes en el centro del pueblo.

## v157 · 58 sitios más en 21 municipios (2026-12-22)
- Miradores, charcos, playas, naturaleza y lugares con historia, de las fichas de webtenerife.com (132 leídas, con pausas): ningún municipio se
  queda ya con menos de 4 sitios. Textos propios; sin sus fotos (no son libres).
- Descartados: los que ya estaban (Rambla de Castro, Malpaís de Güímar, Ifonche, Montaña de Tejina, Chinyero) y el Mirador Piedra de la Rosa
  (coordenadas equivocadas en su web). Coordenadas contrastadas con las UTM de la ficha cuando las trae.
- Ermita de Santa Catalina (La Guancha, v156): el punto oficial cae junto a San Juan de la Rambla; queda en VERIFICAR.

## v156 · Siete sitios más y portada legible (2026-12-22)
- La Guancha (de 2 a 5): Ermita de Santa Catalina, Mirador El Topete y El Pinalete. San Miguel de Abona (de 2 a 6): Casa del Capitán, Guargacho,
  Playa de San Blas y Mirador de La Centinela. Fuente: fichas de webtenerife.com (el sitemap las lista; coordenadas del mapa de cada ficha o de
  su texto). Sin foto: las de Turismo no son libres.
- Portada: con una foto muy clara el texto no se leía (contraste 1,4-3,2). Velo más oscuro arriba y una pastilla bajo el nombre del sitio.
- Pendiente si se quiere: La Guancha tiene más ermitas en esa web (Santo Domingo, San Lucas, Coromoto).

## v155 · Botones que no recibían su toque (2026-12-22)
- «⤡ Contraer» (rueda expandida): el texto transparente de la primera tarjeta se llevaba el toque y abría la ficha. Ahora va por encima y en su hueco.
- Puntitos de los findes: se pisaban y «El que viene» abría el de dentro de 2 semanas. Ahora cada uno tiene sus 40 px.
- canarias.events: fuera las marcas de formato («**Horario:**») de los textos (`sin_marcas`), también en lo ya guardado.
- Prueba nueva `pruebas/tapados.js`: recorre todas las pantallas buscando botones visibles que otra cosa tape.
- Miniaturas: el servidor de imágenes de 39 eventos de Tickety no deja leerlas a programas (robots.txt): en la lista llevan foto de apoyo o dibujo.

## v154 · Portada «de un vistazo» (2026-12-22, el usuario eligió la A con un toque de la B)
- Foto más grande; tocarla abre la ficha de ese sitio (📍 nombre y crédito a la vista). Fecha y tiempo de hoy en tu zona favorita (sin
  favoritos, Santa Cruz); tocarlo abre el Tiempo.
- Tres botones: 📅 eventos de hoy, 🎠 este finde (abren Eventos ya filtrado y con el mismo número) y 🙋 el próximo plan, que abre su ventana; sin
  planes, «Proponer»; sin grupo, «Grupo». La palabra canaria, debajo en su propia franja. La rueda sigue cabiendo sin desplazar.
- Prueba: `pruebas/portada.js`, rehecha.

## v153 · El Sauzal por una fuente permitida (2026-12-22)
- canarias.events (robots.txt: todo permitido) tiene fichas que no están en su sitemap: `de_portada` lee también su página de Tenerife y las
  de cada mes. **60 eventos más** (marzo-diciembre de 2027), con DanzaTTack, la Carrera de Ravelo y Verano de Cuento, que solo daba el
  ayuntamiento de El Sauzal, cuya web ya no se lee.

## v152 · La ventana del plan (2026-12-22)
- **Fallo**: en modo sencillo, los planes de los 3 findes solo estaban en la rueda y ahí no se podía votar el día, comentar, poner plan B ni
  cancelar; un plan libre («Comida en casa de Leo») no abría nada. Ahora tocarlo abre su ventana desde abajo, con todo, y se actualiza sola.
- La tarjeta del plan lleva «🗳️ Votar día» o «💬 N»; la rueda empieza por el primer plan (con dos, empezaba por el segundo).
- **robots.txt** (regla 7): El Sauzal prohíbe entrar a programas → ya no se lee (fuera sus 19 avisos). Arona prohíbe la carpeta de sus fotos
  → fuera sus 18 miniaturas; en listas sale la foto del lugar. `permitida()` en `conservar.py` lo comprueba ahora en avisos y miniaturas.
- Prueba nueva: `pruebas/plan_ventana.js`.

## v151 · Remates visuales (2026-12-22, captura del usuario)
- La línea de color de cada semana asomaba por las esquinas de su franja: ahora sale de su borde de abajo, también con la franja pegada arriba.
- Fuera la raya oscura del borde derecho de las franjas; «¡Nuevo!» plegado, con esquinas redondas; «gira aquí» ya no sale cortado; la flecha de
  los municipios no pisa el contador; aire entre las fechas dobles y la foto; horas VOSE legibles en oscuro. Prueba: `pruebas/remates.js`.

## v150 · Todos los eventos con foto y más movimiento (2026-12-22)
- **Fotos que los lectores se dejaban**: tenerife.music (`fotos_tm`: 0 → 120 de 120), avisos de Arona, Candelaria y La Orotava
  (`foto_pagina`, `completar_fotos`), Tickety sin dominio. Un repetido con foto se la pasa al que se enseña.
- **Si la web no da foto** (`apoyoDe`): la del sitio donde es o una de su municipio (Commons), dicho con 📍; si no, el dibujo de su categoría.
  Si una foto no carga, `fotoFalla` pone la siguiente. `miniaturas_eventos.py` respeta el robots.txt de cada servidor de fotos.
- **Movimiento** (`movimiento.js`): carteles que pasan solos en Eventos (sencillo), la vista entra por el lado al que vas, las tarjetas
  suben al desplazar y saltan iconos al marcar, votar o apuntarse. Quieto con «reducir movimiento».
- **Grupo, visto como alguien nuevo**: un evento se propone para su día (antes, el sábado aunque ya hubiera pasado); los planes salen los
  primeros en la rueda y antes del pasaporte; el código para invitar, arriba si aún no hay nadie; «Toca los que te valgan» al votar.
- Fallo de la v149: los 3 atajos de Eventos salían apilados. Prueba nueva: `pruebas/movimiento.js`.

## v149 · Atajos en Eventos y compartir (2026-12-21)
- **Eventos en modo sencillo**: botones 📅 Hoy, 🎠 Este finde y 📍 Cerca de mí (`atajosHTML`, `evVer`, `evCerca`): se combinan, se apagan
  con otro toque y no se guardan. «Cerca» = 15 km (`KM_CERCA`), con la ubicación solo en el móvil.
- **Ficha sencilla**: «📤 ¿Vamos? Compartir» (en sitios, «📤 Compartir»).
- **Quitado** (decisión del usuario): 🎲 Sorpréndeme, 🎭 ¿Qué hay? (`agenda.js`), «¿Algo más?» y sus estilos. Está en git, en la v148.
- **Quitada la foto de Candlelight** (derechos sin aclarar): ahora un degradado de color de velas. Sigue en la historia de git.
- Prueba nueva: `pruebas/atajos.js`.

## v148 · Vista con ojos nuevos (2026-12-21)
Arreglos tras usar la app como alguien que no la conoce (pedido del usuario):
- **Ficha**: botones con texto «🔗 Web y entradas» (o «📚 Más información») y «🌐 Cómo llegar»; el lugar, también en sencillo; el
  «⚠️ Verificar» suelto es ahora una frase que dice qué confirmar (`irHTML`, `verificarHTML`).
- **Eventos, Teatro y rueda**: primero lo de estos días, con el día por delante; lo que ya estaba abierto y dura más de 4 días va
  plegado en «🕰️ También sigue abierto» (en la rueda, una sola tarjeta al final). La rueda incluye el jueves de los puentes.
- **Rueda**: la elegida queda más arriba (`RUEDA_PIE`): sin hueco vacío encima.
- **Modo sencillo**: Explorar en la barra, con 📋 Lista y 🗺️ Mapa dentro (`listaMapaHTML`); el Mapa deja de ser pestaña ahí.
- **Bienvenida**: dice para qué es la app y habla del Grupo; La Laguna sale una sola vez (zona con Santa Cruz y Tegueste).
- **Buscador** (y el de Explorar): sin «para/de/en», singular o plural, «niños» = infantil, familia… (`palabrasBusca`).
- 3 senderos repetidos unidos (`UNIDOS`), conservando marcas y trazado. El 🤍 ya no sale donde no filtra. Textos del mapa y contador.
- Prueba nueva: `pruebas/ojos_nuevos.js`.

## v147 · Arreglos de la auditoría, 2.ª parte (2026-12-21)
- **Auditorio**: el año sale de la cabecera de cada página (antes se suponía). Lohengrin ya no dura un año y desaparecen decenas de
  funciones ya pasadas de 2026 que salían como de 2027.
- **Si una web falla** (`herramientas/conservar.py`): se conserva lo ya leído (la web entera, una página o un ayuntamiento) y no vuelve
  como ¡Nuevo!; si desaparece más de la mitad de golpe, no se guarda (`FORZAR=1` para saltarlo tras comprobarlo). SensaCine igual.
- **Repetidos** entre agendas (`mismoEvento` en `eventos.js`): español/inglés, «XLII»/«42.ª», nombre dentro de otro en el mismo sitio…
  Ya no se funden actos de municipios distintos. `AGENDA_ALIAS`: los enlaces y planes a un repetido abren el que se enseña.
- «Y N fechas más en la agenda» ya llega a la app. Fuera las entradas a Pirámides de Güímar.
- **Seguridad**: enlaces solo http/https (`webDe`, al guardar y al pintar) y reglas de Firestore (no se listan perfiles; marcas, icono
  y web validados; 15 comprobaciones en el emulador).
- **Robots**: horas adelantadas (GitHub llega 5-8 h tarde), cine y lagenda con cola propia, lista de miniaturas rehecha tras juntar.
- User-Agent del proyecto en todos los lectores. Textos de fuentes al día. Con 🧸 o colecciones, Explorar abre los municipios.
- Pruebas nuevas: `pruebas/repetidos.js` y `python3 pruebas/lectores.py` (lectores con páginas simuladas).

## v146 · 💛 Ventana de bienvenida y menú de favoritos con fotos (2026-12-21)
- Primera vez en un móvil (nada guardado con `esc.`): ventana en 3 pasos (zonas y municipios → teatros y cines → dónde cambiarlos).
  Se puede saltar; si se cierra a medias vuelve a salir; si se entra por un enlace compartido, sale la vez siguiente.
- ☰ Más → Favoritos: lo elegido arriba en pastillas (se quitan tocándolas), zonas en tarjetas con foto y 💛 grande que despliegan
  sus municipios, teatros y cines en filas de tarjetas, y «🪄 Elegir paso a paso» para abrir la ventana cuando se quiera.
- Archivo nuevo `favoritos.js`. Prueba nueva `pruebas/bienvenida.js` (`abrir({ nuevo: true })`); `rueda.js` ya no falla a ratos.

## v145 · Arreglos de la auditoría, 1.ª parte (2026-12-21)
- Enlaces `#f=` a eventos de las agendas y a sitios del grupo: ahora abren (se reintentan al cargar); si ya no existe, avisa.
- Modo sencillo: «📅 Próximos planes» bajo la rueda con los planes que no caen en sus 3 findes (`proximosPlanesHTML`).
- El evento que abres (enlace, buscador, rueda) se ve siempre, aunque lo oculten el 💛 o las fechas (`evFoco`, `focoHTML`).
- Formularios de plan, plan B, comentario y sitio: no se vacían si el grupo cambia algo mientras escribes (`BORRADOR`).
- Votaciones: siguen vivas mientras quede una fecha por llegar; las pasadas no se ofrecen (`planEntre`, `diaPlan`).
- Borrar mis marcas las quita también del grupo (antes volvían); importar una copia las sube. `esc.borradas` ya no se vacía.
- Pruebas: `pruebas/auditoria.js`; un `false` impreso cuenta como fallo; sin internet; `comentarios.js` corregida.

## v144 · Pantallas muy estrechas y arreglo del 💛 en modo sencillo (2026-12-21)
- **Arreglo**: en modo sencillo (el de por defecto) el 💛 de la cabecera no filtraba Eventos; ahora sí (`eventosSencillo`).
- Móvil con zoom al 200 % (~188 px): marcas de la ficha en varias filas, cabecera sin título ni bandera, «Expandir» encima de la
  rueda sin tapar tarjetas, pasaporte en 2 columnas. Hasta 350 px se oculta la bandera para que quepa el título con el 💛.
- Prueba nueva: `pruebas/estrecho.js` (188, 320 y 375 px: nada se sale de la pantalla).

## v143 · 💛 Favoritos en la barra de arriba (2026-12-20)
- Fuera «Solo mis favoritos» de las listas de Eventos y Teatro. Ahora hay un botón 💛/🤍 (`#favbtn`) en la cabecera, antes de 🔍,
  visible solo en Planes, Eventos y Teatro. Activa/desactiva `esc.evsolofav`.
- Filtra la rueda de Planes (las 3 páginas), Eventos, ¡Nuevo! y Teatro. Si no hay nada: «Nada de tus favoritos este finde».
- Se explica con `title`/`aria-label` y una burbuja (`data-tip`) al pasar el ratón, enfocar, mantener pulsado, y 2 s tras tocar.
- Prueba nueva: `pruebas/favbtn.js`.

## v142 · Revisión de interfaz con unslop-anything (2026-12-20)
Revisión manual de la skill (sin instalarla): detector + capturas a 375 y 1280 px, claro y oscuro. Cambios:
- Foco de teclado visible con el verde de la app (`:focus-visible`); botones de cabecera, `.mini` y «Expandir» a ≥ 40-44 px;
  puntos del paginador con zona táctil de 37 px; barra inferior limitada a 720 px en PC.
- 14 campos de texto con `aria-label` (antes solo placeholder).
- Rango del finde: el domingo sale «Dom 20 dic», no «Dom 20 – Dom 20 dic».
- Estética: fuera la franja lateral de `.cuando`, `.aviso-tiempo` y `t-lluvia` (borde fino); morado/rosa (semana 3, «con ganas»)
  → granate del pasaporte; etiquetas pequeñas sin mayúsculas ni tracking; sin brillos en pestaña activa, `.celda.on`, pantalla y ¡Nuevo! abierto.
- Se mantienen a propósito: emojis como iconos, ✨ de «Curioso», pasaporte en mayúsculas, franjas de ¡Nuevo! y «sin fecha».
- Detector: 159 → 132 avisos (los que quedan son los emoji-icono y los puntos con función).

## v141 · Iconos de categoría justo bajo los filtros (2026-12-20)
- Eventos: orden = fechas y zonas → iconos de categoría (Música, Fiestas, Deporte…) → ¡Nuevo! → lista. Las categorías marcadas
  también filtran ¡Nuevo! (`novedadesHTML`), además de las semanas. Prueba: `pruebas/filtros_arriba.js`.

## v140 · Más rápida, barra fija, filtros arriba y lagenda.org (2026-12-20)
- **Arranque sin parpadeos** (`app.js`): las 8 agendas y los avisos se cargan a la vez, se juntan una sola vez y se pintan una
  sola vez (antes ~13 pintadas completas seguidas, una por archivo); el resto de archivos usa `renderPronto` (junta pintadas
  en 60 ms). Eventos y Teatro muestran «Cargando…» hasta que llegan las agendas (`AGENDAS_LISTAS`), no una lista a medias.
- **Semanas perezosas** (`eventos.js`: `semHTML`, `llenarSem`, `abrirSemanaDe`): las semanas plegadas no crean sus fichas hasta
  abrirse. Eventos: de 13.255 a 2.963 elementos y de 121 a 37 ms por pintada; enlaces `#f=` y ¡Nuevo! abren su semana.
- **Barra de arriba fija a todo el ancho**: en PC el contenido pasaba por los lados de una barra de 720 px. Causa: la regla
  `main, .card { max-width: 100% }` anulaba los 720 px de `main` (en PC todo se estiraba, también los dibujos de categoría).
  Ahora `main` vuelve a 720 px centrado, la barra cubre todo el ancho y los dibujos de categoría miden ≤ 88 px en pantallas anchas.
- **Filtros arriba del todo** en Eventos y Teatro (`filtrosArribaHTML`): fechas (`RANGOS`; Teatro con su rango propio
  `esc.culrango`, por defecto un año) y zonas, antes de ¡Nuevo!, que ahora también los respeta (con 2 meses no salen los
  anunciados para dentro de 8; se cambia el rango). Pruebas: `pruebas/filtros_arriba.js`.
- **lagenda.org** (`herramientas/agenda_lagenda.py` + `.github/workflows/lagenda.yml`, cada madrugada a las 2:17 UTC): 10 s entre
  peticiones (su Crawl-delay), como mucho 150 fichas nuevas o 40 minutos por noche, caché en `data/agenda_lagenda.json`
  (`ignorar`, `completo`). Lee título, lugar, fechas (una, lista o «De… hasta…») y la línea de precio y hora; todo con VERIFICAR.

## v139 · Tres agendas de eventos más (2026-12-20)
- Motivo: «Harry Sinfónico» (19 dic., Santa Cruz) se vendía por Tomaticket (que bloquea a los programas, no se lee) y no salía en
  ninguna de las 4 agendas. El usuario pidió otras webs de eventos de Tenerife, de todo tipo, donde aparezcan estos y otros.
- `herramientas/agenda_otras.py` (en `eventos.yml`, cada mañana) lee: **tenerife.music** (solo música; páginas de mes; las
  sesiones fijas de club que se repiten entran solo con la próxima), **hoytenerife.app** y **canarias.events** (fichas desde
  su sitemap, con datos schema.org «Event»; en español). Cada una con su archivo `data/agenda_<web>.json`, caché por
  `lastmod` (`ignorar`) y tope de fichas por ejecución (`MAX_NUEVAS`, 250); la primera vez se completa en 2-3 días y sus
  eventos entran con `visto: ''` (sin ¡Nuevo!) hasta que `completo` es true.
- Robots comprobados: tenerife.music (cierra /admin y /api), hoytenerife.app (cuenta, buscador, URLs con «?»), canarias.events
  (todo). Hosts autorizados en el entorno de la sesión. Todo lleva ⚠️ VERIFICAR y su enlace; sin municipio de Tenerife, fuera;
  se descartan actividades turísticas (buceo, excursiones, entradas a parques) y lo que dura más de 62 días.
- En la app: `FUENTE_AG` (`tmusic`, `htenerife`, `cevents`, al final: ante un repetido gana la fuente más fiable), `app.js`,
  `sw.js` y `miniaturas_eventos.py`. Prueba: `pruebas/agendas_otras.js`.
- Pendiente: **lagenda.org** (la que tenía Harry Sinfónico): pide 10 s entre peticiones y no usa datos estándar.

## v138 · 📰 Anunciados sin fecha (2026-12-06)
- Al final de Eventos (en los dos modos), una caja plegada con los avisos de ayuntamientos que no traen un día claro
  (antes no se veían). Cada uno: municipio, titular, entradilla y enlace a la web del ayuntamiento.
- Solo los que suenan a plan (festival, concierto, belén, taller, jornadas…), sin noticias (alumbrado, homenajes, comercio,
  colegios, pregones) ni crónicas de lo que ya pasó («el pasado», «se celebró»), y leídos hace 45 días o menos. Hoy: 7 de 16.
- ✖️ quita uno de la caja (con grupo, para todos: `grupos/{gid}/revision/{id}` con estado «no»). Prueba: `pruebas/sinfecha.js`.

## v137 · Limpieza de código y CLAUDE.md (2026-12-06)
- Fuera 21 funciones y 9 manejadores de botones que ya no se usaban (restos de «Por revisar», «Sin fecha», el tiempo
  plegado en Planes, el selector de islas, «Ver más» de la rueda, el antiguo selector de tema…) y unas 100 reglas de CSS
  de piezas que ya no existen (~9 KB). Comprobado con capturas antes/después de todas las pestañas, en los dos modos:
  idénticas.
- CLAUDE.md reescrito como foto del estado actual (de 635 a 162 líneas): la historia de cada versión queda aquí y en git.
- Fuera SIMULACION.md (informe de la v19, ya superado). `pruebas/revision.js` ya no falla los domingos.

## v136 · Varias zonas a la vez y sin repetidos (2026-12-06)
- Zonas en Eventos y Teatro: el selector pasa a ser un desplegable con casillas; se pueden marcar varias (p. ej. Norte y Sur).
  Vacío = toda la isla. Se recuerda en el móvil y se cierra al tocar fuera.
- Repetidos: el mismo día, de agendas distintas, con una palabra-código en común (letras y números como «K42») = el mismo
  evento. El maratón K42 ya sale una sola vez.
- Fuera los trámites que no son planes («Exposición pública del expediente… Cuenta General», información pública).

## v135 · Noticias de La Laguna que se perdían (2026-12-05)
- Faltaba la VIII Feria de la Adopción (plaza de la Concepción, 5-6 dic). La web de La Laguna carga el texto de cada noticia
  con JavaScript, así que el lector no veía la fecha. Ahora usa la lista de noticias (3 páginas), que trae la fecha de
  publicación, el titular, la entradilla y la foto.
- El lector entiende «este fin de semana» (sábado y domingo de esa semana) y «hasta el 8 de diciembre» (desde que se publica
  hasta ese día). Entran la Feria de la Adopción, el belén de las Cofradías (hasta el 5 de enero), la Recovita de Navidad
  (hasta el 8 de diciembre), el maratón K42 (4-6 dic) y el Suelo Fest.

## v134 · Más ayuntamientos, sitios nuevos y prueba arreglada (2026-12-03)
- Agendas de 3 ayuntamientos más (`noticias_aytos.py`): Candelaria y El Sauzal (calendario de eventos de WordPress, con
  fechas, lugar y fotos) y Tacoronte (noticias). Revisadas y descartadas: Santa Úrsula (su robots.txt prohíbe a los
  programas), Los Realejos (certificado no válido), Granadilla (corta la conexión), Icod (noticias paradas desde 2025) y
  Güímar, Garachico, Santiago del Teide, Tegueste, San Miguel y Arico (sin agenda legible). De 70 a 173 avisos; los de las
  fuentes nuevas no salen como «¡Nuevo!» la primera vez.
- 7 sitios nuevos de Wikipedia en los municipios más flojos: Barranco de Herques (Fasnia), Barranco de Acentejo (La Matanza),
  lugar de la segunda batalla de Acentejo (La Victoria), Montaña de Taco y Tierra del Trigo (Los Silos), Iglesia de San Pedro
  Apóstol (Vilaflor) y Playa de Lima (Arafo). Wikipedia no da para más en La Guancha y San Miguel (solo barrios sin datos), y
  el portal de datos del Cabildo devuelve una página de bloqueo.
- `pruebas/v36.js` puesta al día (ya no hay conmutador Lista/Mapa ni botones Todas/Ninguna).

## v133 · Semanas con personalidad y pegatina de «¡Nuevo!» (2026-12-01)
- Cada semana de Eventos y Teatro es un paisaje canario en degradado con textura de puntitos: este finde atardecer, y luego
  laurisilva, malpaís, violeta del Teide, cielo de cumbre y océano (en ciclo). El 📅 va en su chapa blanca y el número de
  eventos en una pastilla blanca con el color de la semana.
- «¡Nuevo!» lleva una pegatina amarilla girada con el número de cosas nuevas («15 obras», «8 planes»). Abierto, todo lo nuevo
  queda dentro de un marco rojo y el banner se queda pegado arriba al desplazar: se ve siempre que estás en lo nuevo.

## v132 · La ficha que abres se queda en su sitio (2026-12-01)
- Al abrir un evento, a veces la página daba un salto y la ficha se iba de la vista. Dos arreglos: en las listas el navegador
  ya no reajusta el scroll por su cuenta (`overflow-anchor: none`; con la franja de la semana pegada arriba elegía mal la
  referencia), y durante medio segundo tras tocarla la ficha se mantiene donde estaba aunque algo empuje (la foto al cargar,
  un repintado). Si mueves el dedo, no interfiere.

## v131 · «Activar modo completo» (2026-11-30)
- Como la app arranca en modo sencillo, el interruptor del menú ⋮ y de ☰ Más se llama ahora «Activar modo completo»: apagado =
  modo sencillo; encendido = se ve todo.

## v130 · Iconos del Mapa desde el zoom 11 (2026-11-30)
- Sin Modo pateo ni guachincheo hay muchos menos puntos, así que los iconos de cada tipo se ven ya desde el zoom 11 (antes 12).
  En los dos modos sigue siendo desde el 12. La etiqueta del zoom lo dice.

## v129 · Foto de fondo en los conciertos Candlelight (2026-11-30)
- Los eventos «Candlelight: …» (14 ahora, de Fever y de Turismo de Tenerife) llevan de fondo la foto del piano entre velas que
  dio el usuario, suave y con la misma máscara que las salas (Auditorio, Leal, Guimerá). `fotos/salas/candlelight.webp`
  (960 px, sin EXIF), precacheada.

## v128 · «Modo pateo» (2026-11-30)
- En el Mapa, «🥾 Modo senderista» pasa a llamarse «🥾 Modo pateo».

## v127 · Planes sin «¿Algo más?» (2026-11-30)
- Para simplificar, el bloque final de Planes «¿Algo más?» (➕ Plan, 🎲 Sorpréndeme, 🎭 ¿Qué hay?) no sale por ahora. El código
  sigue (`rapidosHTML`); los planes se proponen desde el calendario («＋ Plan este día»).

## v126 · Franjas de las semanas legibles en tema oscuro (2026-11-30)
- En modo sencillo con tema oscuro, el título de cada semana salía en gris sobre la franja de color (le ganaba la regla
  general de los títulos). Ahora siempre en blanco, también el número de eventos.

## v125 · Dibujo de la categoría más grande en cada evento (2026-11-30)
- El dibujo de la esquina inferior derecha de cada evento (Música, Fiestas, Deporte, Expos, Ferias, Otros) pasa de 1,15 a 2,3 rem,
  en Eventos, Teatro y ¡Nuevo!; el texto deja su hueco a la derecha para no meterse debajo.

## v124 · Semanas bien separadas en Eventos y Teatro (2026-11-30)
- Cada semana empieza con una franja de color con su nombre y cuántos eventos tiene: «Este finde y estos días» en rojo
  canario y las siguientes alternando azul y amarillo oscuro, con una raya del mismo color a la izquierda de sus eventos.
- La franja se queda pegada arriba mientras bajas por esa semana y la empuja la siguiente: siempre se ve en qué semana estás.
  También en el modo sencillo.

## v123 · Modo sencillo: los 3 findes en la rueda (2026-11-30)
- En modo sencillo, la rueda de Planes también se desliza a la derecha dos veces: este finde, el que viene y en 2 semanas (con
  sus puntitos). La rueda, algo más baja para que quepan los puntitos sin tapar la barra.

## v122 · El botón «atrás» del móvil lleva a Planes (2026-11-30)
- Desde cualquier pestaña (o desde Explorar, Teatro, Cine y el Tiempo abiertos desde Más), «atrás» vuelve a Planes. Desde
  Planes, «atrás» sale de la app como siempre. También al abrir la app en otra pestaña.

## v121 · Modo sencillo: Mapa en la barra, Explorar en Más (2026-11-30)
- Barra de abajo del modo sencillo: Planes · Mapa · Eventos · Grupo · Más. Explorar (la lista) pasa a ☰ Más, con Teatro y Cine.

## v120 · Mapa: Modo senderista y Modo guachincheo (2026-11-30)
- Senderos (159) y guachinches (97) llenaban el mapa: salen de los filtros de arriba y van debajo del mapa como
  «🥾 Modo senderista» y «🍷 Modo guachincheo» (uno bajo el otro, centrados). Con un modo, solo ese tipo (en senderista, con
  sus trazados al acercar); sin modo, el resto con los filtros de arriba (centrados, 4 por fila). Tocar un filtro de arriba
  quita el modo. «Ver en el mapa» de un sendero o guachinche abre su modo.

## v119 · Filtros del Mapa en 3 filas fijas (2026-11-30)
- Los tipos del Mapa ya no van en una fila que se desliza de lado: rejilla de 4 por fila (3 filas), quietos. Era la única fila
  más ancha que la pantalla en el Mapa y la sospechosa de descuadrarlo en modo sencillo.

## v118 · Eventos sin trozos en negro (miniaturas propias) y palabras hasta fin de 2027 (2026-11-30)
- Causa real de que Eventos se pintara a trozos: las miniaturas eran las fotos originales de las agendas (1200 px o más, hasta
  700 KB). Con 80-260 en la lista, el móvil se quedaba sin memoria al desplazar. Ahora cada evento tiene su miniatura de 160 px
  (WebP, ~6 KB, sin EXIF) en `fotos/ev/`, hecha por `herramientas/miniaturas_eventos.py` (eventos.yml y noticias.yml; borra las de
  eventos que ya no están). La foto grande solo al abrir la ficha. Sin miniatura todavía → sin foto en la lista.
- Palabra canaria: 5 más para lo que queda de 2026 (pejín, alpispa, rancho, trucha —semana de Nochebuena— y rosquete) y las 52
  para cada semana de 2027 (desde el lunes 4 de enero). Cada palabra lleva su lunes; después se repiten las de 2027.

## v117 · Portada con saludo y palabra canaria de la semana (2026-11-30)
- La portada de Planes solo lleva «Buenos días / Buenas tardes / Buenas noches, <nombre>» y «📖 Palabra canaria de la semana»
  sobre el pase de fotos. Fuera las líneas de planes, eventos, tiempo y mejor día.
- Al tocarla se despliega la definición literal y el ejemplo del «Diccionario básico de canarismos» de la Academia Canaria de la
  Lengua, con enlace a la entrada (y el crédito de la foto). Otro toque la pliega.
- 52 palabras en `palabras.js` (generado con `herramientas/palabras_acl.py`), una por semana y la misma para todos; sin conexión.

## v116 · Los ✅ de Explorar sin fiestas ni senderos (2026-11-30)
- En cada municipio de Explorar, «N ✅ · total» ya no cuenta las fiestas y eventos ni los senderos (siguen saliendo en la lista).

## v115 · El modo sencillo ya no se quita solo; rueda más grande (2026-11-30)
- Fallo: el interruptor se reconocía por `data-sencillo`, el mismo nombre que lleva la página entera en modo sencillo, así
  que cualquier toque en la pantalla lo apagaba. Ahora el botón es `data-alternasencillo`.
- En modo sencillo, la rueda de Planes ocupa el alto libre de la pantalla (mínimo el de siempre).

## v114 · Sin trozos en negro al desplazar (2026-11-30)
- Fuera `content-visibility` también de las fichas cerradas: al bajar rápido, el móvil dejaba zonas negras hasta pintarlas.
  Ahora la lista entera se pinta de una vez (abrir una ficha sigue siendo instantáneo).
- La foto de fondo de las salas y cines, sin filtro de color (una capa menos que pintar por tarjeta).

## v113 · El modo sencillo, por defecto (2026-11-30)
- La app arranca en 🌿 modo sencillo (también para quien ya la tenía, salvo que lo hubiera apagado). El modo completo se
  pone a mano: menú ⋮ o ☰ Más → desactivar «Modo sencillo». Se recuerda en cada móvil.
- Las pruebas (`pruebas/comun.js`) abren en modo completo salvo `abrir({ sencillo: true })`.

## v112 · 🌿 Modo sencillo (2026-11-30)
- Interruptor «🌿 Modo sencillo» en el menú ⋮ y arriba en ☰ Más (se recuerda en este móvil; se quita igual).
- Barra de 5 pestañas: Planes, Explorar, Eventos, Grupo y Más. Mapa, Teatro y Cine se abren desde Más.
- Planes: solo la portada y la rueda de este finde (sin calendario, «¿Algo más?» ni otros findes).
- Fichas: foto, descripción, quién del grupo fue o quiere ir, las 3 marcas y 🌐 Google Maps (sin estrellas, niños, nota,
  compartir ni fuente). Eventos: sin ¡Nuevo!, dibujos ni filtros; solo este finde y el siguiente.

## v111 · Sin huecos vacíos al desplazar Eventos (2026-11-30)
- Al bajar por Eventos, a veces la lista se cortaba y quedaba un hueco negro: las semanas llevaban `content-visibility` (v105)
  y en algunos móviles se quedaban con el alto estimado. Ahora solo lo llevan las fichas cerradas (pequeñas); abrir una ficha
  sigue siendo rápido.

## v110 · Categoría en la esquina del recuadro y favoritos junto a plegar (2026-11-30)
- El dibujo de la categoría (Música, Fiestas, Teatro…) ya no va encima de la foto: va en la esquina inferior derecha de cada
  recuadro, en la lista de Eventos y Teatro y en ¡Nuevo! (al abrir una ficha se oculta).
- «💛 Solo mis favoritos» va en la misma fila que «Desplegar todo / Plegar todo» (a la izquierda), en Eventos y Teatro.

## v109 · Orden por fecha y «Solo mis favoritos» (2026-11-30)
- Eventos y Teatro, en orden cronológico dentro de cada semana (por el día en que empiezan; a igual día, primero lo destacado
  y con foto). Antes mandaba la «importancia» y, p. ej., algo del 1 de diciembre salía detrás de lo del 6.
- Botón «💛 Solo mis favoritos» en Eventos y Teatro (municipios, áreas y teatros de Más → Favoritos; se recuerda). Sin
  favoritos marcados, un aviso para marcarlos y «Ver todo».

## v108 · Eventos y Teatro plegados de entrada (2026-11-30)
- En Eventos y Teatro solo sale abierta «Este finde y estos días»; el resto de semanas, plegadas (para no saturar). Lo que
  abras o cierres se recuerda mientras usas la app; «Desplegar todo» / «Plegar todo» siguen. Al saltar a un evento (desde la
  búsqueda, ¡Nuevo! o la rueda) se abre su semana.

## v107 · Favoritos sin corazones «pegados» y menú que se cierra solo (2026-11-30)
- Favoritos: los municipios de un área marcada (p. ej. Santa Cruz + La Laguna) salían con 💛 aunque no los hubieras marcado y
  no se podían desmarcar. Ahora el 💛 solo sale en lo que marcas tú; lo que entra por un área va con borde de puntos.
- Los cines favoritos ya no se ponen los primeros en la cartelera (los 💛 no cambian el orden, como en Eventos).
- Menú ⋮: se cierra al tocar fuera (aunque sea otro botón o una pestaña) o al desplazar la página.

## v106 · Rueda con fondo limpio (2026-11-30)
- El marco de la rueda de Planes deja el tinte verde y la sombra interior («se veía sucio»): fondo del color de las tarjetas
  (blanco en claro, gris oscuro en oscuro), borde fino neutro y una sombra suave hacia fuera.

## v105 · Favoritos sin reordenar y fichas que abren más rápido (2026-11-30)
- Los 💛 ya no cambian el orden de los eventos (Eventos, Teatro, rueda): solo llevan el corazón (pedido del usuario).
- Rendimiento: `content-visibility: auto` en las fichas cerradas y las semanas: el navegador no maqueta ni pinta lo que no
  está en pantalla. Abrir una ficha pasa de ~130 a ~65 ms en el ordenador de pruebas (en el móvil, proporcionalmente); el salto
  directo a una ficha lejana sigue funcionando. Lo que tarda además es la foto grande, que se descarga al abrirla la primera vez.

## v104 · Eventos a 2 meses y cabecera más clara (2026-11-30)
- Eventos se abre en «Próximos 2 meses» (antes «Próximo mes»: llegaba hasta el finde del 2-3 de enero) y recuerda el periodo
  que elijas (`esc.evrango`). Los datos ya llegan a un año vista: «Próximo año» enseña todo.
- Cabecera: el icono del grupo y tu emoji, cada uno en su circulito y uno al lado del otro (antes superpuestos).

## v103 · Categorías sin marcos y sello diminuto en las miniaturas (2026-11-30)
- Categorías de Eventos: sin el recuadro que las contenía, sin los bordes de cada dibujo y sin «Todas / Ninguna».
- Miniaturas de eventos (lista y ¡Nuevo!): la foto (o un recuadro vacío) con el dibujo de su categoría muy pequeño, en un
  circulito abajo a la derecha (antes un fallo de estilo lo estiraba a toda la miniatura). Los avisos de ayuntamiento también.
- ¡Nuevo!: la fecha en un hueco fijo; los títulos empiezan todos a la misma altura.

## v102 · Taco solo para 2 días (2026-11-30)
- 2 días: un taco con los dos días y un punto en medio («19 • 20»); 3 días o más: hojita de inicio → hojita de fin
  (con 3 días y dos puntos no cabía).

## v101 · Fechas de varios días, miniaturas con categoría, plegar todo y aire bajo la franja (2026-11-30)
- Fecha de los eventos: 1 día = una hojita; 2-3 días = un taco con los días seguidos («4·5·6») y hojas asomando detrás;
  más días = hojita de inicio → hojita de fin. En las fichas, la fecha ocupa siempre el mismo hueco (miniaturas alineadas).
- Miniaturas de los eventos: la foto con el dibujo de su categoría en un circulito en la esquina; sin foto, el dibujo de la
  categoría (Música, Fiestas, Deporte…).
- Eventos y Teatro: «▾ Desplegar todo» / «▴ Plegar todo» encima de la lista (pliega o abre todas las semanas).
- Más aire entre la franja canaria de la cabecera y lo de debajo.

## v100 · Orden Eventos · Teatro · Cine y «¡Nuevo!» de cada uno (2026-11-30)
- Barra de abajo: 🏠 Planes · 🧭 Explorar · 🗺️ Mapa · 🎟️ Eventos · 🎭 Teatro · 🎬 Cine · 👥 Grupo · ☰ Más.
- «¡Nuevo!»: en Eventos, lo de sus categorías (música, fiestas, deporte…); en Teatro, solo teatro; en Cine, ninguno. El punto
  rojo de la barra, igual: Eventos y Teatro, cada uno lo suyo.

## v99 · Dibujo de Música a tamaño completo (2026-11-30)
- `icons/cat/musica.webp`: recorte cuadrado con zoom (cascos en el centro, micrófono y disco cortados por los lados) que llena
  la tarjeta de arriba abajo, sin el borde ni el rótulo (pedido del usuario).

## v98 · Dibujo de Música y Cine y Teatro por separado (2026-11-30)
- Música lleva el dibujo del usuario (micrófono, cascos, disco y notas, sin el rótulo): `icons/cat/musica.webp`, cuadrado de
  240 px con el verde del dibujo arriba y abajo; precacheado (sale `ninos.webp` de la caché).
- Pestañas (8): 🏠 Planes · 🧭 Explorar · 🗺️ Mapa · 🎟️ Eventos · 🎬 Cine · 🎭 Teatro · 👥 Grupo · ☰ Más. Por dentro siguen
  siendo la vista «cultura» con `culSec`; sin el conmutador Cine/Teatro. El punto de novedades va en Teatro.
- Buscador: opciones «Cine» y «Teatro». Prueba `cultura` al día.

## v97 · Cartelera: cada mañana y repesca a mediodía (2026-11-30)
- SensaCine solo deja leer las sesiones del día (los demás días están cerrados a programas): la cartelera se sigue leyendo cada
  día, ahora a las 5:41 y, de repesca, a las 11:17 (UTC ≈ Canarias en invierno), por si GitHub retrasa o salta la primera
  (pasa: el 29 se hizo a las 15:50 y el 30 no se hizo sola). Si la del día ya estaba, la repesca no sube nada.
- Cabecera: «🎬 Sesiones de hoy · lun 30 nov» o, si aún no ha llegado, «Sesiones del domingo 29 nov» con el aviso.
- Decisión del usuario: diaria con repesca (no dos veces por semana: las horas cambian de un día a otro).

## v96 · Cabecera de la cartelera en una fila (2026-11-30)
- «🎬 Cartelera de hoy · lun 30 nov» (o «del dom, 29 nov» si aún no se ha leído la de hoy) en una sola fila, y debajo
  «Se actualiza cada mañana». GitHub retrasa mucho las lecturas programadas (ayer, de 6:41 a 15:50 UTC).

## v95 · Favoritos solo desde Más y teatros favoritos (2026-11-30)
- Los favoritos se marcan solo en ☰ Más → 💛 Favoritos. Fuera «🤍 Marcar como favorito» de la cartelera (queda « · 💛 tu cine»
  si lo es) y el corazón tocable de los banners de Explorar (sale 💛 solo si el municipio es favorito).
- Nuevo grupo «🎭 Teatros y salas» en Favoritos: Teatro Leal, Guimerá, Auditorio de Tenerife, Teatro El Sauzal, Espacio Mutua
  Tinerfeña, Café Teatro Rayuela, Unión Tejina, Príncipe Felipe y Auditorio Infanta Leonor (`esc.favteatros`). Sus eventos
  (por lugar, nombre o descripción) llevan 💛 y salen primero en Eventos, Cartelera y la rueda.

## v94 · ¡Nuevo!, avisos como eventos y marcas bien visibles (2026-11-30)
- «Nuevo en la agenda» se abre desde un banner rojo centrado con fondo de destellos que solo dice «¡Nuevo!» (punto blanco si hay sin ver).
- Fuera la bandeja «Por revisar»: los avisos de los ayuntamientos con fecha entran directamente como eventos (con VERIFICAR y
  «📰 ayuntamiento» en Nuevo). Si uno no interesa, ✖️ No.
- Marcas en cada ficha, de un vistazo: etiqueta a la derecha y tinte — 🔖 Quiero ir (azul), ✅ Visitado (verde),
  📅 Plan (morado, si el grupo tiene un plan ahí) y ✖️ No me interesa (gris, apagada, tachada y más estrecha).
- Repetidos entre agendas: también cuando todas las palabras del nombre corto están en el largo el mismo día. Las reglas
  «parecidas» solo se aplican entre agendas distintas (antes se juntaban obras distintas de un mismo festival).
- Prueba `revision` rehecha para el nuevo comportamiento.

## v93 · Música a Eventos, pestaña «Cartelera» y sin «Con niños» en eventos (2026-11-30)
- Eventos: «🎵 Música» es la primera categoría (sale de Cultura; sin dibujo todavía, su emoji en una tarjeta del mismo estilo;
  a quien ya tenía categorías guardadas se le marca sola una vez). Fuera la categoría «Con niños»: sus eventos pasan a «Otros»
  (cada uno decide si es para niños). El filtro 🧸 de Explorar (sitios) sigue.
- La pestaña Cultura pasa a llamarse «Cartelera», con 🎬 y 🎭 uno medio encima del otro; dentro, solo Cine y Teatro.
- Rueda de Planes: «⤢ Expandir» / «⤡ Contraer» en la esquina superior derecha.
- Pruebas `cultura`, `novedades` y `favoritos` al día.

## v92 · Fuera «Sin fecha» (2026-11-30)
- Decisión del usuario (opción B): se quita la caja «Sin fecha» del final de Eventos (avisos de ayuntamientos sin día concreto).
- «📰 Por revisar» se queda, al final de Eventos y plegado de entrada: ✓ lleva un aviso con fecha a Eventos para todo el grupo.
  Los avisos con fecha también salen en «Nuevo en la agenda» con 📰.

## v91 · Hojita de calendario en los eventos y fotos en Nuevo (2026-11-30)
- Cada evento (Eventos, Teatro, Música, búsquedas…) lleva al principio de su cabecera la hojita con el día y el mes de su
  próxima fecha; debajo del nombre, el día de la semana, «hasta …» si dura varios días y el municipio (sin repetir la fecha).
- Nuevo en la agenda: a la derecha, la foto o cartel del evento (agendas: su imagen; avisos: la de la noticia) con su icono
  de categoría encima; sin foto, solo el icono.

## v90 (sin cambio de versión) · Tickety vuelve a leerse (2026-11-30)
- La lectura automática de hoy sí recibió las listas de Tickety (1.702 tarjetas, 49 eventos de Tenerife): el vacío de ayer fue
  pasajero, y ahora ya no borraría nada. La lista «fiestas y clubes» de Tickety ya no existe (404): fuera del lector.

## v90 · Animaciones ligeras (2026-11-30)
- Solo CSS con `transform` y `opacity` (las mueve la tarjeta gráfica, no frenan la app); con «reducir movimiento» del móvil, ninguna.
- Al cambiar de pestaña: la vista aparece con un fundido y sus primeras tarjetas suben en cascada (no al repintar dentro de la misma).
- Pestañas de abajo: la pastilla del icono «salta» al elegirla. Botones y filas se hunden un poco al pulsarlos.
- Desplegables (fichas, semanas, Novedades…): su contenido aparece suave, solo cuando los abre la persona.
- Marcas, estrellas y tema: pequeño «pop» al marcar. Menú ⋮: se despliega desde su esquina; buscador: entra desde arriba,
  y sus resultados aparecen suaves. Punto de novedades: late 3 veces. Aviso «¿Seguro?»: aparece con un pequeño zoom.
- La rueda de Planes y las pantallas de cine no llevan transición (se mueven fotograma a fotograma).

## v89 · «Hoja de calendario» en Nuevo, Por revisar y Sin fecha (2026-11-30)
- Cada fila lleva a la izquierda la fecha como una hojita de calendario (mes en rojo arriba, día grande; «?» sin fecha), el título
  en negrita sin subrayar (máx. 2 líneas) y debajo una sola línea gris (municipio · lugar · hasta… · 📰 ayuntamiento / agenda).
- Nuevo en la agenda: agrupado por «Anunciado hoy / ayer / hace N días»; toda la fila se toca (ficha con entradas, o la web del
  aviso); punto rojo en lo que no has visto. Sin el botón «Ver ›» ni dos iconos por fila.
- Por revisar y Sin fecha: mismas filas, con ✓ y ✕ a la derecha. Se siguen mostrando todos los avisos (decisión del usuario).

## v88 · Retoques de Eventos y la rueda (2026-11-30)
- Categorías de Eventos sin el circulito con ✓: la marcada se ve en color y las demás apagadas.
- Rueda: «⤢ Ver todos» pasa a «⤢ Expandir» (y «⤡ Contraer»), más visible (verde, con sombra) y dentro de la esquina superior izquierda.
- Fuera el enlace «Todos los eventos ›» de Planes: a Eventos se va con la barra de abajo.

## v87 · Icono de cada grupo en la cabecera (2026-11-30)
- Cada grupo tiene su icono (16 para elegir en Grupo → ⚙️ Ajustes del grupo; lo cambia cualquiera del grupo y lo ven todos).
  Se guarda en `grupos/{gid}.icono`; reglas: `icono` permitido al crear y como único cambio de un miembro (texto de 1-16).
- Cabecera: el icono del grupo y tu emoji juntos, delante de la lupa; al tocarlos se abre el menú (para cambiar de grupo).
- Planes ya no lleva los botones de grupos bajo la bandera; la rueda crece a 25 rem (≈ 363 px).
- Menú ⋮, selector de Grupo y título del grupo con su icono. Pruebas: comun.js sabe actualizar el documento del grupo.

## v86 · Cabecera más limpia, letra en ⋮ y recuadro en Eventos (2026-11-30)
- Cabecera: solo 🔍 y ⋮ (el botón con tu nombre se quita: tu perfil ya está en el menú ⋮).
- Menú ⋮: sin «Más opciones»; nuevo «Letra» con 3 botones (Compacta · Normal · Grande), como los del tema.
- Eventos: las categorías dentro de un recuadro verde como el selector de Cultura, con los dibujos algo más pequeños.
- Grupo: «Código para invitar» va debajo de «Nadie ha ido todavía».

## v85 · «Nuevo en la agenda» = recién anunciado (2026-11-30)
- Objetivo (usuario): enterarse en cuanto se anuncia algo (p. ej. un concierto) para apuntarse y pillar entradas.
- Las agendas (Turismo, Auditorio, Tickety, Fever) se leen cada mañana, no solo lunes y jueves.
- «Nuevo» = encontrado por primera vez en los últimos 7 días (antes 21), que aún no ha empezado ni empieza en menos de 3 días;
  cada uno dice «hoy / ayer / hace N días» y cuánto falta. Incluye los avisos de los ayuntamientos con fecha sin decidir (📰).
- Tickety: desde GitHub sus listas llegaron vacías (0 tarjetas) y el lector guardó una agenda vacía. Ahora, si una web no da sus
  listas, se conserva la última lectura buena (Tickety y Fever) y el registro apunta el código de respuesta. Sin saltarse nada.
- data/agenda_tickety.json repuesto (49 eventos) sin fecha de novedad: el 28 fue el primer día de Tickety, no el de sus anuncios.

## v84 · Menú ⋮ en la cabecera y buscador de todo (2026-11-30)
- ⋮ en la fila de «Escapadas» (en lugar del botón 🌓): un desplegable con tu perfil, tus grupos (tocar uno = cambiar a él),
  el tema (🌓 Auto · ☀️ Claro · 🌙 Oscuro), «Más opciones» y la versión. Se cierra al tocar fuera o con Escape.
- 🔍 La lupa abre un buscador a pantalla completa que busca en todo, agrupado: municipios, sitios, eventos (con fecha), películas
  de hoy (una fila por película con sus cines), planes del grupo, festivos del próximo año y opciones de la app (tiempo, favoritos,
  diario…). Ordena por relevancia (primero lo que lo lleva en el nombre). Cada resultado lleva a su sitio en la app.
- Prueba nueva: `pruebas/menu_busca.js`.

## v83 · El pasaporte ya no aparece y desaparece en Más (2026-11-30)
- Al abrir la app, hasta que llega el grupo de la nube, la app creía que no había grupo y sacaba el pasaporte en Más; al
  cargar el grupo, lo quitaba (con grupo va en Grupo). Ahora, si el móvil recuerda un grupo (`esc.grupo`), cuenta como «en
  grupo» desde el principio (`grupoEsperado()`): el pasaporte solo sale en Más si de verdad no hay grupo.

## v82 · «Favoritos» en Más (2026-11-30)
- La fila «Mis lugares y cines» de ☰ Más pasa a llamarse «💛 Favoritos» (pedido del usuario). Dentro, lo mismo.

## v81 · Tiempo en Más y «Con ganas de ir» en Grupo (2026-11-30)
- 🌤️ Tiempo deja de ser pestaña (quedan 7): es la primera fila de ☰ Más y abre su página de siempre (mapita, finde y
  próximos días) con «‹ Más» para volver; la pestaña Más queda marcada mientras tanto.
- 🔖 Con ganas de ir (y el contador) sale de Planes y pasa a Grupo, justo debajo del pasaporte (`ganasHTML()`). Sin grupo,
  en Más → «Pasaporte y con ganas de ir».
- Pruebas `tiempo_planes` y `favoritos` al día.

## v80 · Portada compacta y rueda más grande (2026-11-30)
- Tarjeta de bienvenida de Planes en dos líneas: «Buenas tardes, … 👋 · ESTE FINDE · 4-6 DIC» y, debajo, planes · eventos ·
  mejor día seguidos. Pasa de unos 150 px a unos 90 px de alto.
- La rueda de Planes crece de 19,5 a 23 rem (unos 334 px) con ese espacio.

## v79 · Fondo de las películas en degradado (2026-11-29)
- La ilustración del cine en cada película es casi transparente a la izquierda (donde va el texto) y va subiendo hasta
  la derecha, donde queda como antes (máscara 5 % → 15 % → 50 % → 100 %). Vale también para el telón de los cines sin foto.

## v78 · Auditoría 2: ficha, mapa, Más y Grupo (2026-11-29)
- Ficha: las marcas (🔖 ✅ ✖️) justo bajo la descripción; ⭐ (solo con ✅), «🧸 Bien con niños» y «📝 Añadir nota» solo tras marcar;
  sin «Nadie más del grupo lo ha marcado»; VERIFICAR como etiqueta pequeña que se abre; fuente y 🌐 📤 🗺️ en iconos al pie.
- Mapa: tipos en una fila deslizable; el texto de ayuda solo las primeras veces (`verPistas`).
- Más: una lista de filas finas (como los ajustes del móvil) y «Borrar mis marcas» aparte, en rojo.
- Grupo: «Nadie ha ido todavía» solo cuando el grupo ya ha estrenado algo; unirse/crear, salir y cerrar sesión en «⚙️ Ajustes del grupo».
- Arreglo: el icono ☰ de la pestaña Más desaparecía al estar activa (verde sobre verde).
- Pruebas puestas al día: avisos, ninos_fiestas, pasaporte y senderos (las dos últimas ya fallaban antes por cambios viejos).

## v77 (sin cambio de versión) · Fechas de las noticias de Arona (2026-11-29)
- La web de Arona pone la fecha del día en su cabecera («Domingo 29/11/2026») y el lector la tomaba como fecha del evento:
  noticias pasadas (ExpoMarket del 7-8 de noviembre, carreras ya celebradas) salían «hoy». Ahora la fecha se busca solo en
  las frases de la noticia (`resumen()`), y lo pasado se descarta. Solo cambia el lector: la app sigue en v77.

## v77 · Auditoría: menos fricción y menos ruido (2026-11-29)
- Explorar: buscador y una fila de tipos que se desliza; Especial, Tus marcas y El grupo en «⚙️ Más filtros (n)», plegado
  (se recuerda en `esc.fmmas`; se abre solo si hay alguno puesto).
- Por revisar: el lector se queda solo con las frases de la página (fuera menús, horas y precios sueltos: `resumen()`), quita
  el titular repetido y descarta ofertas de empleo («buscan personal»…); la app también las oculta (`REV_NO`). Filas compactas
  con ✓ (añadir) y ✕ (descartar).
- Rueda de Planes: sin la línea «N eventos»; «↕ gira aquí» y «desliza ↔» solo las 3 primeras veces (`esc.pistas`).
- Calendario: un solo título; la leyenda tras «?»; el día suelto ya no repite su recuadro: una línea «¿Puedes?».
- Con ganas de ir vacío: una línea y sin contadores hasta que haya alguna marca.
- La versión sale solo al pie de ☰ Más; en Eventos y Cultura, un punto rojo en vez de 9 / 9+.
- Fechas cortas en tarjetas y listas («18 dic – 5 ene · Santa Cruz», `fechaCorta`, `muniCorto`).
- Pie de Eventos y Cultura plegado: «📚 De dónde salen los eventos ›» (fuentes y Tomaticket dentro).
- Arreglo: `CACHE` de sw.js se había quedado en v59 desde la v60; vuelve a ir igual que las otras dos (v77).
- Pruebas `colecciones` y `novedades` al día (abren los plegados).

## v76 (sin cambio de versión) · Lecturas automáticas sin choques (2026-11-29)
- La lectura de agendas de la v73 falló al subir: otra ejecución (la de la v72) había subido los mismos archivos mientras
  tanto y el rebase chocó. Ahora, en agendas, cine y ayuntamientos: `git pull --rebase -X theirs` (gana lo recién leído) y
  hasta 3 intentos.

## v76 · Categorías de Eventos pequeñas (2026-11-29)
- Las 6 categorías con dibujo, en una sola fila: dibujos cuadrados pequeños y nombre en letra pequeña («Expos» en vez de
  «Exposiciones»). La rejilla pasa a ocupar unos 110 px de alto.

## v75 · Dibujos en las categorías de Eventos (2026-11-28)
- Las 6 categorías de Eventos (Fiestas, Deporte, Exposiciones, Ferias, Con niños, Otros) llevan los dibujos que aportó el
  usuario (lámina recortada: `icons/cat/<clave>.webp`, 240 px, ~9 KB, precacheados). Tarjeta con el dibujo arriba y el
  nombre debajo; marcada con borde verde y ✓, sin marcar en gris apagado.

## v74 · Ilustraciones de los cines (2026-11-28)
- El usuario aportó una lámina ilustrada con los 5 cines; recortada en 5 franjas (`fotos/cines/<id>.jpg`, 960 px, sin metadatos):
  Meridiano, Multicines La Laguna, La Villa (La Orotava), Zentral Center y X-Sur (Gran Sur). Cada película lleva de fondo, suave,
  la de su cine; crédito «ilustración del grupo». Precacheadas para ir sin conexión.

## v73 · Fever: eventos de Tenerife (2026-11-28)
- Nueva fuente automática: Fever (feverup.com/es/tenerife; robots.txt lo permite). `herramientas/agenda_fever.py` →
  `data/agenda_fever.json` (lunes y jueves). Solo categorías de eventos (conciertos, Candlelight, teatro y comedia, monólogos,
  danza, ballet, cine), no tours ni restaurantes. Datos del bloque schema.org «Event» de cada plan; municipio por coordenadas
  (sitio del catálogo más cercano). Planes con sesiones durante meses: la próxima sesión («hay más fechas»).
- Hoy: 20 eventos (casi todos Candlelight en el Espacio Mutua Tinerfeña, La Laguna; The Jazz Room en Adeje; monólogos);
  19 nuevos en la app.

## v72 · Tickety: eventos de Tenerife (2026-11-28)
- Nueva fuente automática: Tickety (tickety.es; robots.txt solo cierra /admin/), que vende el Teatro Leal, el Teatro El Sauzal,
  Aguere Cultural, el Café Teatro Rayuela, festivales… `herramientas/agenda_tickety.py` → `data/agenda_tickety.json` (lunes y
  jueves con las demás agendas). Tickety vende en toda España (~2.000 tarjetas): en las listas cada tarjeta dice su lugar y
  solo se abren las de Tenerife (3 min). Municipio por la dirección (sin la provincia del final, que incluye otras islas);
  categoría por la lista donde sale (conciertos → música, teatro → teatro).
- Hoy: 53 eventos de Tenerife; 44 nuevos en la app (los otros ya estaban). Cultura → Música gana 26 conciertos.
- Repetidos entre agendas: además del nombre exacto, mismo día y mismas 2 primeras palabras con peso.
- Revisadas otras ticketeras: Tomaticket (Cloudflare) y El Corte Inglés (403) bloquean a los programas → no se leen.

## v71 · Tomaticket, por enlace (2026-11-28)
- Tomaticket bloquea a los programas con Cloudflare (ni siquiera deja leer su robots.txt): no se lee automáticamente.
- En Eventos (al final) y en Cultura → Teatro / Música: «🎟️ Más en Tomaticket», que abre una búsqueda (Google limitado a
  tomaticket.es y Tenerife). Lo que se encuentre, el grupo lo añade con «➕ Añadir un evento».
- «Harry Sinfónico» (visto por el usuario en Tomaticket): no se encontró fuente con fecha y lugar en Tenerife; no se añade.

## v70 · Preparado para las fotos de los cines (2026-11-28)
- Búsqueda a fondo de fotos libres de los 5 cines (Wikimedia Commons por nombre, por coordenadas y por categorías; Wikipedia):
  no existe ninguna, ni de sus centros comerciales. Las de Yelmo, SensaCine o Google tienen derechos: no se usan.
- Decisión del usuario: las fotos las hace el grupo. `FOTOS_CINE` (eventos.js) + `fotos/cines/<id>.jpg` (instrucciones en
  `fotos/cines/LEEME.md`): con foto, las películas de ese cine la llevan de fondo (como las salas de teatro) y el crédito al pie;
  sin foto, el telón.

## v69 · Foto del Teatro Leal en sus obras (2026-11-28)
- La agenda de Turismo de Tenerife da la dirección, no el nombre de la sala: ahora se mira también la descripción («llega al
  Teatro Leal…») y la calle del Leal (Obispo Rey Redondo, según Wikipedia). Teatro: 30 de 36 obras con la foto de su sala
  (las otras 6 son en hoteles, un cine, el Teatro Unión de Tejina, el Recinto Ferial…, sin foto en la app).
- Cines: siguen sin fotos libres (Wikimedia Commons no tiene de ninguno y SensaCine no da la dirección); el telón dibujado de
  las películas, algo más visible.

## v68 · Portada legible (2026-11-28)
- El saludo, «Este finde» y las líneas de la portada de Planes se leen sobre cualquier foto: velo más oscuro detrás del texto
  (y algo arriba), foto al 72 %, sombra marcada en las letras y el crédito de la foto en una pastilla oscura.

## v67 · Foto de la sala en cada tarjeta (2026-11-28)
- Obras y conciertos: cada tarjeta lleva de fondo, muy suave y difuminada hacia la izquierda, la foto de SU sala (Auditorio de
  Tenerife, Teatro Leal o Teatro Guimerá; fotos de sus fichas, Wikimedia Commons) según el lugar de la agenda. 91 de 97
  conciertos y 28 de 36 obras; el resto, sin foto.
- Películas: no hay fotos libres de los cines en Wikimedia Commons (y no se usan fotos con derechos ni de otros cines): cada
  tarjeta lleva un telón rojo dibujado, muy suave. Fuera el fondo grande detrás de la lista.

## v66 · Tiempo con pestaña, fondos visibles y categorías más finas (2026-11-28)
- 🌤️ Tiempo vuelve a ser pestaña, entre Cultura y Grupo (8 pestañas), con el mapita por zonas arriba; sale de Planes.
- Fondo de foto que ahora sí se ve: capa fija detrás de la lista mientras bajas (antes la foto se estiraba por toda la lista
  y quedaba tapada). Cine: foto del municipio del cine; Teatro: Teatro Guimerá; Música: Auditorio de Tenerife. Tarjetas algo
  transparentes. (En las pruebas, la foto de Las Teresitas salía gris porque ya la había cargado el pase de la portada.)
- Categorías de Eventos sobrias: icono en un círculo; la marcada con tinte suave, borde y ✓ (antes bloques verdes macizos).
- ¿Algo más?: al tocar Plan, Sorpréndeme o ¿Qué hay? la pantalla ya no se desplaza (el botón se queda donde estaba).

## v65 · Secciones de Planes y rueda ampliable (2026-11-28)
- Planes: cada sección en su panel con una franja de color arriba (findes naranja, calendario azul, con ganas rosa, ¿algo más?
  verde, tiempo celeste) y más espacio entre ellas: se nota al pasar de una a otra.
- Rueda algo más grande (19,5 rem, tarjetas de 5,3 rem). Botón «⤢ Ver todos» arriba a la izquierda del recuadro: los eventos en
  cascada; «⤡ Rueda» vuelve. Se recuerda (`esc.ruedaexp`) y la página no salta.

## v64 · Ruleta de cines fluida (2026-11-28)
- La pantalla del centro se enciende en amarillo mientras deslizas (antes, al pararse y repintar todo).
- Al parar (evento «scrollend» o 140 ms sin moverse) solo se cambia la lista de películas, no toda la pestaña.
- Perspectiva en el contenedor y medidas una sola vez: cada fotograma solo mueve. Tocar una pantalla la centra con suavidad.

## v63 · Museo de Agache (2026-11-28)
- Nuevo sitio: Museo Arqueológico, Costumbrista y Naturalista del Tagoror Cultural de Agache (El Escobonal, Güímar), propuesto
  por el usuario. Fuente: ficha del blog «Güímar Tenerife»; coordenadas: las de El Escobonal en Wikipedia (el museo está en la
  plaza San José). ⚠️ VERIFICAR ubicación exacta y horario (el blog dice L-V 16:30-20:00). Sin teléfono ni correo.

## v62 · Cines como pantallas y «Nuevo» arriba (2026-11-28)
- Cultura → Cine: los cines son pantallas en una ruleta que se desliza de lado (como la rueda de Planes); la del centro,
  iluminada, es la elegida. Así se distingue del botón VOSE y ocupa una sola fila.
- Fondo de la cartelera: foto del municipio del cine (de las fichas, Wikimedia Commons), muy atenuada.
- «🆕 Nuevo en la agenda» va arriba del todo, encima de Cine · Teatro · Música (y en Eventos encima de las categorías),
  plegado por defecto (el título dice cuántas hay sin ver).
- Eventos: fuera la tarjeta «🏠 Este finde hay N eventos».

## v61 · Código del grupo bajo el pasaporte (2026-11-28)
- En la pestaña Grupo, la tarjeta «Código para invitar» (con «📤 Pasar el código») va justo debajo del pasaporte.

## v60 · Fotos de la isla en la portada de Planes (2026-11-28)
- La tarjeta «Buenos días/tardes…» ya no lleva siempre el Teide: pase de 10 vistas de la isla (Roques de García, Los Gigantes,
  Masca, Benijo, El Caletón, Las Teresitas, Taganana, Punta de Teno, El Médano, Teide) en fundido lento cada 7 s, algo
  transparentes y con un leve zoom; orden al azar en cada visita y nombre del sitio con «Wikimedia Commons» en la esquina.
  Quieto si el móvil pide «reducir movimiento».

## v59 · Filtros centrados y categorías de Eventos como Cultura (2026-11-28)
- Explorar: filtros y títulos centrados.
- Eventos: las categorías, en un recuadro con borde como el selector de Cultura (algo más pequeño): rejilla 3×2 con icono
  arriba y nombre debajo; se siguen marcando varias, con «✓ Todas / ✕ Ninguna» debajo.

## v58 · Filtros de Explorar más claros (2026-11-28)
- Cada fila de filtros con su título («Qué es», «Especial», «Tus marcas», «El grupo») y botones más grandes y marcados.
- Fuera la fila de zonas (Oeste, Sur…): ya se filtra por municipios (y el orden «por zona» sigue en ↕️).

## v57 · Tiempo dentro de Planes y Mapa propio (2026-11-28)
- Pestañas: 🏠 Planes · 🧭 Explorar (lista) · 🗺️ Mapa · 🎟️ Eventos · 🎨 Cultura · 👥 Grupo · ☰ Más. El Tiempo ya no es
  pestaña y el Mapa sale de Explorar (sin «Lista ⇄ Mapa»).
- Planes: «🌤️ Previsión del tiempo» plegada al final. Dentro, un mapita de la isla con el cielo, la máxima y la lluvia (si ≥ 40 %)
  sobre cada zona y chips para elegir el día (hasta 7), y debajo el finde y los próximos días. «Ver el tiempo» de cualquier
  sitio abre este desplegable. Prueba: `node pruebas/tiempo_planes.js`.

## v56 · «¿Seguro?» y pasaporte de verdad (2026-11-28)
- Aviso propio de la app (no el del navegador, que en la app instalada a veces ni se ve) al salir de un grupo y al cerrar
  sesión: «¿Seguro que quieres…?» con Cancelar / Sí. También al borrar marcas, cancelar un plan, borrar un comentario o un sitio.
- Pasaporte: tapa granate con letras doradas (PASAPORTE · TENERIFE · ISLAS CANARIAS, «N de 31 sellos»), páginas con un fondo
  de seguridad muy suave (ondas y círculos), municipios visitados como sellos (girados, con aro de tinta) y una línea de
  lectura mecánica tenue al pie. Prueba: `node pruebas/avisos.js`.

## v55 · Por revisar, abajo (2026-11-28)
- En Eventos, «📰 Por revisar» pasa al final de la página, justo encima de «📰 Sin fecha» (antes iba arriba del todo).

## v54 · Grupo más limpio (2026-11-28)
- Pestaña Grupo sin «🏆 Quién lleva más» ni «🕒 Últimas marcas» (pedido del usuario). Quedan los miembros, el pasaporte,
  el aviso de planes y «🌱 Nadie ha ido todavía».

## v53 · Varios grupos y Más ordenado (2026-11-28)
- Puedes estar en varios grupos (p. ej. la familia y los hermanos) y cambiar cuando quieras: chips con tus grupos arriba de
  Planes y en la pestaña Grupo. Cada grupo guarda sus planes, disponibilidad, comentarios, sitios y avisos revisados; al
  cambiar no se pierde nada. Tus marcas se suben también al grupo al que entras.
- Grupo: «➕ Unirme a otro grupo o crear uno» (código o nombre nuevo); «Salir de «…»» pasa al siguiente grupo que tengas.
- Más: cada utilidad en su botón (se abre debajo, una a la vez); la letra, siempre a la vista; el tema ya no está (se cambia
  arriba con 🌓). Prueba: `node pruebas/grupos.js`.

## v52 · Por revisar: más fechas y los sin fecha abajo (2026-11-28)
- El lector saca más fechas: lee la noticia entera si el resumen no trae día, entiende «28 de noviembre, 2026» y 28/11/2026,
  y calcula «este sábado», «el próximo viernes» o «mañana» desde el día de publicación (Arona y Puerto de la Cruz). Las agendas
  que solo traen fechas pasadas se descartan. Resultado: 52 avisos, 3 sin fecha (antes 5 de 50).
- En Eventos, la bandeja de arriba solo lleva avisos con fecha. Los sin fecha (por revisar y añadidos) van en «📰 Sin fecha»,
  cerrado, al final de la página.
- Santa Cruz tampoco responde desde GitHub Actions: sigue fuera.

## v51 · 💛 Áreas favoritas y eventos marcados (2026-11-28)
- En ☰ Más → «💛 Mis lugares y cines» se pueden marcar áreas: 🏙️ Santa Cruz – La Laguna (las dos juntas) y las 6 zonas,
  además de municipios sueltos y cines.
- Los eventos que caen en tus 💛 llevan un 💛 delante del nombre en Eventos y Cultura, en la rueda de Planes («· 💛») y en
  «📰 Por revisar» (donde además salen primero).

## v50 · Carteles y sinopsis de las películas (2026-11-28)
- Faltaban 70 de 75 carteles: SensaCine añadió otra clase a la imagen y el lector no la reconocía. Arreglado: 74 de 74.
- Cada película es un botón: al tocarla se despliega la sinopsis (pista «Sinopsis ▾»). Debajo, siempre a la vista,
  «Ver en FilmAffinity ›» y «Ver en IMDb ›» (búsqueda por título original).
- Lector de ayuntamientos: Adeje redirige a http://; ahora se sigue en https:// (antes se quedaba colgado). En las noticias,
  la fecha es la primera que no ha pasado (no la de publicación); si todas son pasadas, se descarta. Un mismo evento en varias
  fechas (ciclos semanales) = un aviso «y N fechas más»; fuera programas de más de 45 días y partidos de liga.
- 💛 Favoritos (de cada persona, en este móvil): municipios y cines. En ☰ Más («💛 Mis lugares y cines»), en el banner de cada
  municipio de Explorar y en la cartelera. Lo favorito sale primero: municipios en Explorar, eventos (Eventos, Cultura y a igual
  día en la rueda), zonas en el Tiempo, más papeletas en Sorpréndeme y tu cine en la cartelera.
- Planes: los botones ➕ Plan, 🎲 Sorpréndeme y 🎭 ¿Qué hay? bajan al final («¿Algo más?»); al tocar uno, la página baja a su panel.

## v49 · 📰 Por revisar: lo que anuncian los ayuntamientos (2026-11-28)
- Nuevo lector `herramientas/noticias_aytos.py` (GitHub Actions cada mañana, `noticias.yml`) → `data/revision.json`: agendas de
  Arona (RSS con fecha, lugar y coordenadas), Adeje, La Orotava y La Laguna, y titulares con pinta de evento de las noticias de
  Arona, La Orotava, Puerto de la Cruz (API de WordPress) y La Laguna. Santa Cruz corta las conexiones de programas: queda el aviso.
- En Eventos, arriba, «📰 Por revisar»: «➕ Añadir» (con fecha → a Eventos con ⚠️ VERIFICAR; sin fecha → «📰 Anunciados sin
  fecha») o «🗑️ Descartar». Con grupo lo decide cualquiera y lo ve todo el grupo (`grupos/{gid}/revision`, reglas nuevas).
- Rueda de Planes: las tarjetas de arriba y abajo se ven más (opacidad 0,82) y la rueda va en un marco con borde y «↕ gira aquí»: dentro gira la rueda, fuera se desplaza Planes.
- Prueba: `node pruebas/revision.js`.

## v48 · Rueda cronológica y más sutil (2026-11-28)
- La rueda ya no lleva 💡 ideas: solo planes del grupo y eventos, por orden cronológico (por el día en que empiezan; a
  igual día, primero los planes y luego lo que acaba antes).
- Más chata (tarjetas de 4,6 rem, rueda de 14 rem) y más fluida: giro de 16° en vez de 32°, menos encogido y sin
  transición (la mueve el propio dedo). Arranca siempre en la 2.ª tarjeta (la 1.ª asoma arriba, sin hueco).

## v47 · Findes deslizables y La Noche en Blanco (2026-11-28)
- Rueda sin «📅 Proponer» (ocupaba sitio; se propone desde ➕ Plan o desde la ficha).
- Los findes van en páginas: deslizar a la izquierda pasa de «Este finde» a «El que viene» y «En 2 semanas»; puntitos
  debajo (tocar uno salta a ese finde). Prueba: `node pruebas/paginas.js`.
- Añadida La Noche en Blanco de La Laguna (28-11-2026, destacada) con la noticia del Ayuntamiento como fuente: no estaba
  ni en Turismo de Tenerife ni en el Auditorio. Pendiente: buscar más fuentes de eventos municipales.

## v46 · Rueda de eventos en Planes (2026-11-28)
- «Este finde» y «El que viene» son una rueda: la tarjeta del centro grande y nítida; la de arriba y la de abajo, más
  pequeñas, inclinadas y desvanecidas; la siguiente apenas asoma. Al deslizar dentro gira y encaja; tocar una de los
  lados la trae al centro. Sin planes, empieza en la 2.ª tarjeta. Prueba: `node pruebas/rueda.js`.

## v45 · Bandera de Canarias (2026-11-22)
- Cabecera: banderita de Canarias ondeando junto al título y franja nueva con las tres bandas oficiales (blanco, azul
  #0768A9, amarillo #FFCC00) onduladas y en movimiento lento (quieta si el móvil pide «reducir movimiento»).

## v44 · Programación del Auditorio de Tenerife (2026-11-22)
- Nueva fuente automática: el Auditorio de Tenerife (robots.txt lo permite), con su programación hasta octubre de 2027:
  `herramientas/agenda_auditorio.py` → `data/agenda_auditorio.json` (lunes y jueves, con la agenda de Turismo).
- La app junta las dos agendas y quita los repetidos (mismo nombre y día). Cultura: de 14 a 94 conciertos y de 10 a 36
  obras en el próximo año. Las novedades del Auditorio también saldrán en 🆕.
- Teatro Leal y Teatro Guimerá: pendientes de revisar (su programación se publica en el Auditorio o en sus webs).

## v43 · Planes en lista y retoques (2026-11-22)
- Planes: «Este finde» y «El que viene» en lista vertical (4 y «Ver más»); los planes del grupo primero y el resto en orden
  aleatorio, que cambia cada vez que se abre la app.
- Eventos sin el enlace a cine/teatro/música (tienen su pestaña). Tiempo sin la zona bajo cada lugar.

## v42 · 🆕 Novedades de la agenda (2026-11-22)
- La agenda automática mira 12 meses por delante (antes 4) y guarda el día en que apareció cada evento (`visto`).
- Contador rojo en las pestañas Eventos y Cultura con lo publicado desde tu última visita; arriba de cada una,
  «🆕 Nuevo en la agenda» (3 últimas semanas) con «🎟️ Entradas e info» (la página del evento). Rango «Próximo año».
- Prueba nueva: `node pruebas/novedades.js`.

## v41 · El tiempo con nombre de lugar (2026-11-22)
- La pestaña Tiempo dice el sitio desde donde se calcula cada previsión: Playa San Juan, Los Cristianos, Santa Cruz,
  La Laguna, La Orotava y Las Cañadas (con la zona debajo). El punto del Sur pasa de Arona casco (≈ 600 m) a Los Cristianos.

## v40 · Senderos oficiales (2026-11-22)
- 139 senderos de la red oficial del Cabildo (datos abiertos, CC BY), 36 circulares: en la ficha, km, desnivel de subida
  y si es circular; filtro «🔁 Senderos circulares»; en el mapa se dibuja el trazado (y se encuadra entero al abrirlo).
  `herramientas/senderos_cabildo.py` → ids `sen-…` y `data/senderos.json` (trazados simplificados, 100 KB).
- Prueba nueva: `node pruebas/senderos.js`.

## v39 · Pestaña Cultura (2026-11-22)
- 🎨 Cultura: interruptor 🎬 Cine (cartelera) · 🎭 Teatro · 🎵 Música (próximos 4 meses por semanas plegables, por zona).
  Eventos se queda con fiestas, deporte, expos, ferias, niños y otros. Un concierto u obra se abre en Cultura.
- Prueba nueva: `node pruebas/cultura.js`.

## v38 · Planes sin tiempo y filtros sin repeticiones (2026-11-22)
- Planes ya no muestra el tiempo (tiene su pestaña): fuera la línea de la bienvenida y el botón redondo.
- Explorar → Lista: las colecciones repetían los filtros; las dos que no (🌧️ Día de lluvia, 💦 Charcos y piscinas) pasan
  a una fila de los filtros junto a 🧸 Con niños.

## v37 · Más eventos conocidos (2026-11-22)
- 5 eventos anuales con fecha de su fuente (Wikipedia), buscados por el investigador y revisados: Corazones de Tejina
  (destacado), Baile de Magos de Santa Cruz, Cristo de Tacoronte, Virgen del Carmen de Los Cristianos y San Isidro de
  Granadilla. Descartados los repetidos con las fiestas del BOC y los que no dan día exacto.

## v36 · Tiempo como pestaña, Explorar más claro, municipios en el mapa y Eventos plegables (2026-11-22)
- 🌤️ Tiempo vuelve a ser pestaña propia (6 pestañas).
- Explorar: interruptor Lista ⇄ Mapa grande; colecciones en botones pequeños que caben sin deslizar.
- Mapa: «📍 Municipios» para ver solo los puntos de los municipios elegidos (por zona o uno a uno); se encuadra en ellos.
- Planes: calendario con esta semana y las 4 siguientes (sin «ver el mes»).
- Eventos: categorías que se marcan una a una, con «Todas», «Ninguna» y «Solo cine»; cada semana se pliega.
- Prueba nueva: `node pruebas/v36.js`.

## v35 · Comentarios en los planes (2026-11-22)
- 💬 Cada plan tiene su conversación: se ve el último comentario y, al abrir, todos con carita y hora. Cada uno escribe
  y borra solo los suyos (reglas nuevas). Prueba: `node pruebas/comentarios.js`.

## v34 · Pasaporte de Tenerife (2026-11-22)
- 🛂 Los 31 municipios en casillas que se colorean al visitar algo allí, progreso por zonas y un reto (la zona más
  cerca de completarse). Con grupo, en la pestaña Grupo y con lo de todos; sin grupo, en Más. Prueba: `node pruebas/pasaporte.js`.

## v33 · Colecciones (2026-11-21)
- Explorar → Lista empieza con colecciones: 🌧️ Día de lluvia, 🧸 Con niños, 💦 Charcos y piscinas, 🍷 Ruta de guachinches,
  👀 Miradores, 🌱 Nadie del grupo ha ido y 🔖 Lo que el grupo quiere (`COLECCIONES` en app.js, con datos de la app).

## v32 · Ordenar películas (2026-11-21)
- Cartelera: ordenar por estrenos, ⭐ público, ⭐ prensa o título (se recuerda en el móvil).

## v31 · Cine con notas y sinopsis (2026-11-21)
- Cada película de la cartelera lleva la nota media del público y de la prensa (sobre 5, de SensaCine), su sinopsis
  plegable y un enlace «Ver en FilmAffinity ›». FilmAffinity no permite lectura automática, así que no se copian sus notas.

## v30 · Portada nueva de Planes (2026-11-21)
- Arriba, tarjeta de bienvenida con lo esencial del finde (planes, eventos, tiempo y mejor día) y 4 botones rápidos:
  ➕ Plan, 🎲 Sorpréndeme, 🎭 ¿Qué hay? y 🌤️ Tiempo (se despliegan ahí mismo).
- Carruseles más limpios, calendario como franja de 2 semanas que se despliega al mes y «Con ganas de ir» en carrusel.
- Arreglada la tarjeta «Mejor día» que salía vacía. Página un 20 % más corta. Prueba nueva: `node pruebas/portada.js`.

## v29 · 5 pestañas, mejor día, votar fechas y compartir (2026-11-21)
- Ideas de apps muy valoradas (AllTrails, Howbout, Fever). Navegación de 5 pestañas: Planes · Explorar (Lista ⇄ Mapa)
  · Eventos · Grupo · Más; el Tiempo, desde Planes.
- 💫 Mejor día para quedar: el finde, festivo o víspera con más gente que puede.
- 🗳️ Votar fechas: al proponer un plan se pueden poner hasta 3 días; cada uno vota y quien propone fija el elegido.
- 📤 Compartir fichas y planes por WhatsApp; el enlace abre la app en esa ficha o ese día.
- Prueba nueva: `node pruebas/v29.js`.

## v28 · Guachinches del Cabildo (2026-11-21)
- 97 guachinches del censo de locales de hostelería del Cabildo de Tenerife (datos abiertos, CC BY): nombre, municipio
  y ubicación en el mapa. Sin teléfonos ni direcciones. Todos con VERIFICAR: abren por temporada y muchos datos son
  de 2015-2019 (el grupo marca ✅ los que conoce y ✖️ los cerrados).
- Restaurantes no se cargan (son miles): los sigue añadiendo el grupo.
- Prueba nueva: `node pruebas/guachinches.js`.

## v27 · Con niños, fiestas patronales y cartelera de cine (2026-11-21)
- 🧸 Con niños: 21 sitios del catálogo con el motivo de su fuente, botón «Bien para ir con niños» en cada ficha (lo ve
  el grupo) y filtro en Sitios.
- 🎉 42 fiestas patronales de 30 municipios con su día festivo oficial (BOC); el programa, a verificar en el ayuntamiento.
- 🎬 Cartelera de hoy de 5 cines (Meridiano, Multicines La Laguna, La Villa, X-Sur, Zentral) con horas y VOSE, desde
  SensaCine; se actualiza sola cada mañana. En Eventos → Cine.
- Pruebas nuevas: `node pruebas/cine.js`, `node pruebas/ninos_fiestas.js`.

## v26 · Búsqueda sin resultados y ventajas del grupo (2026-11-21)
- Buscar algo que no está explica por qué (guachinches y restaurantes los añade el grupo; el catálogo sale de
  Wikipedia) y ofrece: quitar filtros, 🌐 buscar en Google Maps o «➕ Añadir» con el nombre ya escrito.
- Pestaña Grupo sin sesión o sin grupo: «Qué ganas» con las 4 ventajas.
- Prueba nueva: `node pruebas/sin_resultados.js`.

## v25 · Catálogo: revisión de los ⚠️ VERIFICAR (2026-11-21)
- Revisados los 88 sitios marcados con su artículo de Wikipedia: 36 confirmados (se quita el aviso) y 52 siguen
  marcados, ahora con el motivo visible en la ficha («⚠️ VERIFICAR: …»).
- Primer trabajo real de los agentes de OpenCode (investigador en 3 tandas; revisión por muestreo del director).

## Herramientas · Agentes de OpenCode (2026-11-21, sin cambios en la app)
- 6 agentes de OpenCode con modelos gratuitos (`.opencode/agents/`), `AGENTS.md` corto, lanzador
  `herramientas/lanzar_agente.sh` y pruebas automáticas en `pruebas/` (`node pruebas/humo.js`).
- Probados: explorador, vigía y probador. La cuota gratuita del modelo principal se agotó en unas 6 llamadas.

## v24 · Cine, planes cualquier día y víspera más clara (2026-11-20)
- 🎬 Cine, categoría nueva de Eventos (también en el lector de la agenda).
- Calendario: un día entre semana se abría encogido y a la izquierda (choque de estilos); ahora se ve bien y se
  propone plan cualquier día (un cumpleaños un miércoles…). En un día suelto no salen los atajos de finde.
- Víspera: un 🌆 pequeño en la casilla en vez de la raya discontinua.

## v23 · Zoom del mapa a medida (2026-11-20)
- Iconos de cada tipo desde el zoom 12 (antes 14) y zoom máximo 16 (antes 18), como pidió el usuario.

## v22 · Calendario mensual, vísperas y carruseles de planes (2026-11-20)
- Planes: dos carruseles, «Este finde» y «El que viene», con los planes del grupo (quién va y apuntarse), los eventos
  (proponer) y 3 ideas que encajan con el tiempo.
- Calendario mensual en vez de tarjetas por finde: festivos, vísperas, planes y quién puede; al tocar un día, su detalle.
- Vísperas de festivo: su tarde se marca y se propone como el viernes tarde; también en Sorpréndeme.
- Mapa: referencia de zoom («🔎 Zoom 14 de 18») para decir cuándo se ven pequeños los iconos.

## v21 · Planes, días que puedes, festivos y mapa por tipos (2026-11-20)
- «Este finde» pasa a ser **Planes**: carrusel con todos los eventos del finde (apuntarse o proponerlo desde ahí),
  «Próximos findes y festivos» con cada finde en su tarjeta y quién va a cada plan. Fuera el bloque del tiempo.
- Disponibilidad por día: viernes tarde, sábado y domingo (y festivos), cada uno 👍 / 🙅, o todo el finde de un toque.
- Festivos oficiales 2026-2027 (BOE y BOC, incluido el cambio del Martes de Carnaval del 20-11-2026): nacionales,
  Canarias, Tenerife y los locales del municipio elegido en Más. También en Sorpréndeme.
- Enlaces a eventos y sitios llevan directo a su ficha (antes volvía arriba y había que bajar).
- Mapa: varios tipos a la vez, iconos solo muy de cerca, marcar desde el punto. Sitios: filtros pequeños a la vista.
- «Fuimos» pasa a «Visitado». Fuera «Mi casa» (ahora «📍 Más cerca de mí» con el GPS del momento). Menús centrados
  y franja de Canarias más alta.

## v20 · Simulación con tres usuarios y arreglos (2026-11-20)
- Simulación como recién llegado, local con grupo y organizador de eventos: informe en `SIMULACION.md`
  (problemas, arreglos y prioridades).
- Buscar: lista seguida con lo que coincide en el nombre primero («teide» ya saca el Parque Nacional).
- Calendario de findes: los eventos de cada fila son solo los de viernes a domingo.
- Aviso de tiempo de un plan de playa: dice el motivo («Fresco para playa (20°)», «Poco sol para playa»)
  en vez de «pinta mal» con nubes y claros.
- Agenda: carreras (km, race, nocturna…) a 🏃 deporte; giras y recitales a 🎵 música.

## v19 · Eventos automáticos, pestaña Eventos y lluvia en el calendario (2026-11-20)
- Agenda automática: GitHub Actions lee la agenda de Turismo de Tenerife (lunes y jueves) y actualiza
  `data/agenda.json` (41 eventos ahora). Salen en Este finde (en grande lo que empieza este finde, el
  resto en lista), en la pestaña Eventos, en el calendario (3 por semana + «más») y se pueden marcar
  y proponer como plan.
- Pestaña 🎟️ Eventos con categorías, fechas, zonas, descripción (extracto de la fuente), foto y enlaces
  a Este finde; el grupo puede añadir sus propios eventos con fecha.
- Próximos findes: el tiempo solo aparece si se prevé lluvia.
- Descartada la extracción automática de fiestas de Wikipedia (poco fiable).
- Red de la sesión: se añadieron datos.tenerife.es, datos.canarias.es, www.santacruzdetenerife.es y
  www.webtenerife.com (solo se usa la agenda de webtenerife.com).

## v18 · Este finde con eventos arriba, pestaña Tiempo, viernes tarde y mapa por niveles (2026-11-20)
- Este finde empieza por los eventos en grande (este finde, las 2 semanas siguientes y los destacados
  de la isla, con cuenta atrás), y siguen los planes. El tiempo, resumido por zonas y enlazado.
- Pestaña nueva 🌤️ Tiempo: el finde (con viernes por la tarde, 14-20 h, de la previsión por horas)
  para los 3 próximos findes y los próximos 7 días por zona.
- Mapa: puntitos minúsculos con la isla entera; al ampliar 2 veces, el icono de cada tipo. Solo se
  dibujan los sitios de la isla elegida.
- Solo Tenerife por ahora: las demás islas no se enseñan (el esqueleto queda en islas.js).
- 8 eventos marcados como destacados. «Media jornada» pasa a 🕐 (🌤️ queda para el tiempo).

## v17 · 🎭 ¿Qué hay? Buscador cultural (2026-11-20)
- En Este finde: teatro, cine, conciertos, fiestas de pueblo, con niños, exposiciones y mercadillos;
  dónde (toda la isla o municipio) y qué finde (este, el que viene, en 2 semanas).
- Abre la búsqueda en Google y Google Noticias con las fechas exactas; lista los sitios de la app
  que encajan (Teatro Guimerá, Leal, Auditorio, TEA, museos…) con «🔎 Programación»; en fiestas,
  los eventos con fecha de ese finde. «📅 Proponer al grupo lo que encuentres».
- Sin programación propia: no hay agenda pública abierta que la app pueda leer, y no se inventa.

## v16 · Sitios del grupo: guachinches, restaurantes y rincones propios (2026-11-20)
- «➕ Añadir un sitio» en Sitios: nombre, tipo, municipio, nota, enlace y ubicación (GPS, tocar en el
  mapa o enlace de Google Maps). Lo ve todo el grupo al momento como un sitio más (ficha, mapa,
  filtros, marcas, planes, Sorpréndeme), con «👥 Añadido por …». Su autor lo edita o lo borra.
- Regla de Firestore nueva (`sitios`), publicada sola.

## v15 · Más museos y sitios (2026-11-20)
- 46 sitios nuevos (206 en total, 188 con foto), todos de Wikipedia con coordenadas y descripción
  propia: museos (Arte Sacro de La Orotava, Bellas Artes y Casa del Carnaval en Santa Cruz),
  castillos (Paso Alto, Castillo Negro), teatros (Guimerá, Leal), faros (Rasca, Punta del Hidalgo,
  Buenavista), caseríos de Anaga (El Draguillo, Las Carboneras, Roque Negro), playas (Antequera,
  Las Gaviotas), charcos (Charco del Viento), cumbre (Observatorio, Pozos de Nieve, Guajara,
  Ermita de las Nieves) y más pueblos.
- VERIFICAR en los de municipio dudoso (zonas entre municipios) y en horarios, visitas y accesos.
- Pendiente: Fasnia, La Guancha, La Matanza, La Victoria y San Miguel siguen con 2 sitios.

## v14 · Tiempo de los próximos findes (2026-11-20)
- Previsión de 16 días (antes 10). En Este finde, la tabla del tiempo se cambia entre «Este finde»,
  «El que viene» y «En 2 semanas» (con aviso: a más de una semana puede cambiar).
- Calendario de findes: los que tienen previsión llevan una línea con el tiempo de las 6 zonas
  (sábado / domingo). El aviso del plan B también llega ya a esos findes.

## v13 · Planes alternativos: plan B y aviso del tiempo (2026-11-20)
- Cada plan puede llevar un 🅱️ plan B (sitio de la app o texto libre): al proponer o luego en la
  tarjeta; cualquiera del grupo lo pone, lo cambia (✏️) o lo quita.
- Si la previsión del día pinta mal en la zona del plan, aviso 🌧️ con el plan B (dice si su zona
  tiene buen tiempo) o 3 ideas cercanas que sí encajan, con «🅱️ Usar».
- Regla de Firestore ampliada (`planB`), publicada sola por GitHub Actions.

## v12 · Estilo como viaje-corea y filtros desplegables (2026-11-20)
- Estilo: papel cálido con textura, franja con los colores de Canarias bajo la cabecera, tarjetas
  blancas con sombra, pestaña activa en pastilla, buscador en píldora. Oscuro ajustado.
- Sitios: «⚙️ Filtros ▾» con panel desplegable de rejillas (tipo, tus marcas, el grupo, zona, isla)
  y etiquetas ✕ de lo activo. «↕️ Orden»: municipio, zona, nombre, cerca de casa, valorados, deseados.
  Con casa guardada, cada ficha dice los km en la lista.
- Mapa: desplegable de tipo en lugar de chips. Los chips de isla pasan al panel de filtros.

## v11 · Compacta, icono de Canarias y «No puedo ese finde» (2026-11-20)
- App más compacta: letra base 14,5 px y todo en rem (alturas, botones, chips, banners, fichas,
  pestañas, mapa); los findes libres ocupan una línea. En Más, 🔠 Letra: Compacta / Normal / Grande.
- Icono nuevo: el archipiélago canario sobre el mar, con el sol y el Teide (versión normal y
  «maskable» para Android). Provisional hasta que el usuario entregue su imagen.
- 🙅 No puedo ese finde: botón en cada finde del calendario; se ve quién no puede; sin red se
  ve al momento y se envía al volver. Regla nueva de Firestore (`disponibilidad`), publicada sola.
- IDEAS.md: añadido buscador de teatro, cine y fiestas de pueblo.

## v10 · Eventos con fecha (2026-11-20)
- 14 eventos (12 nuevos + Carnaval y Romería del Socorro con fecha), todos con su regla tomada
  de Wikipedia: San Andrés (29 nov), Gran Poder y Carmen (13-15 jul), Peregrinación a Candelaria
  (14-15 ago) y Candelaria (2 feb), San Benito (2.º domingo de julio), Fiestas de la Cruz de Los
  Realejos (2-3 may), San Isidro Los Realejos (último domingo de mayo), Romería de Tegueste
  (último domingo de abril), San Roque Garachico (16 ago), Semana Santa de La Laguna,
  Corpus/alfombras y San Isidro de La Orotava (según Pascua), Carnaval (según Pascua, VERIFICAR).
- Fechas calculadas cada año (Pascua por algoritmo). En ficha, Este finde, «Lo próximo» y
  calendario de findes.
- IDEAS.md con las ideas del usuario para más adelante.
Pendiente: más fiestas (patronales de cada municipio, Navidad, Día de Canarias…) con fuente.

## Reglas de Firestore automáticas (2026-11-20)
- GitHub Actions publica `firebase/firestore.rules` al cambiar en `main` (o a mano desde Actions).
- Cuenta de servicio `reglas-github` solo con permisos de reglas; llave en el secreto
  `FIREBASE_REGLAS_KEY`. Primera ejecución: «Deploy complete!» (reglas de v9 publicadas).

## v9 · Aspecto, fotos, calendario de findes y esqueleto de islas (2026-11-20)
Hecho (a petición del usuario, con el estilo de viaje-corea):
- Banners por municipio (31): color propio, emoji, lema (sacado del catálogo) y foto de portada.
- Fotos de Wikimedia Commons (130 de 148 sitios; las del artículo de Wikipedia de cada sitio):
  miniatura en la lista, foto grande al abrir la ficha (con crédito), en el mapa, en los planes,
  en Sorpréndeme y en la portada de Este finde. Se guardan en el móvil; en Más se pueden
  descargar todas.
- 📅 Próximos findes: calendario de 10 fines de semana con los planes de cada uno, «Libre» y ＋
  para proponer en cualquiera. Un plan puede ser un sitio, un destino libre o otra isla, y
  durar varios días (ida y vuelta). «Más adelante» para lo que queda más lejos.
- 🏝️ Islas: chips con Tenerife y el resto «pronto»; datos y pasos para activarlas en islas.js.
- Reglas de Firestore ampliadas (destino, isla, hasta): hay que volver a publicarlas.

Probado con fotos simuladas (la sesión no llega a Wikimedia) y nube simulada: calendario,
proponer un finde en La Gomera, banners, fichas, mapa y tema oscuro. Sin errores.
Pendiente: ver las fotos reales en el móvil; publicar reglas; probar con otra persona.

## v8 · S6 · Planes, diario y resumen del año (2026-11-20)
Hecho:
- Tiempo en 6 zonas (pedido del usuario): Oeste, Sur, Este, La Laguna, Norte y
  Teide y alrededores. Sorpréndeme usa la zona de cada sitio.
- 📅 Planes del grupo: en la ficha, «Proponer plan» (día y nota); en Este finde,
  los próximos planes con quién va, quién ya fue (para saber si les apetece repetir),
  «Me apunto / Ya no voy» y «Cancelar plan» para quien propone. En Grupo, aviso de
  planes a la vista. Reglas de Firestore ampliadas (hay que volver a publicarlas).
- 📔 Diario (☰ Más): tus ✅ por mes con ⭐ y notas; en la ficha, «📅 Fuimos el» para
  poner el día real (o dejarlo sin fecha).
- 🖨️ Resumen del año (☰ Más): hoja con cifras, lo mejor del año, mapa con los sitios,
  ranking del grupo y mes a mes; «Guardar PDF» abre Imprimir del móvil.
- Trivial canario: descartado por el usuario.

Probado con nube simulada: zonas, apuntarse, proponer desde la ficha, fecha de
visita subida al grupo, diario y PDF generado (2 páginas A4).
Pendiente: publicar las reglas nuevas; probar planes con otra persona del grupo.

Hoja de ruta S1-S6 terminada.

## v7 · S5 · Este finde (2026-11-20)
Hecho:
- 🌤️ Tiempo del sábado y domingo en 3 zonas (Norte, Sur y este, Cumbre) con Open-Meteo:
  cielo, máx/mín, lluvia si ≥ 20 %, viento si ≥ 40 km/h. Se guarda para verlo sin red.
- 🎲 Sorpréndeme: elige día, rato (☕ / 🌤️ / 🎒) y «que nadie haya ido» o «que yo no
  haya ido»; tiene en cuenta el tiempo de cada zona y la distancia a casa. Dice por qué
  lo propone. «Otra idea» no repite hasta agotar.
- 🏠 Casa (☰ Más): con el GPS, solo en el móvil. Cada ficha dice km y ≈ min en coche.
- Este finde: tus 🔖, «👥 Al grupo le apetece» y el recuento. Las «ideas» fijas se van:
  las sustituye Sorpréndeme.

Probado con tiempo simulado (lluvia norte, sol sur, viento cumbre) y casa en La Laguna:
75 sorteos, todos cumplen tiempo, rato y distancia. Sin probar contra Open-Meteo real
(la red de la sesión no llega); en el móvil sí debería.

Siguiente: **S6** planes al grupo, diario, Resumen anual en PDF y Trivial canario.

## v6 · S4 · Marcas compartidas al momento (2026-11-20)
Hecho:
- Cada marca (🔖 ✅ ✖️, ⭐, nota) se guarda en el móvil y se sube al grupo; sin red,
  la persistencia de Firestore la envía al volver.
- Las marcas de todos llegan al momento (onSnapshot). Tus marcas también se
  sincronizan entre tus móviles (gana la más reciente; las quitadas no «resucitan»).
- Fichas: caritas de quién fue (con sus ⭐), quién quiere ir y sus notas; en la ficha
  cerrada, los emojis de quien fue.
- Mapa: puntito naranja si alguien del grupo ha ido; caritas en la ficha del mapa.
- Pestaña Grupo: 🏆 quién lleva más, 🕒 últimas marcas (toca → ficha),
  🌱 «nadie ha ido todavía» con botón al filtro nuevo de Sitios «🌱 Nadie del grupo».

Probado con una nube simulada (dos miembros más, sincronización móvil↔nube,
marca quitada sin red, filtro y mapa). **Pendiente de probar con el grupo real**
cuando se una otra persona.

Siguiente: **S5** Este finde (tiempo por zona, 🎲 Sorpréndeme, distancia desde casa).

## v5 · S3 · Ajustes tras la primera prueba real (2026-11-20)
- Entrar con Google funciona en el móvil del usuario (Chrome).
- Arriba, junto a la versión: emoji y nombre de quien usa la app, con su color (toca → 👥 Grupo).
- El perfil ya no se queda esperando en silencio: a los 10 s avisa si no puede leer la base de datos.
- Mensaje claro si falta activar la entrada con Google (`auth/configuration-not-found`).

## v4 · S3 · Configuración de Firebase (2026-11-20)
- `firebase-config.js` con la app web del proyecto `familiadeamuchis-escapadas`.
- Pendiente de comprobar en el móvil: entrar con Google (navegador y app instalada),
  crear el grupo y unirse con el código desde otro móvil.

## v3 · S3 · Firebase: entrada, perfil y grupo (2026-11-20)
Hecho:
- SDK de Firebase 10.14.1 (compat: app, auth, firestore) copiado en `vendor/` y precacheado.
- `nube.js`: entrada con Google (`signInWithPopup`), perfil (nombre, emoji, color),
  crear grupo «Familia de A Muchis» con código de invitación, unirse con código,
  pasar el código (compartir/copiar), lista de miembros al momento (onSnapshot),
  salir del grupo y cerrar sesión. Persistencia offline de Firestore activada.
- `firebase/firestore.rules`: perfiles (cada uno el suyo), grupos (solo miembros;
  con el código, uno se añade a sí mismo), marcas preparadas para S4.
- `GUIA-FIREBASE.md`: pasos desde el móvil.
- Sin `firebase-config.js` relleno la app sigue igual (Grupo dice «aún no conectado»).

Probado: sin configuración; con configuración falsa (el SDK carga, sale «Entrar
con Google»); pantallas de perfil y grupo simuladas. **Sin probar contra Firebase
real**: falta que el usuario cree el proyecto y pegue `firebaseConfig`.
Pendiente de probar en el móvil: el popup de Google con la app instalada.

Siguiente: pegar la configuración → probar entrada y grupo → **S4** marcas compartidas.

## v2 · S2 · Catálogo (2026-11-20)
Hecho:
- `data/sitios.json`: 148 sitios en los 31 municipios (mín. 1 por municipio;
  Santa Cruz 26, La Laguna 11, La Orotava 11…). Tipos: 48 pueblos, 28 curiosos,
  19 playas/charcos, 17 senderos, 12 museos, 11 miradores, 11 naturaleza, 2 eventos.
- Coordenadas sacadas de Wikipedia (geosearch); las de la S1 que eran de memoria
  quedan sustituidas. Descripción propia a partir del resumen de cada artículo;
  fuente y enlace en cada ficha.
- Municipios comprobados con el texto del artículo; corregidos: Roque del Conde y
  Tijoco (Adeje), Molino de Llano del Moro y Pico del Inglés (Santa Cruz),
  Montaña de Tejina (Guía de Isora).
- 57 sitios con VERIFICAR (horarios, precios, reservas, accesos o municipio).
  Charco de la Laja y Mirador de Humboldt siguen con coordenadas aproximadas
  (su artículo no tiene coordenadas).
- Mapa: con la isla entera, puntitos (blancos sin marcar, azul 🔖, verde ✅);
  al acercar, iconos por tipo, separados si se pisan.
- Ids de la S1 conservados (las marcas guardadas siguen valiendo).

Pendiente: guachinches y restaurantes (sin fuente fiable aún); más eventos con fecha.
Siguiente: **S3** Firebase.

## v1 · S1 · Esqueleto (2026-11-20)
Hecho:
- `CLAUDE.md` a partir de `ARRANQUE-TENERIFE.md` (viaje-corea), con las reglas,
  el modelo de datos, los iconos y la hoja de ruta S1-S6.
- PWA nueva y limpia (nada de Corea): `index.html`, `styles.css`, `app.js`,
  `sw.js` (caché `escapadas-v1` + caché aparte `escapadas-mapa` para las calles
  vistas), `manifest.json` (rutas relativas, sin id ni scope), iconos propios.
- Pestañas: 🏠 Este finde (fechas del finde, recuento, 🔖 lo que queréis hacer,
  💡 3 ideas sin marcar que cambian cada día) · 📍 Sitios (por municipio,
  filtros por tipo y marca, buscador sin tildes, fichas plegables) ·
  🗺️ Mapa propio (OpenStreetMap con conexión; sin ella, puntos sobre la
  silueta de la isla; filtro por tipo; ficha con «Ver ficha» y 🌐 Google Maps) ·
  👥 Grupo (vacío, explica lo que llegará) · ☰ Más (tema, exportar/importar
  marcas, instalar, sobre los datos, borrar).
- Marcas solo en el móvil (`localStorage['esc.marcas']`): 🔖 / ✅ / ✖️, ⭐ 1-5
  y nota, con `fecha` y `actualizado` (mismos campos que irán a Firestore).
- `data/sitios.json`: 22 sitios reales en 15 municipios, cada uno con fuente
  (Wikipedia).

Pendiente / avisos:
- ⚠️ Las coordenadas de los 22 sitios son aproximadas y están todas con
  VERIFICAR: en esta sesión no se pudo abrir Wikipedia (red bloqueada) para
  comprobarlas. Revisarlas en S2.
- Horarios, precios, reservas y accesos: no se han puesto; donde importan,
  van en el texto de VERIFICAR.
- La silueta de la isla del mapa sin conexión es aproximada (solo de fondo).

Probado (Chromium, Pixel 7 emulado): marcar, estrellas, nota, buscador,
filtros, mapa, tema oscuro y recarga en modo avión con todo funcionando.

Siguiente: **S2** catálogo de 100-150 sitios por los 31 municipios.
