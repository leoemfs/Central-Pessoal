/**
 * N13.1: desafios da Metamorfose. Regras puras, sem interface.
 * - Banco editável (`AppData.metaChallenges`), começando com as sugestões do Leonardo (25 ideias).
 * - Cada desafio é "todo dia" (hábito a construir), "parar de" (hábito a abandonar) ou "uma vez" (tarefa).
 * - A Proposta sugere a partir do banco (respeitando a carga: "uma vez" não conta).
 * - Durante o ano, o "desafio do mês" sugere um por vez; aceitar é opcional e fica guardado na edição (`monthly`).
 */
import type { AppData, Habit, Metamorfose, MetaChallenge, MetaChallengeGroup, MetaChallengeKind, MetaMonthly, RoutineBlock, Task } from './types.ts';
import { suggestAttributes } from './habits.ts';
import { uid } from './utils.ts';

export const GROUPS: { id: MetaChallengeGroup; label: string }[] = [
  { id: 'corpo', label: 'Corpo' },
  { id: 'mente', label: 'Mente' },
  { id: 'rotina', label: 'Rotina' },
  { id: 'dinheiro', label: 'Dinheiro' },
  { id: 'relacoes', label: 'Relações' },
  { id: 'vicios', label: 'Vícios' },
];

export const KINDS: { id: MetaChallengeKind; label: string; hint: string }[] = [
  { id: 'diario', label: 'Todo dia', hint: 'vira hábito em Corpo e mente' },
  { id: 'parar', label: 'Parar de', hint: 'vira hábito a abandonar ("Dia sem…")' },
  { id: 'unico', label: 'Uma vez', hint: 'vira tarefa; não conta na carga' },
];

const D = (id: string, text: string, group: MetaChallengeGroup, kind: MetaChallengeKind): MetaChallenge => ({ id: `desafio-${id}`, text, group, kind });

