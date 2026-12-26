/** Lê e junta as partes dos cursos de docs/cursos (usado por scripts/cursos.ts e por src/cursosProntos.test.ts). */
import { readdirSync, readFileSync } from 'node:fs';
import { mdCourseToPack } from '../src/curso.ts';
import { emptyStudy } from '../src/estudos.ts';
import { applyPack, quizMark, type StudyPack } from '../src/studyPack.ts';

const RAIZ = new URL('../docs/cursos/', import.meta.url);

/** Uma parte nova acrescenta temas, materiais, mapas e ciclos; nome, área e notebook vêm da parte 1. */
export function juntarPartes(packs: StudyPack[]): StudyPack {
  const [first, ...rest] = packs;
  const out: StudyPack = { ...first, temas: [...first.temas], fontes: [...(first.fontes ?? [])], mapas: [...(first.mapas ?? [])], ciclos: [...(first.ciclos ?? [])] };
  for (const p of rest) {
    if (p.id !== out.id) throw new Error(`O id "${p.id}" é diferente do da parte 1 ("${out.id}").`);
    out.temas.push(...p.temas);
    out.fontes!.push(...(p.fontes ?? []).filter((f) => !out.fontes!.some((x) => x.url === f.url)));
    out.mapas!.push(...(p.mapas ?? []));
    out.ciclos!.push(...(p.ciclos ?? []));
    if (p.projeto) out.projeto = p.projeto;
  }
  return out;
}

/** Marcas de todas as perguntas de questionário e de prova do curso, como ficam no app de quem importa. */
export function marcas(pack: StudyPack): string[] {
  const nb = applyPack(emptyStudy(), pack, '2026-01-01T00:00:00.000Z').study.notebooks[0];
  return nb.pages.flatMap((p) => p.quiz.map(quizMark));
}

/** Junta ao curso as marcas das perguntas que já foram publicadas e mudaram: é por elas que o app troca as de quem já importou. */
export function comTrocadas(pack: StudyPack, publicado: StudyPack | null): StudyPack {
  if (!publicado) return pack;
  const atuais = new Set(marcas(pack));
  const trocadas = [...new Set([...(publicado.trocadas ?? []), ...marcas(publicado)])].filter((m) => !atuais.has(m));
  return trocadas.length ? { ...pack, trocadas } : pack;
}

export interface CursoPronto {
  pasta: string;
  partes: number;
  arquivos: { nome: string; texto: string; pack: StudyPack }[];
  pack: StudyPack;
}

export function cursosProntos(): CursoPronto[] {
  return readdirSync(RAIZ, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const dir = new URL(`${d.name}/`, RAIZ);
      const num = (f: string) => Number(/_pt-(\d+)_de_\d+\.md$/.exec(f)?.[1]);
      const arquivos = readdirSync(dir)
        .filter((f) => num(f))
        .sort((a, b) => num(a) - num(b))
        .map((nome) => {
          const texto = readFileSync(new URL(nome, dir), 'utf8');
          const pack = mdCourseToPack(texto);
          if (typeof pack === 'string') throw new Error(`${nome}: ${pack}`);
          return { nome, texto, pack };
        });
      return { pasta: d.name, partes: arquivos.length, arquivos, pack: juntarPartes(arquivos.map((a) => a.pack)) };
    });
}
