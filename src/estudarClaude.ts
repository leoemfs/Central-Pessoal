/**
 * M82: Estudar com o Claude, sem chave paga (cartão no tópico de Estudos).
 * - O app monta o pedido com o texto do tópico; a pessoa vê, copia, leva ao Claude e cola a resposta de volta.
 * - Explicar mais fácil → vai para o fim do texto do tópico, com o título "Explicação mais fácil" (nunca apaga nada).
 * - Criar perguntas → a pessoa marca quais ficam; entram em `questions` (guardadas até o Concluí, se ainda não concluiu).
 * - Corrigir minha explicação → fica em `page.fix`, junto da explicação; a explicação nunca é trocada.
 * - `study.askDays` guarda o dia de cada resposta aproveitada: mostra se vale o M55 (chave paga).
 */
import { parseQuestions } from './curso.ts';
import { docIsEmpty } from './estudos.ts';
import { concludePage, explainPrompt, isActive, MAX_QUESTIONS, newQuestion } from './revisar.ts';
import { mdToDoc } from './studyPack.ts';
import type { RichNode, StudyData, StudyFix, StudyPage } from './types.ts';

export type AskKind = 'explicar' | 'perguntas' | 'corrigir';

export const ASK_TITLE: Record<AskKind, string> = { explicar: 'Explicar mais fácil', perguntas: 'Criar perguntas', corrigir: 'Corrigir minha explicação' };

/** Título da explicação posta no fim do texto do tópico. */
export const EASY_TITLE = 'Explicação mais fácil';

/** No máximo quantas perguntas por pedido. */
export const ASK_QUESTIONS = 3;

// ---------- Texto do tópico para o pedido ----------

function inline(n: RichNode): string {
  if (typeof n.text === 'string') {
    if (n.marks?.some((m) => m.type === 'code')) return `\`${n.text}\``;
    // O espaço fica fora do negrito: "**assim** " e não "**assim **".
    if (n.marks?.some((m) => m.type === 'bold') && n.text.trim()) return n.text.replace(/^(\s*)([\s\S]*?)(\s*)$/, '$1**$2**$3');
    return n.text;
  }
  if (n.type === 'hardBreak') return '\n';
  return (n.content ?? []).map(inline).join('');
}

function blocks(n: RichNode): string[] {
  const kids = () => (n.content ?? []).flatMap(blocks);
  const items = (mark: (i: number, x: RichNode) => string) => [(n.content ?? []).map((x, i) => `${mark(i, x)} ${(x.content ?? []).flatMap(blocks).join('\n').replace(/\n+/g, '\n  ')}`).join('\n')];
  switch (n.type) {
    case 'paragraph':
      return [inline(n)];
    case 'heading':
      return [`## ${inline(n)}`];
    case 'codeBlock':
      return [`\`\`\`\n${inline(n)}\n\`\`\``];
    case 'bulletList':
      return items(() => '-');
    case 'orderedList':
      return items((i) => `${i + 1}.`);
    case 'taskList':
      return items((_, x) => (x.attrs?.checked ? '- [x]' : '- [ ]'));
    case 'blockquote':
      return [kids().join('\n').replace(/^/gm, '> ')];
    case 'detailsSummary':
      return [`**${inline(n)}**`];
    case 'videoCard':
      return typeof n.attrs?.url === 'string' ? [n.attrs.url] : [];
    case 'image':
    case 'horizontalRule':
      return [];
    default:
      return kids();
  }
}

/** Texto do tópico em markdown simples, para a IA ler (sem imagens). */
export function docToMd(doc: RichNode | undefined): string {
  return doc
    ? blocks(doc)
        .filter((b) => b.trim())
        .join('\n\n')
        .trim()
    : '';
}

// ---------- Pedidos ----------

/** Perguntas que ainda cabem no tópico (o limite vale para todas: do curso, suas e do Claude). */
export const roomFor = (page: StudyPage) => Math.max(0, MAX_QUESTIONS - page.questions.length);

const FORMAT: Record<AskKind, (n: number) => string> = {
  explicar: () => 'Responda só com a explicação, sem introdução e sem perguntas no fim. Pode usar **negrito** e listas com "-". Não use títulos nem tabelas.',
  perguntas: (n) => `Responda só com ${n === 1 ? 'a pergunta' : 'as perguntas'}, uma por linha, exatamente neste formato:\n- pergunta | resposta curta`,
  corrigir: () => 'Responda só com estas 3 linhas, exatamente neste formato:\nCerto: o que está certo na minha explicação\nFaltou: o que faltou ou está errado, com a forma certa (se não faltou nada, escreva "nada")\nDica: uma dica curta para lembrar',
};