/** Sugestões que vêm no banco (ids fixos, para dar para trazer de volta). */
export const DEFAULT_CHALLENGES: MetaChallenge[] = [
  D('adia', 'Faça primeiro a tarefa que você adia', 'rotina', 'diario'),
  D('ritual', 'Crie um ritual de 30 minutos antes de dormir', 'rotina', 'diario'),
  D('piores', 'Anote os seus três piores hábitos', 'mente', 'unico'),
  D('treino', 'Treine 20 minutos, nem que seja em casa', 'corpo', 'diario'),
  D('limpo', 'Coma limpo o dia todo, sem fritura nem refrigerante', 'corpo', 'diario'),
  D('estude', 'Estude 30 minutos algo que te dê dinheiro', 'dinheiro', 'diario'),
  D('quero', 'Escreva o que você quer para este ano', 'mente', 'unico'),
  D('silencio', 'Fique 10 minutos em silêncio', 'mente', 'diario'),
  D('agua', 'Beba 3 litros de água todo dia', 'corpo', 'diario'),
  D('porno', 'Elimine a pornografia', 'vicios', 'parar'),
  D('metade', 'Termine algo que ficou pela metade', 'rotina', 'unico'),
  D('vicio', 'Corte álcool, cigarro, vape ou qualquer vício do tipo', 'vicios', 'parar'),
  D('gastos', 'Anote todos os seus gastos do dia', 'dinheiro', 'diario'),
  D('amigo', 'Ligue para um amigo que sumiu', 'relacoes', 'unico'),
  D('familia', 'Passe a noite com sua família', 'relacoes', 'unico'),
  D('desculpas', 'Peça desculpas a quem você magoou', 'relacoes', 'unico'),
  D('gelado', 'Tome banho gelado', 'corpo', 'diario'),
  D('lugar', 'Visite um lugar que você nunca foi', 'mente', 'unico'),
  D('amanha', 'Na noite anterior, organize o dia de amanhã', 'rotina', 'diario'),
  D('caverna', 'Entre no modo caverna', 'mente', 'unico'),
  D('acorde', 'Acorde sempre na mesma hora sem negociar', 'rotina', 'diario'),
  D('cama', 'Arrume a cama assim que levantar', 'rotina', 'diario'),
  D('meta', 'Escreva sua meta principal do dia', 'rotina', 'diario'),
  D('leia', 'Leia 10 páginas de um livro todo santo dia', 'mente', 'diario'),
  D('celular', 'Deixe o celular fora do quarto 3 horas antes de dormir', 'vicios', 'diario'),
  // N20B: peças dos métodos do Crescer (`metodos.ts`). Quem já usa o app recebe ao aceitar o método ou em "trazer de volta".
  D('kaizen-passo', 'Dê o menor passo na área escolhida', 'rotina', 'diario'),
  D('kaizen-area', 'Escolha a área e o menor passo', 'rotina', 'unico'),
  D('kaizen-anote', 'Anote o que melhorou no dia', 'mente', 'diario'),
  D('atomico-dois', 'Faça a versão de dois minutos do hábito novo', 'rotina', 'diario'),
  D('atomico-vista', 'Deixe à vista o que o hábito novo pede', 'rotina', 'unico'),
  D('atomico-largar', 'Dificulte um hábito que você quer largar', 'vicios', 'unico'),
  D('caverna-regras', 'Escreva os objetivos e as regras da caverna', 'mente', 'unico'),
  D('caverna-hora', 'Avance uma hora no objetivo da caverna', 'rotina', 'diario'),
  D('caverna-redes', 'Corte as redes sociais durante a caverna', 'vicios', 'parar'),
  D('caverna-contato', 'Fale com alguém querido todo dia', 'relacoes', 'diario'),
  D('pomodoro-blocos', 'Faça 2 blocos de 25 minutos de foco', 'rotina', 'diario'),
  D('pomodoro-lugar', 'Separe um lugar sem celular para o foco', 'rotina', 'unico'),
  D('estoico-separe', 'Pela manhã, separe o que depende de você', 'mente', 'diario'),
  D('estoico-reveja', 'À noite, reveja o dia sem se castigar', 'mente', 'diario'),
  D('gtd-anote', 'Anote num lugar só tudo o que está na cabeça', 'mente', 'unico'),
  D('gtd-passo', 'Escreva o próximo passo das pendências', 'rotina', 'diario'),
  D('gtd-dois', 'Resolva na hora o que leva dois minutos', 'rotina', 'diario'),
  // Segunda leva de métodos (27/12). O Coma o sapo usa também o `desafio-adia`, lá de cima.
  D('eisen-separe', 'Separe as pendências em urgentes e importantes', 'rotina', 'unico'),
  D('eisen-importante', 'Faça algo importante que não é urgente', 'rotina', 'diario'),
  D('eisen-corte', 'Risque da lista algo que não importa', 'rotina', 'unico'),
  D('sapo-vespera', 'À noite, escolha a tarefa mais difícil de amanhã', 'rotina', 'diario'),
  D('sapo-mensagens', 'Comece a tarefa difícil antes de ver mensagens', 'rotina', 'diario'),
  D('tres-projeto', 'Escolha o seu projeto mais importante de agora', 'rotina', 'unico'),
  D('tres-dia', 'Monte o dia: 1 projeto, 3 curtas e 3 de manutenção', 'rotina', 'diario'),
  D('tres-manutencao', 'Faça 3 tarefas de manutenção da casa ou da vida', 'rotina', 'diario'),
  D('blocos-modelo', 'Desenhe os blocos de um dia comum', 'rotina', 'unico'),
  D('blocos-foco', 'Cumpra um bloco de foco com hora marcada', 'rotina', 'diario'),
  D('blocos-mensagens', 'Responda mensagens só nos horários marcados', 'rotina', 'diario'),
  D('decisao-saidas', 'Escreva 3 saídas para uma decisão em aberto', 'mente', 'unico'),
  D('decisao-anote', 'Anote uma decisão do dia e o motivo dela', 'mente', 'diario'),
  D('decisao-prazo', 'Marque o dia de decidir algo que está parado', 'mente', 'unico'),
  D('metacog-explique', 'Explique sem olhar o que você estudou ou leu', 'mente', 'diario'),
  D('metacog-compare', 'Compare dois jeitos de estudar o mesmo assunto', 'mente', 'unico'),
  D('metacog-duvida', 'Anote uma coisa que você ainda não entendeu', 'mente', 'diario'),
  D('para-projetos', 'Liste os projetos que você está tocando agora', 'rotina', 'unico'),
  D('para-frase', 'Guarde uma ideia do dia com uma frase sua', 'mente', 'diario'),
  D('para-arquive', 'Arquive as notas que você não usa mais', 'rotina', 'unico'),
];

