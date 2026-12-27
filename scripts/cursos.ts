/**
 * Junta as partes de um curso (docs/cursos/<pasta>/*.md) num arquivo só, em public/estudos/<id>.json,
 * para o link direto #/estudos/importar/<id> trazer sempre tudo o que já está pronto.
 * Rode depois de escrever ou mudar uma parte: node --experimental-strip-types scripts/cursos.ts
 * Pergunta de questionário reescrita: o script compara com o arquivo que está no main (origin/main) e anota
 * a antiga em `trocadas`, para o app trocar a de quem já importou.
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import type { StudyPack } from '../src/studyPack.ts';
import { comTrocadas, cursosProntos } from './cursosLib.ts';

/** O curso como está publicado (null = curso novo). */
function publicado(id: string): StudyPack | null {
  const arquivo = `public/estudos/${id}.json`;
  const git = (...args: string[]) => execFileSync('git', args, { cwd: new URL('..', import.meta.url), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (!git('ls-tree', '--name-only', 'origin/main', arquivo).trim()) return null;
  const pack: StudyPack = JSON.parse(git('show', `origin/main:${arquivo}`));
  // O link pode ter trocado de curso (M75: central-pessoal.json trazia o cp-como-foi-feito): aí não há pergunta para trocar.
  return pack.id === id ? pack : null;
}

for (const { pasta, partes, pack } of cursosProntos()) {
  const completo = comTrocadas(pack, publicado(pack.id));
  writeFileSync(new URL(`../public/estudos/${pack.id}.json`, import.meta.url), JSON.stringify(completo, null, 1) + '\n');
  const trilhas = pack.temas.flatMap((t) => t.trilhas);
  console.log(`${pasta}: ${partes} parte(s), ${trilhas.length} trilhas, ${trilhas.flatMap((t) => t.topicos).length} tópicos → public/estudos/${pack.id}.json${completo.trocadas ? ` (${completo.trocadas.length} perguntas trocadas)` : ''}`);
}
