/**
 * Junta as partes de um curso (docs/cursos/<pasta>/*.md) num arquivo só, em public/estudos/<id>.json,
 * para o link direto #/estudos/importar/<id> trazer sempre tudo o que já está pronto.
 * Rode depois de escrever ou mudar uma parte: node --experimental-strip-types scripts/cursos.ts
 */
import { writeFileSync } from 'node:fs';
import { cursosProntos } from './cursosLib.ts';

for (const { pasta, partes, pack } of cursosProntos()) {
  writeFileSync(new URL(`../public/estudos/${pack.id}.json`, import.meta.url), JSON.stringify(pack, null, 1) + '\n');
  const trilhas = pack.temas.flatMap((t) => t.trilhas);
  console.log(`${pasta}: ${partes} parte(s), ${trilhas.length} trilhas, ${trilhas.flatMap((t) => t.topicos).length} tópicos → public/estudos/${pack.id}.json`);
}
