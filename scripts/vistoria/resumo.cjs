// Junta as medidas de todos os aparelhos numa lista só: node resumo.cjs [filtro do tipo] [--curto]
const fs = require('node:fs');
const path = require('node:path');
const { SAIDA } = require('./base.cjs');
const filtro = process.argv[2] && !process.argv[2].startsWith('--') ? new RegExp(process.argv[2], 'i') : /./;
const roteiros = {}; const grupos = new Map(); const erros = new Map(); const cobertura = {};
const roteiroDe = (a) => (/^(pc|tablet)/.test(a) ? 'pc' : 'android');
for (const f of fs.readdirSync(SAIDA).filter((x) => x.startsWith('medidas-'))) {
  const [, aparelho, textura, , extra] = f.replace('.json', '').split('-'); const r = roteiroDe(aparelho) + (extra ? '_' + extra : '');
  roteiros[r] ??= JSON.parse(fs.readFileSync(path.join(SAIDA, `roteiro-${r}.json`), 'utf8')).estados;
  for (const [id, m] of Object.entries(JSON.parse(fs.readFileSync(path.join(SAIDA, f), 'utf8')))) {
    const c = (cobertura[`${aparelho} ${textura}`] ??= [0, 0]); c[m.pulou ? 1 : 0]++; if (m.pulou) continue;
    const e = roteiros[r][id]; const onde = `${e.rota}${e.passos.map((p) => ' › ' + p.split('|')[2]).join('')}`;
    for (const er of m.erros) erros.set(er, `${aparelho} ${onde}`);
    for (const a of m.achados) {
      if (!filtro.test(a.tipo)) continue;
      const k = `${a.tipo} | ${a.sel}`; let g = grupos.get(k); if (!g) grupos.set(k, (g = { tipo: a.tipo, sel: a.sel, ap: {}, telas: new Map(), px: 0, t: a.t }));
      const n = `${aparelho}${textura === 'vidro' ? '+v' : ''}`; g.ap[n] = (g.ap[n] ?? 0) + 1;
      if (a.px >= g.px) { g.px = a.px; g.t = a.t; g.ex = `${r}#${id} ${aparelho}-${textura}`; } if (!g.telas.has(onde)) g.telas.set(onde, id);
    }
  }
}
if (process.argv.includes('--json')) { console.log(JSON.stringify([...grupos.values()].map((g) => ({ ...g, telas: [...g.telas] })))); process.exit(); }
console.log(Object.entries(cobertura).map(([k, [a, b]]) => `${k}: ${a} (${b} sem caminho)`).join('\n'));
let tipo = '';
for (const g of [...grupos.values()].sort((a, b) => a.tipo.localeCompare(b.tipo) || b.telas.size - a.telas.size)) {
  if (g.tipo !== tipo) { tipo = g.tipo; console.log(`\n## ${tipo}`); }
  console.log(`- ${g.sel} · ${g.px}px · «${g.t}» · ${Object.entries(g.ap).map(([a, n]) => a + ':' + n).join(' ')} · ${[...g.telas.keys()].slice(0, process.argv.includes('--curto') ? 1 : 3).join(' ; ')} · ${g.ex}`);
}
console.log('\n## erros'); for (const [e, o] of erros) console.log('-', e, '·', o);
