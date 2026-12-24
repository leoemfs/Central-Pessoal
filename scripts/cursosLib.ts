/** Lê e junta as partes dos cursos de docs/cursos (usado por scripts/cursos.ts e por src/cursosProntos.test.ts). */
import { readdirSync, readFileSync } from 'node:fs';
import { mdCourseToPack } from '../src/curso.ts';
import type { StudyPack } from '../src/studyPack.ts';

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
