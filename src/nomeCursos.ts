/**
 * E92: os cursos pessoais importados antes da v0.337.0 citam o app como "Central Pessoal".
 * Ao abrir os dados, o texto deles passa a dizer MyKhaos. Só mexe no que veio desses três pacotes;
 * os ids (progresso, ciclos, páginas) e o "Explique com suas palavras" da pessoa ficam como estão.
 */
const PACKS = ['cp-como-foi-feito', 'curso-claude', 'curso-github'];
const OLD = 'Central Pessoal';

type Rec = Record<string, unknown>;
const isRec = (v: unknown): v is Rec => typeof v === 'object' && v !== null && !Array.isArray(v);
const mine = (id: unknown) => typeof id === 'string' && PACKS.some((p) => id === p || id.startsWith(`pk-${p}-`));

function swap<T>(v: T): T {
  if (typeof v === 'string') return v.replaceAll(OLD, 'MyKhaos') as T;
  if (Array.isArray(v)) return v.map(swap) as T;
  // `explain` é texto da pessoa.
  if (isRec(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'explain' ? x : swap(x)])) as T;
  return v;
}

export function renameCourses(study: Rec): Rec {
  const out: Rec = { ...study };
  for (const key of ['themes', 'tracks', 'cycles', 'notebooks', 'sources', 'maps', 'packs']) {
    const list = study[key];
    if (Array.isArray(list)) out[key] = list.map((x) => (isRec(x) && mine(x.id) ? swap(x) : x));
  }
  return out;
}