/** O pedido inteiro, como a pessoa vê e copia. Só leva o que está aqui: curso, tópico, texto e, conforme o botão, a explicação ou as perguntas. */
export function askPrompt(kind: AskKind, page: StudyPage, course: string): string {
  const n = Math.min(ASK_QUESTIONS, roomFor(page));
  const text = docIsEmpty(page.doc) ? '' : docToMd(page.doc);
  const what: Record<AskKind, string> = {
    explicar: 'Explique este tópico de um jeito mais fácil, em português simples, para quem nunca viu o assunto, com um exemplo do dia a dia. No máximo 150 palavras. Se o assunto for um idioma, explique em português e deixe os exemplos no idioma.',
    perguntas: `Crie ${n === 1 ? '1 pergunta' : `${n} perguntas`} para eu lembrar deste tópico sem olhar, cada uma com resposta de até uma frase. Pergunte o que mais importa e não repita as que já tenho.`,
    corrigir: 'Leia a minha explicação deste tópico e me diga o que está certo e o que faltou. Seja direto e use português simples. Cada parte com no máximo 2 frases.',
  };
  const mine = page.questions.map((x) => `- ${x.q}`).join('\n');
  return [
    `Estou estudando "${page.name}", de "${course}".`,
    what[kind],
    FORMAT[kind](n),
    kind === 'corrigir' ? `Minha explicação:\n${page.explain.trim()}` : '',
    kind === 'perguntas' && mine ? `Perguntas que já tenho:\n${mine}` : '',
    `Texto do tópico:\n${text || '(ainda sem texto: use o que você sabe sobre o assunto)'}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

/** Mensagem para a mesma conversa, quando a resposta veio fora do formato. */
export const askFix = (kind: Exclude<AskKind, 'explicar'>, page: StudyPage) => `O app não conseguiu ler a sua resposta. Mande de novo, no formato combinado.\n\n${FORMAT[kind](Math.min(ASK_QUESTIONS, roomFor(page)))}`;

// ---------- Respostas ----------

/** Tira a cerca de código que envolve a resposta inteira e as sobras de copiar e colar. */
function clean(raw: string): string {
  const t = raw.replace(/\r/g, '').trim();
  const whole = /^```[a-z]*\n([\s\S]*?)\n```$/i.exec(t);
  return (whole && !whole[1].includes('```') ? whole[1] : t).trim();
}
const bare = (s: string) => s.replace(/\*\*/g, '').replace(/`([^`]*)`/g, '$1').trim();

/** Arruma o markdown da resposta para o editor: títulos pequenos, listas juntas, sem itálico nem linhas divisórias. */
function tidy(md: string): string {
  const out: string[] = [];
  const item = /^([-*]|\d+\.)\s+/;
  let code = false;
  for (const raw of md.split('\n')) {
    if (raw.trim().startsWith('```')) {
      code = !code;
      out.push(raw.trim());
      continue;
    }
    if (code) {
      out.push(raw);
      continue;
    }
    let l = raw.trim().replace(/^[•–]\s+/, '- ').replace(/^(\d+)\)\s+/, '$1. ');
    if (/^([-*_])\1{2,}$/.test(l)) continue;
    l = l.replace(/^#{1,6}\s+(.*)$/, (_, t: string) => `## ${bare(t)}`).replace(/(^|[\s("“])\*(?![\s*])([^*]+?)\*(?=[\s.,;:!?)"”]|$)/g, '$1$2');
    // Lista com linha em branco no meio: junta (senão a numerada recomeça do 1).
    if (item.test(l) && out.length > 1 && !out[out.length - 1] && item.test(out[out.length - 2])) out.pop();
    out.push(l);
  }
  return out.join('\n').trim();
}

export type AskAnswer = { kind: 'explicar'; doc: RichNode } | { kind: 'perguntas'; rows: { q: string; a: string }[] } | { kind: 'corrigir'; fix: Omit<StudyFix, 'of'> };

const LABELS: [RegExp, 'ok' | 'miss' | 'tip'][] = [
  [/^(?:est[áa] )?certo$/i, 'ok'],
  [/^(?:o que )?(?:faltou|falta|(?:est[áa] )?errado)$/i, 'miss'],
  [/^dica$/i, 'tip'],
];