export const kindLabel = (k: MetaChallengeKind) => KINDS.find((x) => x.id === k)!.label;
export const groupLabel = (g: MetaChallengeGroup) => GROUPS.find((x) => x.id === g)!.label;

/** Backup e dados antigos: sem a lista = as sugestões; itens estranhos saem. */
export function normalizeChallenges(raw: unknown): MetaChallenge[] {
  if (raw === undefined) return DEFAULT_CHALLENGES.map((c) => ({ ...c }));
  if (!Array.isArray(raw)) return [];
  const G = GROUPS.map((g) => g.id);
  const K = KINDS.map((k) => k.id);
  return raw
    .filter((x): x is Record<string, unknown> => !!x && typeof x === 'object' && typeof (x as { id?: unknown }).id === 'string' && typeof (x as { text?: unknown }).text === 'string' && !!((x as { text: string }).text.trim()))
    .map((x) => ({
      id: x.id as string,
      text: (x.text as string).trim(),
      group: G.includes(x.group as MetaChallengeGroup) ? (x.group as MetaChallengeGroup) : 'mente',
      kind: K.includes(x.kind as MetaChallengeKind) ? (x.kind as MetaChallengeKind) : 'diario',
    }));
}

/** Desafios do mês guardados na edição. */
export function normalizeMonthly(raw: unknown): MetaMonthly[] {
  if (!Array.isArray(raw)) return [];
  const K = KINDS.map((k) => k.id);
  return raw
    .filter((x): x is Record<string, unknown> => !!x && typeof x === 'object')
    .filter((x) => typeof x.month === 'string' && typeof x.text === 'string' && typeof x.createdId === 'string' && K.includes(x.kind as MetaChallengeKind))
    .map((x) => ({ month: x.month as string, text: x.text as string, kind: x.kind as MetaChallengeKind, createdId: x.createdId as string, at: typeof x.at === 'string' ? x.at : '' }));
}

// ---------- Banco ----------

/** Cria ou muda um desafio (texto vazio não grava). */
export function saveChallenge(d: AppData, c: MetaChallenge): AppData {
  const text = c.text.trim();
  if (!text) return d;
  const item = { ...c, text };
  const has = d.metaChallenges.some((x) => x.id === c.id);
  return { ...d, metaChallenges: has ? d.metaChallenges.map((x) => (x.id === c.id ? item : x)) : [...d.metaChallenges, item] };
}

export const newChallenge = (group: MetaChallengeGroup = 'mente'): MetaChallenge => ({ id: uid(), text: '', group, kind: 'diario' });

export function removeChallenge(d: AppData, id: string): AppData {
  return { ...d, metaChallenges: d.metaChallenges.filter((x) => x.id !== id) };
}

/** Sugestões que a pessoa tirou do banco (dá para trazer de volta). */
export function missingDefaults(d: Pick<AppData, 'metaChallenges'>): MetaChallenge[] {
  const ids = new Set(d.metaChallenges.map((c) => c.id));
  return DEFAULT_CHALLENGES.filter((c) => !ids.has(c.id));
}

