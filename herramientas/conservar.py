"""(v147) Qué hacer cuando una web falla: no perder lo que ya se había leído bien.
Antes, si la web estaba caída esa mañana, el archivo se quedaba vacío y al día siguiente todo volvía a salir como «¡Nuevo!»."""
import json, os


def leer(ruta, clave='eventos'):
    """Lo guardado en la última lectura ([] si no hay archivo)."""
    try:
        return json.load(open(ruta)).get(clave, [])
    except (OSError, ValueError):
        return []


def rescatar(salida, previos, fallidas, hoy):
    """Añade a `salida` los eventos previos, aún vigentes, cuya página no se pudo leer hoy."""
    ids = {e['id'] for e in salida}
    r = [e for e in previos if e['url'] in fallidas and e['id'] not in ids and e['hasta'] >= hoy]
    salida += r
    return len(r)


def sospechoso(salida, previos, hoy):
    """¿Han desaparecido de golpe más de la mitad? Entonces ha cambiado la web o falla el lector: mejor no tocar el archivo.
    Con FORZAR=1 se guarda igualmente (tras comprobarlo a mano)."""
    vivos = [e for e in previos if e['hasta'] >= hoy]
    mal = len(vivos) >= 10 and len(salida) < len(vivos) / 2 and not os.environ.get('FORZAR')
    if mal:
        print(f'::warning::Solo {len(salida)} eventos y ayer había {len(vivos)}: se deja el archivo como estaba')
    return mal
