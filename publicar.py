#!/usr/bin/env python3
"""Valida ediciones/AAAA-MM-DD.md y la registra en ediciones.json.

Uso: python3 publicar.py AAAA-MM-DD "Titular breve de la edición"
"""
import datetime, json, pathlib, re, sys

ORDEN = ['Chile', 'Internacional', 'Inteligencia artificial', 'Salud', 'Sustancias']

if len(sys.argv) != 3:
    sys.exit(__doc__)
fecha, titular = sys.argv[1], sys.argv[2].strip()
datetime.date.fromisoformat(fecha)
raiz = pathlib.Path(__file__).resolve().parent
archivo = raiz / 'ediciones' / f'{fecha}.md'
md = archivo.read_text(encoding='utf-8')
# El tiempo de lectura no se muestra: se quita si viene en la línea de la fecha.
md = re.sub(r' · Lectura:[^\n]*', '', md, count=1)

fallas = []
if not titular:
    fallas.append('falta el titular')
if not md.startswith('# El diario de hoy\n'):
    fallas.append('debe empezar con "# El diario de hoy"')
if '## Lo esencial' not in md:
    fallas.append('falta "## Lo esencial"')
if not md.count('<details') == md.count('</details>') == 5:
    fallas.append('debe tener 5 secciones <details> bien cerradas')
if re.search(r'</summary>\n(?!\n)|[^\n]\n</details>', md):
    fallas.append('falta una línea en blanco tras </summary> o antes de </details>')
if re.findall(r'<summary><strong>(.*?)</strong>', md) != ORDEN:
    fallas.append('las secciones deben ser, en este orden: ' + ', '.join(ORDEN))
if not re.search(r'\]\(https?://', md):
    fallas.append('no hay fuentes enlazadas')
if fallas:
    sys.exit('No se registró la edición: ' + '; '.join(fallas))

archivo.write_text(md, encoding='utf-8')
indice = raiz / 'ediciones.json'
eds = [e for e in json.loads(indice.read_text(encoding='utf-8')) if e['fecha'] != fecha]
eds.append({'fecha': fecha, 'titular': titular})
eds.sort(key=lambda e: e['fecha'], reverse=True)
indice.write_text('[\n' + ',\n'.join('  ' + json.dumps(e, ensure_ascii=False) for e in eds) + '\n]\n', encoding='utf-8')
print(f'Edición {fecha} registrada. Total: {len(eds)}')