export function restoreDefaults(d: AppData): AppData {
  const miss = missingDefaults(d);
  return miss.length ? { ...d, metaChallenges: [...d.metaChallenges, ...miss.map((c) => ({ ...c }))] } : d;
}

// ---------- Sugestões ----------

/** Área do Você ou resposta da entrevista → grupo do banco. */
const AREA_GROUP: Record<string, MetaChallengeGroup> = {
  'Saúde': 'corpo', 'Exercício': 'corpo', 'Academia': 'corpo', 'Dieta': 'corpo',
  'Sono': 'rotina', 'Sono ruim': 'rotina', 'Acordar cedo': 'rotina', 'Casa': 'rotina', 'Casa e tarefas': 'rotina', 'Trabalho': 'rotina',
  'Dinheiro': 'dinheiro', 'Preocupação com dinheiro': 'dinheiro', 'Guardar dinheiro': 'dinheiro', 'Estudos': 'dinheiro',
  'Relações': 'relacoes', 'Amigos e família': 'relacoes', 'Pessoas': 'relacoes',
  'Meditar': 'mente', 'Descanso': 'mente', 'Ler': 'mente', 'Lazer': 'mente',
  'Celular e redes': 'vicios',
};

const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** Desafios do banco ainda não usados (nem hábito ativo com o mesmo nome, nem já escolhido). */
function unused(d: Pick<AppData, 'metaChallenges' | 'habits'>, taken: string[]): MetaChallenge[] {
  const have = new Set([...d.habits.filter((h) => !h.archivedAt).map((h) => plain(h.name)), ...taken.map(plain)]);
  return d.metaChallenges.filter((c) => !have.has(plain(c.text)));
}

/** Até `n` desafios para a Proposta, primeiro os dos grupos das áreas que a pessoa quer mudar. */
export function suggestChallenges(d: Pick<AppData, 'metaChallenges' | 'habits'>, focus: string[], taken: string[], n = 6): MetaChallenge[] {
  const groups = [...new Set(focus.map((f) => AREA_GROUP[f]).filter(Boolean))];
  const list = unused(d, taken);
  const rank = (c: MetaChallenge) => (groups.includes(c.group) ? groups.indexOf(c.group) : groups.length);
  return [...list].sort((a, b) => rank(a) - rank(b)).slice(0, n);
}

/** Textos já usados na edição: proposta e desafios do mês. */
export function usedTexts(ed: Pick<Metamorfose, 'proposal' | 'monthly'>): string[] {
  const p = ed.proposal;
  return [...(p?.newHabits ?? []), ...(p?.quits ?? []), ...(p?.once ?? []), ...ed.monthly.map((m) => m.text)];
}

/** Sugestão do desafio do mês: gira pelo banco a cada mês (`skip` = "Outro"). null = banco vazio ou tudo usado. */
export function monthSuggestion(d: Pick<AppData, 'metaChallenges' | 'habits'>, ed: Pick<Metamorfose, 'proposal' | 'monthly'>, month: string, skip = 0): MetaChallenge | null {
  const list = unused(d, usedTexts(ed));
  if (!list.length) return null;
  const m = Number(month.slice(5, 7)) + Number(month.slice(0, 4)) * 12;
  return list[(m + skip) % list.length];
}

// ---------- Virar hábito ou tarefa ----------

const COLORS = ['#22c55e', '#3b82f6', '#8b5cf6', '#f97316', '#ec4899', '#06b6d4'];

function periodOf(text: string): Habit['period'] {
  const t = plain(text);
  if (/dormir|noite/.test(t)) return 'noite';
  if (/acord|levantar|cama|do dia$/.test(t)) return 'manha';
  return 'livre';
}

