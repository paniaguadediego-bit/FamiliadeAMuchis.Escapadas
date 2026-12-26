---
paths:
  - "guia.js"
  - "pruebas/guia.js"
---
# 👣 Guía para quien no conoce la app (v179)
Inspirada en la de MIO-Check del usuario («Aprende haciendo», «Conoce la app», «Resolver una duda»), pero sobre la app de verdad: aquí tocar no estropea nada.
- **Miniaturas** (v181): `GUIA_PANT`, una por pantalla. Cada zona lleva su dibujo (`h`, datos de ejemplo), su texto y `sel`, lo mismo en la app de verdad; «Llévame» lo señala (`arrancarGuia` con un solo paso y `mini` para volver). `miniHTML`, `abrirMini(id, i)`, `miniVe` (zona encendida siempre a la vista). Si cambia una pantalla, cambiar su dibujo.
- **Sin rastro** (v182): al entrar, `guFoto` apunta la vista y el estado de las pantallas (`guDe`); `guLimpia` lo repone al volver al menú (`guMenu`) o al salir (`guSale`, también «atrás» del móvil con `guAtras`). La zona elegida no se repone: es una decisión, como las marcas. Si se añade un filtro o algo que se abre, sumarlo a `guFoto` y `guLimpia`.
- `GUIA_REC`: recorridos y pasos (qué significa cada campo, al principio de `guia.js`). `GUIA_DUDAS`: dudas con «Llévame». `viewGuia` (vista `guia`), `empezarGuia(id)`, `guIr`, `salirGuia`.
- La tira (`.gu-tira`) va encima de la barra y no tapa lo señalado (`guCentra`); el aro (`.gu-aro`) lo sigue aunque la página se repinte. Se avanza tocando el botón real o con «Hazlo por mí».
- Nunca marca, borra ni comparte por la persona: esos botones se señalan sin `toca`. Los de grupo se enseñan con un ejemplo inventado (`guDemo`), que no guarda nada.
- Se llega desde: la bienvenida (paso 3) y la invitación amarilla de Planes (una vez, `esc.guia`), que abren la primera miniatura, «Lo tuyo» y el enlace `#guia` (para mandarlo a alguien).
- Si cambia un botón de los que señala, cambiar aquí su `sel`: `pruebas/guia.js` recorre todo y avisa.

## Las siete personas con las que se pensó (simuladas, no son usuarios reales)
| Quién | Qué le frena | Qué se hizo |
|---|---|---|
| Se la mandó un primo, sin interés | No lee; cierra a los 20 segundos | «La vuelta rápida», «Hazlo por mí» y «Salir» siempre a la vista |
| Madre con dos niños | Quiere un plan ya, no una app | «¿Qué hago este finde?» y dónde está «Con niños» |
| Senderista | Busca rutas y mapa; no ve que están | «Busco un sitio para ir» acaba en el mapa |
| De visita cinco días | «¿Por dónde te mueves?» no le dice nada: no conoce los pueblos | Aviso de «Saltar» en la bienvenida y duda propia, que lleva al mapa |
| Mayor, poca soltura | Miedo a romper algo; letra pequeña | «Mirar no cambia nada», cómo deshacer y la letra, en el primer recorrido |
| Desconfiado | ¿Por qué Google? ¿Quién ve lo mío? | «El grupo es opcional», «Qué ven de ti» y tres dudas |
| La que organiza al grupo | No sabe cómo empezar ni qué gana | Ejemplo que se toca: coincidir, proponer y apuntarse |