function readFix(text: string): Omit<StudyFix, 'of'> | null {
  const got = { ok: [] as string[], miss: [] as string[], tip: [] as string[] };
  let cur: keyof typeof got | null = null;
  for (const raw of text.split('\n')) {
    const l = bare(raw).replace(/^(?:#{1,6}|[-*•]|\d+[.)])\s+/, '');
    if (!l) continue;
    const at = l.indexOf(':');
    const name = (at < 0 ? l : l.slice(0, at)).replace(/^[^\p{L}]+/u, '').trim();
    const hit = LABELS.find(([re]) => re.test(name));
    if (hit) cur = hit[1];
    const rest = hit ? (at < 0 ? '' : l.slice(at + 1).trim()) : l;
    if (cur && rest) got[cur].push(rest);
  }
  const join = (l: string[]) => l.join('\n').replace(/^\p{Ll}/u, (c) => c.toUpperCase());
  const fix = { ok: join(got.ok), miss: join(got.miss), tip: join(got.tip) };
  return fix.ok || fix.miss ? fix : null;
}

/** Lê a resposta colada. Texto = o que deu errado, em português simples. */
export function readAnswer(kind: AskKind, raw: string, prompt: string): AskAnswer | string {
  const text = clean(raw);
  if (!text) return 'Não há texto para colar. Copie a resposta do Claude e tente de novo.';
  // O engano mais comum: a área de transferência ainda está com o pedido.
  if (text.startsWith(prompt.slice(0, prompt.indexOf('\n')))) return 'Este é o pedido, não a resposta. Copie a resposta do Claude e cole de novo.';
  if (kind === 'explicar') {
    const md = tidy(text).replace(new RegExp(`^(?:## )?(?:\\*\\*)?${EASY_TITLE}(?:\\*\\*)?:?\\s*\\n+`, 'i'), '');
    return { kind, doc: mdToDoc(md.replace(/^## /gm, '### ')) };
  }
  if (kind === 'corrigir') {
    const fix = readFix(text);
    return fix ? { kind, fix } : 'Não encontrei as partes Certo e Faltou nesta resposta.';
  }
  const rows = parseQuestions(text.split('\n').map((l) => bare(l).replace(/^\|\s*|\s*\|$/g, '').replace(/^•\s+/, '- ')))
    .map((x) => ({ q: x.pergunta, a: x.resposta }))
    .filter((x) => /[\p{L}\d]/u.test(x.q) && !/^pergunta$/i.test(x.q));
  return rows.length ? { kind, rows } : 'Não encontrei perguntas nesta resposta. Cada uma vem numa linha, com a resposta depois de uma barra: pergunta | resposta.';
}

// ---------- Guardar ----------

const same = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');

/** Põe a explicação no fim do texto do tópico, com título. O que já estava lá não muda. */
export function addEasy(page: StudyPage, doc: RichNode): StudyPage {
  const old = docIsEmpty(page.doc) ? [] : [...(page.doc.content ?? [])];
  // Tira só os parágrafos vazios do fim, para o título não ficar longe do texto.
  while (old.length && old[old.length - 1].type === 'paragraph' && docIsEmpty(old[old.length - 1])) old.pop();
  const title: RichNode = { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: EASY_TITLE }] };
  return { ...page, doc: { type: 'doc', content: [...old, title, ...(doc.content ?? [])] } };
}

/** Junta as perguntas escolhidas, até o limite e sem repetir. Tópico ainda não concluído: ficam guardadas até o Concluí. */
export function addQuestions(page: StudyPage, rows: { q: string; a: string }[], done: boolean, today: string): StudyPage {
  const have = new Set(page.questions.map((x) => same(x.q)));
  const fresh = rows.filter((r) => r.q.trim() && !have.has(same(r.q)) && have.add(same(r.q))).slice(0, roomFor(page));
  if (!fresh.length) return page;
  return { ...page, questions: [...page.questions, ...fresh.map((r) => ({ ...newQuestion(r.q, r.a, today), ...(done ? {} : { due: '' }) }))] };
}

/** Guarda a explicação escrita na folha Corrigir. Concluído: vale como a folha Concluí; senão, só guarda o texto. */
export function saveExplain(page: StudyPage, explain: string, done: boolean, today: string, now: string): StudyPage {
  const auto = explainPrompt(page.name);
  if (done) return concludePage(page, explain, page.questions.filter((x) => x.q !== auto), today, now);
  const text = explain.trim();
  return { ...page, explain: text, questions: page.questions.map((x) => (x.q === auto && isActive(x) ? { ...x, a: text } : x)) };
}

/** Guarda a correção junto da explicação que foi corrigida. */
export const saveFix = (page: StudyPage, fix: Omit<StudyFix, 'of'>): StudyPage => ({ ...page, fix: { ...fix, of: page.explain.trim() } });

/** A correção ainda é da explicação de agora? */
export const fixIsCurrent = (page: StudyPage) => !!page.fix && page.fix.of === page.explain.trim();

/** O que mostrar no Revisar, embaixo da explicação: só o que faltou, e só enquanto a explicação for a mesma. */
export function fixForReview(page: StudyPage): string {
  if (!page.fix || !fixIsCurrent(page) || /^nada\b.{0,20}$/i.test(page.fix.miss)) return '';
  return page.fix.miss;
}

// ---------- Quanto usa (teste para o M55) ----------

export const addAsk = (study: StudyData, today: string): StudyData => ({ ...study, askDays: [...study.askDays, today].sort() });

export const asksInMonth = (study: StudyData, today: string) => study.askDays.filter((d) => d.slice(0, 7) === today.slice(0, 7)).length;

/** Junta os pedidos de dois aparelhos: por dia, vale o maior número (os dois lados podem ter os mesmos). */
export function mergeAsks(a: string[], b: string[]): string[] {
  const count = (list: string[], d: string) => list.filter((x) => x === d).length;
  return [...new Set([...a, ...b])].sort().flatMap((d) => Array<string>(Math.max(count(a, d), count(b, d))).fill(d));
}