/** Hábito novo a partir do texto: "todo dia" constrói, "parar de" abandona. */
export function challengeHabit(text: string, kind: 'diario' | 'parar', today: string, i = 0): Habit {
  const now = new Date().toISOString();
  return {
    id: uid(), name: text, color: COLORS[i % COLORS.length], kind: kind === 'parar' ? 'abandonar' : 'construir', checks: [], days: [0, 1, 2, 3, 4, 5, 6],
    period: periodOf(text), time: '', cue: '', target: 66, slips: [], startDate: today,
    goal: null, unit: '', step: 1, amounts: {}, attrs: suggestAttributes(text), link: '', createdAt: now, pauses: [], archivedAt: null, auto: [], autoChecks: [],
  };
}

/** Tarefa a partir de um desafio "uma vez" (sem prazo, etiqueta Metamorfose). */
export function challengeTask(text: string): Task {
  return { id: uid(), title: text, notes: 'Desafio da Metamorfose', due: null, priority: 'media', tag: 'Metamorfose', done: false, createdAt: new Date().toISOString(), doneAt: null };
}

/** Aceita o desafio do mês: cria o hábito ou a tarefa e guarda na edição. */
export function acceptMonthly(d: AppData, edId: string, c: Pick<MetaChallenge, 'text' | 'kind'>, today: string): AppData {
  const ed = d.metamorfoses.find((m) => m.id === edId);
  if (!ed || ed.status !== 'ativa') return d;
  const month = today.slice(0, 7);
  if (ed.monthly.some((m) => m.month === month && plain(m.text) === plain(c.text))) return d;
  let next: AppData = d;
  let createdId: string;
  if (c.kind === 'unico') {
    const t = challengeTask(c.text);
    createdId = t.id;
    next = { ...d, tasks: [...d.tasks, t] };
  } else {
    const h = challengeHabit(c.text, c.kind, today, d.habits.length);
    createdId = h.id;
    next = { ...d, habits: [...d.habits, h] };
  }
  const item: MetaMonthly = { month, text: c.text, kind: c.kind, createdId, at: today };
  const stamp = new Date().toISOString();
  // N21B.2: o desafio "todo dia" aceito entra no "Dia da Metamorfose" (se o modelo existe).
  if (c.kind === 'diario') next = addToMetaModel(next, ed.year, createdId, c.text);
  return { ...next, metamorfoses: next.metamorfoses.map((m) => (m.id === edId ? { ...m, monthly: [...m.monthly, item], updatedAt: stamp } : m)) };
}

/** Desafios aceitos no mês. */
export const monthlyOf = (ed: Pick<Metamorfose, 'monthly'>, month: string) => ed.monthly.filter((m) => m.month === month);

// ---------- N21B.2: desafios na rotina ----------

/** Id do "Dia da Metamorfose" de uma edição (o mesmo de `metaProposta.ts`). */
export const metaModelId = (year: number) => `rot-meta-${year}`;
export const habitLink = (id: string) => `habito:${id}`;

/** Bloco "quando der" de uma peça ou desafio (ligado ao hábito dele). */
export function pieceBlock(d: Pick<AppData, 'habits'>, mid: string, pieceId: string, habitId: string, name: string): RoutineBlock {
  const h = d.habits.find((x) => x.id === habitId);
  return { id: `${mid}-${pieceId}`, start: '18:00', end: '18:15', name, link: habitLink(habitId), color: h?.color ?? '#a78bfa', flex: 'quando' };
}

/** Desafio do mês aceito ("todo dia"): entra no "Dia da Metamorfose" como bloco "quando der" (se o modelo existe). */
export function addToMetaModel(d: AppData, year: number, habitId: string, name: string): AppData {
  const mid = metaModelId(year);
  const m = d.rotinas.models.find((x) => x.id === mid);
  if (!m || m.blocks.some((b) => b.link === habitLink(habitId))) return d;
  const b = pieceBlock(d, mid, `d-${habitId}`, habitId, name);
  return { ...d, rotinas: { ...d.rotinas, models: d.rotinas.models.map((x) => (x.id === mid ? { ...x, blocks: [...x.blocks, b] } : x)) } };
}
