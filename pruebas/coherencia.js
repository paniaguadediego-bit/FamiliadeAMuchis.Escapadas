// Los documentos dicen la verdad y todo cuadra (sin navegador): versiones iguales, nombres citados que existen, fotos con autor y licencia.
const fs = require('fs'), path = require('path'); process.chdir(path.join(__dirname, '..'));
let mal = 0; const ok = (n, falta) => { const l = [].concat(falta || []); if (l.length) mal++; console.log(l.length ? '❌' : '✅', n, l.length ? l.slice(0, 12).join(' · ') + (l.length > 12 ? ` … (${l.length})` : '') : ''); };
const lee = f => fs.readFileSync(f, 'utf8'), json = f => JSON.parse(lee(f)), ls = (d, re) => fs.readdirSync(d).filter(f => re.test(f)).map(f => path.join(d, f));

// 1. Versión
const v = { 'app.js': /VERSION = '(v\d+)'/, 'sw.js': /CACHE = 'escapadas-(v\d+)'/, 'styles.css': /--css-ver: "(v\d+)"/, 'PROGRESO.md': /^## (v\d+) /m, 'HANDOFF.md': /Versión \*\*(v\d+)\*\*/ };
const vs = Object.entries(v).map(([f, re]) => [f, (lee(f).match(re) || [])[1]]);
ok('la misma versión en ' + vs.map(x => x[0]).join(', '), new Set(vs.map(x => x[1])).size === 1 && vs[0][1] ? [] : vs.map(x => x.join(' ')));

// 2. Lo que citan CLAUDE.md y .claude/rules
const docs = ['CLAUDE.md', ...ls('.claude/rules', /\.md$/)], sinCom = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
const app = [...ls('.', /\.js$/), 'index.html', 'styles.css'].map(f => sinCom(lee(f))).join('\n');
const resto = [...ls('herramientas', /\.(py|js|sh)$/), ...ls('.github/workflows', /yml$/), ...ls('pruebas', /\.(js|py)$/).filter(f => !/coherencia/.test(f)), 'firebase/firestore.rules'].map(lee).join('\n');
const DIR = ['.', 'data', 'herramientas', 'pruebas', '.github/workflows', '.claude/rules', 'fotos'], LOCAL = /^(tareas|logs|ESTADO_AGENTES|pruebas\/capturas)/;
const archivos = [], nombres = [];
for (const d of docs) for (const [, c] of lee(d).replace(/^---[\s\S]*?---/, '').matchAll(/`([^`\n]+)`/g)) {
  const a = c.match(/^[\w./-]+\.(js|py|css|html|json|md|yml|sh|webp|rules)$/);
  if (a) { if (!LOCAL.test(c) && !DIR.some(x => fs.existsSync(path.join(x, c)))) archivos.push(`${c} (${d})`); continue; }
  const n = c.match(/^(esc\.\w+|[A-Za-z_]\w*[A-Z_]\w*)(\(.*\))?$/); // nombres del código: con mayúscula o _ dentro
  if (n && !new RegExp('(^|[^\\w])' + n[1].replace('.', '\\.') + '($|[^\\w])').test(app + resto)) nombres.push(`${n[1]} (${d})`);
}
ok('los archivos citados existen', archivos); ok('los nombres del código citados existen', nombres);
const js = ls('.', /\.js$/).map(f => path.basename(f)); ok('todos los .js de la app están en CLAUDE.md', js.filter(f => !lee('CLAUDE.md').includes(f)));
ok('las rutas de .claude/rules llevan a algún archivo', docs.slice(1).flatMap(d => [...lee(d).split('---')[1].matchAll(/- "(.+)"/g)].map(m => m[1])
  .filter(p => { const [dir, base] = [path.dirname(p), path.basename(p)]; if (base === '**') return !fs.existsSync(dir); const re = new RegExp('^' + base.replace(/\./g, '\\.').replace(/\*/g, '.*') + '$'); return !fs.existsSync(dir) || !fs.readdirSync(dir).some(f => re.test(f)); })));

// 3. Datos: ids, municipios, campos y fotos
const S = json('data/sitios.json'), F = json('data/fotos.json'), cat = lee('.claude/rules/catalogo.md');
ok('ids de sitios sin repetir', S.map(s => s.id).filter((x, i, l) => l.indexOf(x) !== i));
ok('campos de los sitios explicados en catalogo.md', [...new Set(S.flatMap(Object.keys))].filter(k => !new RegExp('\\b' + k + '\\b').test(cat)));
ok('«verificar» es siempre un texto', S.filter(s => 'verificar' in s && !(typeof s.verificar === 'string' && s.verificar.trim())).map(s => s.id));
ok('«verificar» es para quien va a ir, no una nota de la revisión', S.filter(s => /(el|en el|del?) texto\b|no consta|no aparecen?\b|no figuran?\b|sin municipio|no cita\b/i.test(s.verificar || '')).map(s => s.id));
ok('todo sitio cae en Tenerife', S.filter(s => !(s.lat > 27.99 && s.lat < 28.6 && s.lon > -16.93 && s.lon < -16.1)).map(s => s.id));
ok('toda foto es de un sitio que existe', Object.keys(F).filter(k => !S.some(s => s.id === k)));
ok('toda foto tiene archivo, autor y licencia', Object.keys(F).filter(k => !['src', 'archivo', 'autor', 'licencia'].every(c => String(F[k][c] || '').trim())));
if (mal) { console.log(`❌ ${mal} comprobaciones fallidas`); process.exitCode = 1; }
