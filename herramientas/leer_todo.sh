#!/usr/bin/env bash
# Lee todas las webs A LA VEZ (cada una sigue con sus pausas) y deja los datos listos para subirlos de una sola vez (31-12-2026).
# Antes eran cuatro robots, uno detrás de otro: 30 minutos al día y cinco publicaciones de la web. Lo ejecuta datos.yml.
# Si un lector falla o se atasca, su archivo vuelve a como estaba, los demás siguen y al final se sale con error (GitHub avisa).
# Uso: bash herramientas/leer_todo.sh        (LECTORES="lector:archivo …" y TOPE=segundos, para las pruebas)
cd "$(dirname "$0")/.." || exit 1
LECTORES=${LECTORES:-"cartelera_sensacine:data/cine.json agenda_webtenerife:data/agenda.json agenda_auditorio:data/agenda_auditorio.json
agenda_tickety:data/agenda_tickety.json agenda_fever:data/agenda_fever.json agenda_lagenda:data/agenda_lagenda.json noticias_aytos:data/revision.json
agenda_otras:data/agenda_tenerifemusic.json,data/agenda_hoytenerife.json,data/agenda_canariasevents.json"}
T=$(mktemp -d); mal=0; declare -A PID
for l in $LECTORES; do
  n=${l%%:*}; timeout "${TOPE:-1500}" python3 -u "herramientas/$n.py" > "$T/$n" 2>&1 & PID[$n]=$!
done
for l in $LECTORES; do
  n=${l%%:*}; a=${l#*:}
  if wait "${PID[$n]}"; then echo "== $n: bien"; else echo "::error::$n ha fallado: se conserva lo de antes"; mal=1; git checkout -q -- ${a//,/ }; fi
  tail -n 15 "$T/$n"
  # Si solo ha cambiado la hora de lectura, no cuenta como cambio (la cartelera sí: su fecha dice que ya se leyó hoy).
  for f in ${a//,/ }; do [ "$f" != data/cine.json ] && git diff --quiet -I '"actualizado"' -- "$f" && git checkout -q -- "$f"; done
done
rm -rf "$T"; exit $mal
