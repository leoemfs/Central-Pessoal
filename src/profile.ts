/**
 * Você: o perfil da pessoa e o motor de sugestões.
 * Regras fixas, sem internet e sem IA. Toda sugestão diz o porquê, citando o que a pessoa contou.
 */
import type { AboutCheck, AboutMe, AboutScore, AppData, BestTime, CalendarEvent, DayPeriod, Fitness, Goal, Habit, LearnKind, LearnPrefs, MoneyChallenge, Onboarding, PracticeLikes, Profile, SuggestArea, SuggestPrefs } from './types.ts';
import { addDays, fromISO, todayISO, uid } from './utils.ts';
import { suggestAttributes } from './habits.ts';
import { BOX_COLORS, newBox } from './boxes.ts';

type Opt = [value: string, label: string];

export const AREAS: Opt[] = [['corpo', 'Corpo e saúde'], ['rotina', 'Rotina e organização'], ['mente', 'Mente e estudo'], ['dinheiro', 'Dinheiro'], ['largar', 'Largar hábitos'], ['bemestar', 'Bem-estar e calma']];
export const DAY: Opt[] = [['sentado', 'Trabalho sentado'], ['empe', 'Trabalho em pé'], ['estudo', 'Estudo'], ['cuido', 'Cuido de alguém'], ['noite', 'Trabalho à noite']];
export const FREE: [number, string][] = [[10, '10 min'], [20, '20 min'], [30, '30 min'], [60, '1 hora']];
export const LIKES: Opt[] = [['fora', 'Ao ar livre'], ['casa', 'Em casa'], ['sozinho', 'Sozinho(a)'], ['grupo', 'Em grupo']];
export const QUITS: Opt[] = [['redes', 'Redes sociais à noite'], ['doce', 'Doce'], ['cigarro', 'Cigarro'], ['refri', 'Refrigerante'], ['procrastinar', 'Procrastinar'], ['unha', 'Roer unha']];
export const LIMITS: Opt[] = [['joelho', 'Dor no joelho'], ['costas', 'Dor nas costas'], ['tempo', 'Pouco tempo'], ['ansiedade', 'Ansiedade'], ['sono', 'Sono ruim'], ['semacademia', 'Sem academia perto'], ['orcamento', 'Orçamento apertado']];
export const MONEY: [MoneyChallenge, string][] = [['atraso', 'Contas atrasando'], ['gasto', 'Gasto mais do que devia'], ['naosei', 'Não sei quanto entra e sai'], ['ok', 'Está sob controle']];
export const SAVE: Opt[] = [['viagem', 'Viagem'], ['reserva', 'Reserva de emergência'], ['casa', 'Casa'], ['carro', 'Carro'], ['estudo', 'Estudo'], ['nada', 'Nada agora']];
export const EX_SHORT = ['Correr 5 km', 'Ler 1 livro por mês', 'Dormir antes das 23h', 'Organizar a casa'];
export const EX_LONG = ['Juntar R$ 10 mil', 'Viajar para fora', 'Trocar de emprego', 'Aprender inglês'];

/** Quantas perguntas a entrevista tem (as telas ficam em Voce.tsx). */
export const INTERVIEW_STEPS = 7;
/**
 * Perguntas da entrevista do Você, pelo número (E4, "Completar o perfil"):
 * 0 horários (e nome, se faltar) · 1 dia a dia · 2 áreas · 3 metas · 4 dinheiro · 5 largar · 6 limitações e preferências.
 * As áreas vêm da montagem do app: só são perguntadas aqui se ainda estiverem vazias.
 */
export function interviewQuestions(p: Pick<Profile, 'areas'>): number[] {
  return [0, 1, ...(p.areas.length ? [] : [2]), 3, 4, 5, 6];
}
/** Quantas perguntas faltam, a partir de onde a pessoa parou. */
export function questionsLeft(p: Pick<Profile, 'areas' | 'onboarding'>): number {
  return interviewQuestions(p).filter((q) => q >= p.onboarding.step).length;
}
/** "Agora não" no cartão do Início esconde por estes dias; depois de 2 vezes, só pela página Você. */
export const ASK_SNOOZE_DAYS = 7;

export const labelOf = (list: Opt[] | [string, string][], v: string) => list.find((x) => x[0] === v)?.[1] ?? v;

export function emptyProfile(state: Onboarding['state'] = 'novo'): Profile {
  return {
    name: '', wake: '07:00', sleep: '23:00', day: [], free: 20, likes: [], areas: [], shortGoals: [], longGoals: [],
    quits: [], noQuit: false, limits: [], noLimit: false, notes: '',
    money: { challenge: '', saveFor: '', amount: null },
    onboarding: { state, step: 0, askHiddenUntil: null, askDismissals: 0 },
    dismissed: [], accepted: [], updatedAt: '', about: emptyAbout(), practiceLikes: { items: {}, asked: {}, off: false }, notSo: [], learn: { off: [], since: '' },
    suggest: { off: [], no: {}, answered: { day: '', n: 0, areas: [] } },
  };
}

type Rec = Record<string, unknown>;
const isRec = (x: unknown): x is Rec => typeof x === 'object' && x !== null && !Array.isArray(x);
const strs = (x: unknown) => (Array.isArray(x) ? x.filter((i): i is string => typeof i === 'string') : []);
const str = (x: unknown, def = '') => (typeof x === 'string' ? x : def);
const hhmm = (x: unknown, def: string) => (typeof x === 'string' && /^\d{2}:\d{2}$/.test(x) ? x : def);
const goals = (x: unknown): Goal[] =>
  Array.isArray(x)
    ? x.filter((g): g is Rec => isRec(g) && typeof g.text === 'string').map((g) => ({ id: str(g.id) || uid(), text: g.text as string, when: str(g.when), doneAt: typeof g.doneAt === 'string' ? g.doneAt : null }))
    : [];

/**
 * Lê o perfil salvo. Sem perfil: quem já tinha dados (atualização ou backup antigo) entra como "pulou",
 * para não ver a entrevista de surpresa; quem está começando agora, como "novo".
 */
export function normalizeProfile(raw: unknown, existingUser: boolean): Profile {
  if (!isRec(raw)) return emptyProfile(existingUser ? 'pulou' : 'novo');
  const base = emptyProfile();
  const m = isRec(raw.money) ? raw.money : {};
  const o = isRec(raw.onboarding) ? raw.onboarding : {};
  const challenge = MONEY.some((x) => x[0] === m.challenge) ? (m.challenge as MoneyChallenge) : '';
  return {
    name: str(raw.name).slice(0, 30),
    wake: hhmm(raw.wake, base.wake),
    sleep: hhmm(raw.sleep, base.sleep),
    day: strs(raw.day),
    free: typeof raw.free === 'number' && raw.free > 0 ? raw.free : base.free,
    likes: strs(raw.likes),
    areas: strs(raw.areas),
    shortGoals: goals(raw.shortGoals),
    longGoals: goals(raw.longGoals),
    quits: strs(raw.quits),
    noQuit: raw.noQuit === true,
    limits: strs(raw.limits),
    noLimit: raw.noLimit === true,
    notes: str(raw.notes),
    money: { challenge, saveFor: str(m.saveFor), amount: typeof m.amount === 'number' && m.amount > 0 ? m.amount : null },
    onboarding: {
      state: o.state === 'pulou' || o.state === 'feito' ? o.state : o.state === 'novo' ? 'novo' : existingUser ? 'pulou' : 'novo',
      step: typeof o.step === 'number' ? Math.max(0, Math.min(INTERVIEW_STEPS - 1, o.step)) : 0,
      askHiddenUntil: typeof o.askHiddenUntil === 'string' ? o.askHiddenUntil : null,
      askDismissals: typeof o.askDismissals === 'number' ? o.askDismissals : 0,
    },
    dismissed: strs(raw.dismissed),
    accepted: strs(raw.accepted),
    updatedAt: str(raw.updatedAt),
    about: normalizeAbout(raw.about),
    practiceLikes: normalizeLikes(raw.practiceLikes),
    notSo: strs(raw.notSo),
    learn: normalizeLearn(raw.learn),
    suggest: normalizeSuggest(raw.suggest),
  };
}

const isDay = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
const count = (x: unknown) => (typeof x === 'number' && x > 0 ? Math.floor(x) : 0);
function normalizeSuggest(raw: unknown): SuggestPrefs {
  const r = isRec(raw) ? raw : {};
  const a = isRec(r.answered) ? r.answered : {};
  const no = Object.entries(isRec(r.no) ? r.no : {}).flatMap(([id, x]) => (isRec(x) && isDay(x.until) && count(x.n) ? [[id, { n: count(x.n), until: x.until }] as const] : []));
  return { off: SUGGEST_AREAS.map((x) => x.id).filter((id) => strs(r.off).includes(id)), no: Object.fromEntries(no), answered: { day: isDay(a.day) ? a.day : '', n: count(a.n), areas: strs(a.areas) } };
}

function normalizeLearn(raw: unknown): LearnPrefs {
  const r = isRec(raw) ? raw : {};
  return { off: LEARN_KINDS.map((k) => k.id).filter((id) => strs(r.off).includes(id)), since: /^\d{4}-\d{2}-\d{2}$/.test(str(r.since)) ? str(r.since) : '' };
}

function normalizeLikes(raw: unknown): PracticeLikes {
  const r = isRec(raw) ? raw : {};
  const entries = (x: unknown) => (isRec(x) ? Object.entries(x) : []);
  return {
    items: Object.fromEntries(
      entries(r.items).flatMap(([k, v]) => (isRec(v) && typeof v.like === 'boolean' ? [[k, { like: v.like, title: str(v.title) || k, date: str(v.date) }]] : [])),
    ),
    asked: Object.fromEntries(entries(r.asked).filter((e): e is [string, string] => typeof e[1] === 'string')),
    off: r.off === true,
  };
}

// ---------- M61: Conte sobre você ----------

/** "Como estou agora": chave, nome, pergunta e o que significam o 1 e o 5. */
export const ABOUT_SCORES: { key: AboutScore; label: string; question: string; low: string; high: string }[] = [
  { key: 'sono', label: 'Sono', question: 'Como está o seu sono?', low: 'Muito ruim', high: 'Ótimo' },
  { key: 'estresse', label: 'Estresse', question: 'Quanto estresse você anda sentindo?', low: 'Quase nada', high: 'Muito' },
  { key: 'saude', label: 'Saúde', question: 'Como está a sua saúde?', low: 'Muito ruim', high: 'Ótima' },
  { key: 'energia', label: 'Energia', question: 'Como está a sua energia no dia a dia?', low: 'Sem energia', high: 'Cheio(a) de energia' },
  { key: 'financas', label: 'Finanças', question: 'Como estão as suas finanças?', low: 'Muito apertadas', high: 'Tranquilas' },
];
export const ENJOYS: Opt[] = [['caminhar', 'Caminhar'], ['cozinhar', 'Cozinhar'], ['musica', 'Música'], ['ler', 'Ler'], ['natureza', 'Natureza'], ['esportes', 'Esportes'], ['filmes', 'Filmes e séries'], ['jogos', 'Jogos'], ['arte', 'Arte e desenho'], ['amigos', 'Estar com amigos'], ['cafe', 'Café']];
export const WORKS: Opt[] = [['pequenas', 'Metas pequenas'], ['noite', 'Lembrete à noite'], ['manha', 'Lembrete de manhã'], ['desafios', 'Desafios'], ['progresso', 'Ver o progresso'], ['junto', 'Fazer junto com alguém']];
export const WISH_EX = ['Aprender violão', 'Viajar mais', 'Ler mais livros', 'Aprender inglês', 'Cozinhar melhor'];
/** M53.0, Meu ritmo e Corpo e descanso. */
export const BEST: [BestTime, string][] = [['manha', 'De manhã'], ['tarde', 'À tarde'], ['noite', 'À noite'], ['varia', 'Varia']];
export const FITNESS: [Fitness, string][] = [['parado', 'Parado há um tempo'], ['asvezes', 'Me mexo às vezes'], ['sempre', 'Treino sempre']];
/** O que descansa e não é um gosto (os gostos vêm de `ENJOYS`, sem perguntar de novo). */
export const RESTS: Opt[] = [['banho', 'Banho demorado'], ['silencio', 'Silêncio'], ['cochilo', 'Cochilo'], ['celular', 'Celular']];
const RESTFUL = ['musica', 'caminhar', 'filmes', 'ler'];
/** Opções de "o que te descansa?": primeiro o que já foi marcado em Do que eu gosto, depois o resto. */
export function restOptions(a: Pick<AboutMe, 'enjoys' | 'rest'>): Opt[] {
  const keys = [...new Set([...a.enjoys, ...RESTFUL, ...RESTS.map((x) => x[0]), ...a.rest])];
  return keys.map((k) => [k, restLabel(k)]);
}
export const restLabel = (k: string) => labelOf(RESTS, labelOf(ENJOYS, k));

/** As partes do "Conte sobre você" (uma pergunta por tela): as 5 notas e depois o resto. */
export const ABOUT_STEPS = ['sono', 'estresse', 'saude', 'energia', 'financas', 'rotina', 'ritmo', 'gostos', 'corpo', 'desejos', 'funciona', 'historia'] as const;
export type AboutStep = (typeof ABOUT_STEPS)[number];

export function emptyAbout(): AboutMe {
  return { checks: [], notes: {}, routine: { manha: '', tarde: '', noite: '' }, rhythm: { best: '', busy: [], home: '' }, rest: [], fitness: '', enjoys: [], wishes: [], works: [], story: '', updatedAt: '' };
}

const score = (x: unknown) => (typeof x === 'number' && x >= 1 && x <= 5 ? Math.round(x) : null);
const SCORE_KEYS = ABOUT_SCORES.map((x) => x.key);

export function normalizeAbout(raw: unknown): AboutMe {
  const base = emptyAbout();
  if (!isRec(raw)) return base;
  const r = isRec(raw.routine) ? raw.routine : {};
  const n = isRec(raw.notes) ? raw.notes : {};
  const rh = isRec(raw.rhythm) ? raw.rhythm : {};
  const checks: AboutCheck[] = Array.isArray(raw.checks)
    ? raw.checks
        .filter((c): c is Rec => isRec(c) && typeof c.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.date))
        .map((c) => {
          const sc = isRec(c.scores) ? c.scores : {};
          return { date: c.date as string, scores: Object.fromEntries(SCORE_KEYS.map((k) => [k, score(sc[k])])) as AboutCheck['scores'] };
        })
        .sort((a, b) => a.date.localeCompare(b.date))
    : [];
  return {
    checks: checks.slice(-36),
    notes: Object.fromEntries(SCORE_KEYS.filter((k) => typeof n[k] === 'string' && (n[k] as string).trim()).map((k) => [k, (n[k] as string).slice(0, 200)])),
    routine: { manha: str(r.manha), tarde: str(r.tarde), noite: str(r.noite) },
    rhythm: {
      best: BEST.find((x) => x[0] === rh.best)?.[0] ?? '',
      busy: Array.isArray(rh.busy) ? [...new Set(rh.busy.filter((x): x is number => Number.isInteger(x) && x >= 0 && x <= 6))].sort((a, b) => a - b) : [],
      home: hhmm(rh.home, ''),
    },
    rest: strs(raw.rest),
    fitness: FITNESS.find((x) => x[0] === raw.fitness)?.[0] ?? '',
    enjoys: strs(raw.enjoys),
    wishes: strs(raw.wishes),
    works: strs(raw.works),
    story: str(raw.story),
    updatedAt: str(raw.updatedAt),
  };
}

/** As notas mais recentes (cada item vem da última vez em que foi respondido). */
export function currentScores(a: Pick<AboutMe, 'checks'>): Record<AboutScore, number | null> {
  const out = Object.fromEntries(SCORE_KEYS.map((k) => [k, null])) as Record<AboutScore, number | null>;
  for (const c of a.checks) for (const k of SCORE_KEYS) if (c.scores[k] !== null) out[k] = c.scores[k];
  return out;
}

/** Nota que pede atenção (laranja no termômetro): estresse 4 ou 5; nos outros, 1 ou 2. */
export const needsCare = (k: AboutScore, v: number | null) => v !== null && (k === 'estresse' ? v >= 4 : v <= 2);

/** Grava uma nota no "Como estou" de hoje (refazer no mesmo dia substitui; outro dia começa uma nova linha no histórico). */
export function setAboutScore(k: AboutScore, v: number | null, today: string = todayISO()) {
  return setProfile((p) => {
    const checks = [...p.about.checks];
    const last = checks[checks.length - 1];
    const row: AboutCheck = last?.date === today ? { ...last, scores: { ...last.scores } } : { date: today, scores: Object.fromEntries(SCORE_KEYS.map((x) => [x, null])) as AboutCheck['scores'] };
    row.scores[k] = v === null ? null : score(v);
    if (last?.date === today) checks[checks.length - 1] = row;
    else checks.push(row);
    return { ...p, about: { ...p.about, checks: checks.slice(-36), updatedAt: new Date().toISOString() } };
  });
}

/** Altera o "Conte sobre você". */
export function setAbout(fn: (a: AboutMe) => AboutMe) {
  return setProfile((p) => ({ ...p, about: { ...fn(p.about), updatedAt: new Date().toISOString() } }));
}

export const hasRhythm = (a: Pick<AboutMe, 'rhythm'>) => !!(a.rhythm.best || a.rhythm.busy.length || a.rhythm.home);
export const hasBody = (a: Pick<AboutMe, 'rest' | 'fitness'>) => !!(a.rest.length || a.fitness);

/** Quantas das 8 partes já têm resposta: como estou, rotina, ritmo, gostos, corpo e descanso, desejos, o que funciona e história. */
export function aboutParts(a: AboutMe): { done: number; total: number } {
  const sc = currentScores(a);
  const parts = [
    SCORE_KEYS.some((k) => sc[k] !== null),
    !!(a.routine.manha.trim() || a.routine.tarde.trim() || a.routine.noite.trim()),
    hasRhythm(a), a.enjoys.length > 0, hasBody(a), a.wishes.length > 0, a.works.length > 0, !!a.story.trim(),
  ];
  return { done: parts.filter(Boolean).length, total: parts.length };
}

/** Sono médio da Saúde (minutos por noite) virando nota de 1 a 5: 7h30 ou mais = 5 · 7h = 4 · 6h = 3 · 5h = 2 · menos = 1. */
export function sleepScore(minutes: number | null): number | null {
  if (minutes === null || !(minutes > 0)) return null;
  return minutes >= 450 ? 5 : minutes >= 420 ? 4 : minutes >= 360 ? 3 : minutes >= 300 ? 2 : 1;
}

/** E5: metas do Você (moram em Objetivos, área Você). */
export const voceGoals = (d: Pick<AppData, 'career'>) => d.career.goals.filter((g) => g.area === 'voce');

/**
 * E5: as metas curtas e longas do Você passam a morar em Objetivos (área Você), uma vez só e sem perder nada.
 * O id continua o mesmo (o que já foi movido não entra de novo). O prazo em texto ("até março") vai para a anotação.
 */
export function moveProfileGoals(d: AppData): AppData {
  const p = d.profile;
  if (!p.shortGoals.length && !p.longGoals.length) return d;
  const have = new Set(d.career.goals.map((g) => g.id));
  const moved = ([[p.shortGoals, 'Curto prazo'], [p.longGoals, 'Longo prazo']] as const).flatMap(([list, label]) =>
    list
      .filter((g) => g.text.trim() && !have.has(g.id) && !d.deleted[g.id])
      .map((g) => ({
        id: g.id, area: 'voce' as const, title: g.text.trim(), note: g.when.trim() ? `${label} · ${g.when.trim()}` : label,
        deadline: null, steps: [], doneAt: g.doneAt ? g.doneAt.slice(0, 10) : null, createdAt: '',
      })),
  );
  return { ...d, profile: { ...p, shortGoals: [], longGoals: [] }, career: { ...d.career, goals: [...d.career.goals, ...moved] } };
}

/** Quanto do perfil está preenchido (0–100). Nada é obrigatório. `goals` = quantas metas há na área Você de Objetivos. */
export function completeness(p: Profile, goals = 0): number {
  const parts = [
    p.name.trim(), p.day.length, p.areas.length, goals > 0, goals > 1,
    p.money.challenge || p.money.saveFor, p.quits.length || p.noQuit, p.limits.length || p.noLimit, p.likes.length,
  ];
  return Math.round((parts.filter(Boolean).length / parts.length) * 100);
}

/** O cartão "Complete seu perfil" aparece no Início? */
export function showAsk(p: Profile, today: string = todayISO(), goals = 0): boolean {
  const o = p.onboarding;
  if (o.state === 'feito' || o.state === 'novo') return false;
  if (completeness(p, goals) >= 60) return false;
  if (o.askDismissals >= 2) return false;
  return !o.askHiddenUntil || o.askHiddenUntil <= today;
}

/** "R$ 3.000" → 3000 · "Juntar R$ 10 mil" → 10000 · "2,5 mil" → 2500 · sem número → 0. */
export function parseMoneyText(t: string): number {
  const m = String(t).match(/(\d[\d.]*(?:,\d+)?)\s*(mil)?/i);
  if (!m) return 0;
  const n = parseFloat(m[1].replace(/\./g, '').replace(',', '.')) || 0;
  return m[2] ? n * 1000 : n;
}

// ---------- Sugestões ----------

export type SuggestionKind = 'Hábito' | 'Prática' | 'Ritual' | 'Troca' | 'Abandonar' | 'Agenda' | 'Caixinha' | 'Meta' | 'Dica';

export interface HabitSpec {
  name: string;
  kind: 'ritual' | 'construir';
  days: number[];
  period: DayPeriod;
  time: string;
  link: string;
  goal?: { amount: number; unit: string; step: number };
}

export interface Suggestion {
  id: string;
  kind: SuggestionKind;
  area: string;
  icon: string;
  title: string;
  /** Texto com **destaques** (o que a pessoa contou). */
  why: string;
  /** M61: a parte do "Conte sobre você" que gerou (ou mudou) esta sugestão, para mostrar o efeito na pergunta. */
  from?: AboutStep | AboutStep[];
  act:
    | { type: 'habit'; habit: HabitSpec }
    | { type: 'events'; events: { title: string; date: string; time: string }[] }
    | { type: 'box'; box: { name: string; target: number | null; planAmount: number } }
    | { type: 'goal'; goal: { title: string } }
    | { type: 'none' };
}

/** A sugestão veio (ou mudou) por causa desta parte do "Conte sobre você"? */
export const cameFrom = (s: Suggestion, step: AboutStep) => (Array.isArray(s.from) ? s.from.includes(step) : s.from === step);

const ALL = [0, 1, 2, 3, 4, 5, 6];
const WEEKDAYS_ONLY = [1, 2, 3, 4, 5];
const MWF = [1, 3, 5];

/** "23:00" menos 30 min → "22:30". */
export function shiftTime(t: string, minutes: number): string {
  const [h, m] = t.split(':').map(Number);
  const x = (((h * 60 + m + minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
}

const periodOf = (t: string): DayPeriod => {
  const h = Number(t.slice(0, 2));
  return h < 12 ? 'manha' : h < 18 ? 'tarde' : 'noite';
};

const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const DAY_NAMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const mondayFirst = (days: number[]) => [...days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
/** "a, b e c" */
export const listText = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} e ${xs[xs.length - 1]}` : (xs[0] ?? ''));
/** [2, 4, 6] → "terça, quinta e sábado"; de segunda a sexta e a semana toda têm nome próprio. */
export function daysText(days: number[]): string {
  if (days.length === 7) return 'todos os dias';
  const list = mondayFirst(days);
  return list.join() === '1,2,3,4,5' ? 'segunda a sexta' : listText(list.map((x) => DAY_NAMES[x]));
}

/** M53.0: `n` dias da semana (2 ou 3), desviando dos mais cheios. Sem dia cheio no caminho, segunda, quarta e sexta. */
export function trainDays(n: 2 | 3, busy: number[]): number[] {
  const bases = n === 3 ? [MWF, [2, 4, 6]] : [[2, 4], [1, 3], [3, 5], [2, 6]];
  const clean = bases.find((b) => !b.some((x) => busy.includes(x)));
  if (clean) return clean;
  const free = mondayFirst(ALL.filter((x) => !busy.includes(x)));
  if (free.length < n) return bases[0];
  const step = (free.length - 1) / (n - 1);
  return Array.from({ length: n }, (_, i) => free[Math.round(i * step)]).sort((a, b) => a - b);
}

/** Próximas datas (a partir de amanhã) que caem nestes dias da semana. */
function nextDates(today: string, weekdays: number[], n: number): string[] {
  const out: string[] = [];
  for (let d = addDays(today, 1); out.length < n; d = addDays(d, 1)) if (weekdays.includes(fromISO(d).getDay())) out.push(d);
  return out;
}

function nextFirstOfMonth(today: string): string {
  const d = fromISO(today);
  return d.getDate() === 1 ? today : `${d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear()}-${String(((d.getMonth() + 1) % 12) + 1).padStart(2, '0')}-01`;
}

/**
 * Lê o perfil (e o que já existe no app) e devolve as sugestões, da área mais importante para a menos.
 * Some o que foi dispensado ou aceito, e o que já existe com o mesmo nome ou a mesma prática ligada.
 */
export function suggestions(d: Pick<AppData, 'profile' | 'habits' | 'boxes' | 'career'>, today: string = todayISO()): Suggestion[] {
  const p = d.profile;
  const out: Suggestion[] = [];
  const add = (s: Suggestion) => out.push(s);
  const has = (list: 'day' | 'limits' | 'quits' | 'likes', k: string) => p[list].includes(k);
  const area = (a: string) => p.areas.includes(a);
  // M61: o "Conte sobre você" entra nas regras.
  const ab = p.about;
  const sc = currentScores(ab);
  const enjoys = (k: string) => ab.enjoys.includes(k);
  const works = (k: string) => ab.works.includes(k);
  const nightText = plain(ab.routine.noite);
  const screensAtNight = /celular|serie|tv|tela|insta|rede/.test(nightText);
  const small = works('pequenas');
  const short = p.free <= 10 || has('limits', 'tempo') || small;
  // M53.0: Meu ritmo e Corpo e descanso mudam o dia, a hora e o tamanho do treino sugerido.
  const { best, busy, home } = ab.rhythm;
  const still = ab.fitness === 'parado';
  const times = still ? 2 : 3;
  const days = trainDays(times, busy);
  const trainAt = best === 'manha' ? shiftTime(p.wake, 30) : home ? shiftTime(home, 30) : best === 'noite' ? '19:00' : best === 'tarde' ? '15:00' : '';
  const moved = busy.length > 0 && daysText(days) !== daysText(trainDays(times, []));
  const trainWhen = trainAt || moved ? `${trainAt ? ` às ${trainAt}` : ''}, ${daysText(days)}` : ` ${times}× por semana`;
  const about = [home ? `chega em casa às **${home}**` : '', best === 'manha' ? 'rende melhor **de manhã**' : best === 'tarde' ? 'rende melhor **à tarde**' : best === 'noite' ? 'rende melhor **à noite**' : ''].filter(Boolean);
  const trainWhy = [
    still ? 'Você contou que está **parado(a) há um tempo**: começar leve ajuda a não largar.' : '',
    trainAt ? `Você ${listText(about)}.` : '',
    moved ? (busy.length === 1 ? `Seu dia mais cheio é **${daysText(busy)}**.` : `Seus dias mais cheios são **${daysText(busy)}**.`) : '',
  ].filter(Boolean).map((t) => ` ${t}`).join('');
  const trainFrom = ([['ritmo', !!trainAt || moved], ['corpo', !!ab.fitness]] as [AboutStep, boolean][]).filter((x) => x[1]).map((x) => x[0]);
  const habit = (name: string, days: number[], time: string, extra: Partial<HabitSpec> = {}): Suggestion['act'] => ({
    type: 'habit',
    habit: { name, kind: 'construir', days, time, period: time ? periodOf(time) : 'livre', link: '', ...extra },
  });
  const myGoals = voceGoals(d).filter((g) => !g.doneAt).map((g) => ({ id: g.id, text: g.title }));
  const goalsText = plain(myGoals.map((g) => g.text).join(' | '));

  // Corpo e cuidados
  if (has('day', 'sentado')) add({ id: 's-ombros', kind: 'Prática', area: 'corpo', icon: 'dumbbell', title: 'Alongar pescoço e ombros às 15h', why: 'Você contou que **trabalha sentado(a)**. 5 minutos à tarde aliviam o pescoço e as costas.', act: habit('Alongar pescoço e ombros', WEEKDAYS_ONLY, '15:00', { link: 'alongamento:ombros' }) });
  if (has('limits', 'costas')) add({ id: 's-lombar', kind: 'Prática', area: 'corpo', icon: 'dumbbell', title: 'Alongamento da lombar 3× por semana', why: 'Você marcou **dor nas costas**. A sequência "Lombar" tem 6 minutos e é leve.', act: habit('Alongamento da lombar', MWF, '', { link: 'alongamento:lombar' }) });
  if (has('limits', 'ansiedade')) add({ id: 's-478', kind: 'Prática', area: 'bemestar', icon: 'heart', title: `Respiração 4-7-8 às ${shiftTime(p.sleep, -20)}`, why: `Você marcou **ansiedade** e dorme por volta das ${p.sleep}. Dois minutos de respiração antes de deitar ajudam a desacelerar.`, act: habit('Respiração 4-7-8', ALL, shiftTime(p.sleep, -20), { link: 'respiracao:478' }) });
  const badSleep = sc.sono !== null && sc.sono <= 2;
  if (has('limits', 'sono') || badSleep)
    add({
      id: 's-telas', kind: 'Ritual', area: 'bemestar', icon: 'phone', title: `Desligar as telas às ${shiftTime(p.sleep, -30)}`, from: badSleep ? 'sono' : undefined,
      why: `${badSleep ? `Você deu **${sc.sono} para o sono**` : 'Você marcou **sono ruim**'}${screensAtNight ? ' e contou que fica **nas telas à noite**' : ''}. Meia hora sem tela antes de dormir é o ajuste mais simples.`,
      act: habit('Desligar as telas', ALL, shiftTime(p.sleep, -30), { kind: 'ritual' }),
    });
  if (sc.estresse !== null && sc.estresse >= 4)
    add({
      id: 's-calma-almoco', kind: 'Prática', area: 'bemestar', icon: 'heart', title: enjoys('caminhar') ? 'Respirar 2 min e caminhar um pouco no almoço' : 'Respiração de 2 min no almoço', from: 'estresse',
      why: `Estresse **${sc.estresse} de 5**. Uma pausa curta no meio do dia baixa a tensão.${enjoys('caminhar') ? ' Você gosta de **caminhar**: dá para juntar.' : ''}`,
      act: habit('Respirar 2 min no almoço', WEEKDAYS_ONLY, '12:30', { link: 'respiracao' }),
    });
  if (sc.energia !== null && sc.energia <= 2)
    add({
      id: 's-energia', kind: 'Hábito', area: 'corpo', icon: 'sun', title: `Caminhar ${small ? 5 : 10} min de manhã`, from: 'energia',
      why: `Você deu **${sc.energia} para a energia**. Luz do dia e um pouco de movimento cedo ajudam o corpo a acordar.${enjoys('natureza') || enjoys('caminhar') ? ` E você gosta de **${enjoys('caminhar') ? 'caminhar' : 'natureza'}**.` : ''}`,
      act: habit(`Caminhar ${small ? 5 : 10} min de manhã`, ALL, shiftTime(p.wake, 30), { link: 'caminhada' }),
    });
  if (sc.saude !== null && sc.saude <= 2)
    add({ id: 's-saude-consulta', kind: 'Dica', area: 'corpo', icon: 'stethoscope', title: 'Marcar uma consulta de rotina', from: 'saude', why: `Você deu **${sc.saude} para a saúde**. Um check-up tira dúvidas; em Saúde › Consultas dá para guardar a consulta e os exames.`, act: { type: 'none' } });
  if (area('corpo')) {
    if (has('limits', 'joelho')) add({ id: 's-bike', kind: 'Hábito', area: 'corpo', icon: 'dumbbell', title: `Bike ou natação${trainWhen}`, from: trainFrom, why: `Você quer cuidar do **corpo** e tem **dor no joelho**. Bike e natação poupam a articulação.${trainWhy}`, act: habit('Bike ou natação', days, trainAt, { link: 'caminhada' }) });
    else if (has('limits', 'semacademia') || has('likes', 'casa')) add({ id: 's-casa', kind: 'Hábito', area: 'corpo', icon: 'dumbbell', title: `Treino em casa${trainWhen} (${short || still ? 10 : ab.fitness === 'sempre' ? 30 : 20} min)`, from: trainFrom, why: `Você quer cuidar do **corpo** e ${has('limits', 'semacademia') ? 'não tem **academia perto**' : 'prefere **ficar em casa**'}. Não precisa de equipamento.${trainWhy}`, act: habit('Treino em casa', days, trainAt, { link: 'treino:casa' }) });
    else add({ id: 's-academia', kind: 'Hábito', area: 'corpo', icon: 'dumbbell', title: `Academia${trainWhen} (treinos ${still ? 'A e B' : 'A, B e C'})`, from: trainFrom, why: `Você quer cuidar do **corpo**. As fichas A, B e C já estão em Corpo e mente, na aba Corpo.${trainWhy}`, act: habit('Academia', days, trainAt, { link: 'treino' }) });
    if (/corr|5 ?km/.test(goalsText)) {
      const walk = has('limits', 'joelho');
      add({ id: 's-corrida', kind: 'Agenda', area: 'corpo', icon: 'calendar', title: walk ? 'Agendar 3 caminhadas rápidas' : 'Agendar 3 corridas leves', why: walk ? 'Sua meta é **correr**. Com o joelho, comece caminhando rápido e aumente aos poucos.' : 'Sua meta é **correr**. Alternar 2 min correndo e 1 min andando é um bom começo.', act: { type: 'events', events: nextDates(today, trainDays(3, busy), 3).map((date) => ({ title: walk ? 'Caminhada rápida (30 min)' : 'Corrida leve: 2 min correndo, 1 min andando', date, time: shiftTime(p.wake, 30) })) } });
    }
  }
  // Mente e bem-estar
  const hasMeditation = d.habits.some((h) => h.link.startsWith('meditacao') || plain(h.name).includes('medit'));
  if (area('bemestar') && !hasMeditation) add({ id: 's-meditar', kind: 'Prática', area: 'bemestar', icon: 'heart', title: `Meditar ${short ? 3 : 5} min ao acordar`, why: 'Você quer mais **calma**. Poucos minutos todo dia valem mais do que muito de vez em quando.', act: habit(`Meditar ${short ? 3 : 5} min`, ALL, p.wake, { kind: 'construir', link: 'meditacao' }) });
  if (area('bemestar')) add({ id: 's-gratidao', kind: 'Prática', area: 'bemestar', icon: 'journal', title: 'Três coisas boas do dia, à noite', why: 'Você quer mais **bem-estar**. Escrever 3 coisas boas leva 2 minutos e vai direto para o Diário.', act: habit('Três coisas boas', ALL, shiftTime(p.sleep, -60), { link: 'gratidao' }) });
  if (area('mente')) add({ id: 's-ler', kind: 'Hábito', area: 'mente', icon: 'book', title: 'Ler 10 min antes de dormir', why: 'Você quer cuidar da **mente**. Dez páginas por noite dão uns 12 livros por ano.', act: habit('Ler 10 min', ALL, shiftTime(p.sleep, -40)) });
  if (area('rotina')) {
    const night = works('noite') && !works('manha');
    const at = night ? shiftTime(p.sleep, -90) : shiftTime(p.wake, 15);
    add(night
      ? { id: 's-planejar', kind: 'Ritual', area: 'rotina', icon: 'tasks', title: `Planejar o amanhã em 5 min às ${at}`, from: 'funciona', why: 'Você quer mais **organização** e contou que **lembrete à noite** funciona com você. Deixar as 3 tarefas de amanhã escolhidas tira o peso da manhã.', act: habit('Planejar o dia', [0, 1, 2, 3, 4], at) }
      : { id: 's-planejar', kind: 'Ritual', area: 'rotina', icon: 'tasks', title: `Planejar o dia em 5 min às ${at}`, why: 'Você quer mais **organização**. Escolher as 3 tarefas do dia logo cedo evita o "não sei por onde começar".', act: habit('Planejar o dia', WEEKDAYS_ONLY, at) });
  }
  // Dinheiro
  const tight = area('dinheiro') && has('limits', 'orcamento');
  const lowMoney = sc.financas !== null && sc.financas <= 2;
  if (tight || p.money.challenge === 'gasto' || lowMoney)
    add({
      id: 's-domingo', kind: 'Ritual', area: 'dinheiro', icon: 'wallet', title: 'Revisar os gastos todo domingo (10 min)', from: lowMoney ? 'financas' : undefined,
      why: p.money.challenge === 'gasto' ? 'Você contou que **gasta mais do que devia**. Olhar os gastos uma vez por semana ajuda a frear antes do fim do mês.' : tight ? 'Você marcou **orçamento apertado**. Olhar os gastos uma vez por semana evita surpresas no fim do mês.' : `Você deu **${sc.financas} para as finanças**. Olhar os gastos uma vez por semana é o primeiro passo para respirar no fim do mês.`,
      act: habit('Revisar os gastos da semana', [0], '18:00'),
    });
  if (p.money.challenge === 'atraso') add({ id: 's-contas', kind: 'Agenda', area: 'dinheiro', icon: 'calendar', title: 'Conferir as contas do mês no dia 1º', why: 'Você contou que **contas atrasam**. Ver de uma vez o que vence no mês evita juros e multa. Cadastre as contas fixas em Finanças para o app avisar antes.', act: { type: 'events', events: [{ title: 'Conferir as contas que vencem no mês', date: nextFirstOfMonth(today), time: '09:00' }] } });
  if (p.money.challenge === 'naosei') add({ id: 's-anotar', kind: 'Hábito', area: 'dinheiro', icon: 'coins', title: 'Anotar os gastos do dia, por 2 semanas', why: 'Você contou que **não sabe quanto entra e sai**. Duas semanas anotando em Finanças já mostram para onde o dinheiro vai.', act: habit('Anotar os gastos do dia', ALL, shiftTime(p.sleep, -90)) });
  // Caixinhas: metas de dinheiro e "quero juntar para…"
  const boxNames = new Set(d.boxes.map((b) => plain(b.name)));
  const moneyGoal = area('dinheiro') ? myGoals.find((g) => /r\$|juntar|guardar|poupar|viag/i.test(g.text)) : undefined;
  if (moneyGoal && !boxNames.has(plain(moneyGoal.text))) {
    const target = parseMoneyText(moneyGoal.text) || null;
    add({ id: `s-caixa-${moneyGoal.id}`, kind: 'Caixinha', area: 'dinheiro', icon: 'coins', title: `Criar a caixinha "${moneyGoal.text}"`, why: `É uma das suas **metas**. Com uma caixinha e um plano de R$ 100 por semana, dá para ver quanto falta${target ? ` (uns ${Math.max(1, Math.round(target / 100 / 4.33))} meses)` : ''}.`, act: { type: 'box', box: { name: moneyGoal.text, target, planAmount: 100 } } });
  }
  const save = p.money.saveFor;
  if (save && save !== 'nada') {
    const name = labelOf(SAVE, save);
    const target = p.money.amount;
    if (!boxNames.has(plain(name))) add({ id: 's-caixa-juntar', kind: 'Caixinha', area: 'dinheiro', icon: 'coins', title: `Criar a caixinha "${name}"`, why: `Você quer juntar dinheiro para **${name.toLowerCase()}**. ${target ? `Guardando R$ 100 por semana, você chega a R$ ${target.toLocaleString('pt-BR')} em uns ${Math.max(1, Math.ceil(target / 100 / 4.33))} meses.` : 'Com um plano semanal, dá para ver quanto falta. A meta você define quando quiser.'}`, act: { type: 'box', box: { name, target, planAmount: 100 } } });
  }
  // Largar hábitos: trocas
  const QUIT: Record<string, Suggestion[]> = {
    redes: [
      { id: 's-redes1', kind: 'Abandonar', area: 'largar', icon: 'phone', title: `Celular fora do quarto às ${shiftTime(p.sleep, -30)}`, why: 'Você quer largar **redes sociais à noite**. Se o celular não está perto, a vontade passa mais fácil.', act: habit('Celular fora do quarto', ALL, shiftTime(p.sleep, -30)) },
      { id: 's-redes2', kind: 'Troca', area: 'largar', icon: 'book', title: 'Trocar o scroll da noite por 10 min de leitura', why: 'Largar fica mais fácil quando algo **ocupa o lugar** do hábito antigo.', act: habit('Ler 10 min', ALL, shiftTime(p.sleep, -40)) },
    ],
    doce: [{ id: 's-doce', kind: 'Troca', area: 'largar', icon: 'utensils', title: 'Fruta depois do almoço, no lugar do doce', why: 'Você quer largar o **doce**. A vontade costuma vir depois das refeições.', act: habit('Fruta depois do almoço', ALL, '13:00') }],
    cigarro: [{ id: 's-cigarro', kind: 'Prática', area: 'largar', icon: 'heart', title: 'Respirar 2 minutos quando der vontade', why: 'Você quer largar o **cigarro**. A vontade passa em poucos minutos, e a respiração ajuda a atravessar.', act: habit('Respirar quando der vontade', ALL, '', { link: 'respiracao' }) }],
    refri: [{ id: 's-refri', kind: 'Troca', area: 'largar', icon: 'heart', title: 'Garrafa de água sempre por perto', why: 'Você quer largar o **refrigerante**. Com água à mão, a troca fica automática.', act: habit('Beber água', ALL, '', { goal: { amount: 2000, unit: 'ml', step: 250 } }) }],
    procrastinar: [{ id: 's-procrastinar', kind: 'Ritual', area: 'largar', icon: 'tasks', title: 'Primeira tarefa do dia antes de abrir o celular', why: 'Você quer largar a **procrastinação**. Começar pela tarefa mais curta destrava o resto.', act: habit('Primeira tarefa antes do celular', WEEKDAYS_ONLY, p.wake) }],
    unha: [{ id: 's-unha', kind: 'Troca', area: 'largar', icon: 'smile', title: 'Mãos ocupadas nas horas de tensão', why: 'Você quer parar de **roer unha**. Uma bolinha ou um elástico no pulso ajudam.', act: habit('Bolinha antiestresse por perto', ALL, '') }],
  };
  for (const q of p.quits) for (const s of QUIT[q] ?? []) add(s);
  if (short) add({ id: 's-tempo', kind: 'Dica', area: 'rotina', icon: 'info', title: 'Comece por um hábito só', why: 'Você tem **pouco tempo**. Um hábito firme vale mais do que cinco pela metade. As sugestões já estão mais curtas.', act: { type: 'none' } });
  // M61: desejos viram metas em Objetivos; o que funciona e os gostos ajustam as dicas.
  const goalTitles = new Set(d.career.goals.map((g) => plain(g.title)));
  ab.wishes.forEach((w) => {
    const t = w.trim();
    if (t && !goalTitles.has(plain(t))) add({ id: `s-desejo-${plain(t).replace(/[^a-z0-9]+/g, '-')}`, kind: 'Meta', area: 'desejos', icon: 'target', title: `Transformar "${t}" em meta`, from: 'desejos', why: `Você quer trazer **${t.toLowerCase()}** para a sua vida. Como meta em Objetivos, dá para dividir em passos pequenos.`, act: { type: 'goal', goal: { title: t } } });
  });
  if (works('desafios')) add({ id: 's-desafio', kind: 'Dica', area: 'rotina', icon: 'flame', title: 'Um desafio de 7 dias', from: 'funciona', why: 'Você contou que **desafios** funcionam com você. Escolha um hábito de Corpo e mente e tente 7 dias seguidos: a sequência aparece no próprio hábito.', act: { type: 'none' } });
  // M53.0: a tarefa difícil na melhor hora, e descanso de verdade nos dias cheios.
  if (best && best !== 'varia') {
    const when = best === 'manha' ? 'a manhã' : best === 'tarde' ? 'a tarde' : 'a noite';
    add({ id: 's-melhor-hora', kind: 'Dica', area: 'rotina', icon: 'clock', title: `Deixar a tarefa mais difícil para ${when}`, from: 'ritmo', why: `Você contou que rende melhor **${best === 'manha' ? 'de manhã' : best === 'tarde' ? 'à tarde' : 'à noite'}**. O que é rápido cabe nas outras horas.`, act: { type: 'none' } });
  }
  const calm = ab.rest.find((k) => k !== 'celular');
  if (calm && busy.length) {
    const what = restLabel(calm).toLowerCase();
    add({
      id: 's-descanso', kind: 'Hábito', area: 'bemestar', icon: 'moon', title: `20 min de descanso: ${daysText(busy)}`, from: ['ritmo', 'corpo'],
      why: `${busy.length === 1 ? 'É o seu dia **mais cheio**' : 'São os seus dias **mais cheios**'}, e você marcou **${what}** como descanso.`,
      act: habit(`Descanso: ${what}`, busy, home ? shiftTime(home, 30) : shiftTime(p.sleep, -90)),
    });
  }
  if (area('mente') && enjoys('musica') && !d.habits.some((h) => plain(h.name).includes('musica'))) add({ id: 's-musica', kind: 'Hábito', area: 'mente', icon: 'spark', title: '15 min de música sem fazer outra coisa', from: 'gostos', why: 'Você gosta de **música** e quer cuidar da **mente**. Ouvir com atenção, sem tela, descansa a cabeça.', act: habit('Ouvir música com atenção', [0, 6], '') });
  if (has('day', 'cuido')) add({ id: 's-cuido', kind: 'Hábito', area: 'bemestar', icon: 'heart', title: 'Guardar 15 min só seus por dia', why: 'Você **cuida de alguém**. Quem cuida também precisa de um tempo que seja só seu.', act: habit('15 min só para mim', ALL, '') });

  const order = [...p.areas, 'corpo', 'bemestar', 'mente', 'rotina', 'dinheiro', 'largar', 'desejos'];
  const names = new Set(d.habits.map((h) => plain(h.name)));
  const links = new Set(d.habits.map((h) => h.link).filter(Boolean));
  const seen = new Set<string>();
  return out
    .filter((s) => {
      if (p.dismissed.includes(s.id) || p.accepted.includes(s.id)) return false;
      if (s.act.type === 'habit') {
        if (dislikes(p, s.act.habit.link)) return false; // M53.0: "Não é para mim"
        const key = plain(s.act.habit.name);
        if (names.has(key) || seen.has(key) || (s.act.habit.link && links.has(s.act.habit.link))) return false;
        seen.add(key);
      }
      return true;
    })
    .sort((a, b) => order.indexOf(a.area) - order.indexOf(b.area));
}

/** Monta o hábito completo a partir da sugestão. */
export function habitFromSpec(s: HabitSpec, color: string, today: string = todayISO()): Habit {
  return {
    id: uid(), name: s.name, color, kind: s.kind, checks: [], days: s.days, period: s.period, time: s.time, cue: '', target: 66, slips: [],
    startDate: today, goal: s.goal?.amount ?? null, unit: s.goal?.unit ?? '', step: s.goal?.step ?? 1, amounts: {},
    attrs: suggestAttributes(s.name), link: s.link, createdAt: new Date().toISOString(), pauses: [], archivedAt: null, auto: [], autoChecks: [],
  };
}

const SUG_COLORS = ['#22c55e', '#3b82f6', '#8b5cf6', '#f97316', '#ec4899', '#06b6d4', '#eab308'];

/** Aceitar: cria o hábito ou os compromissos, e a sugestão não volta. */
export function acceptSuggestion(s: Suggestion, today: string = todayISO()) {
  return (d: AppData): AppData => {
    let next: AppData = { ...d, profile: { ...d.profile, accepted: [...d.profile.accepted, s.id] } };
    if (s.act.type === 'habit') next = { ...next, habits: [...next.habits, habitFromSpec(s.act.habit, SUG_COLORS[d.habits.length % SUG_COLORS.length], today)] };
    if (s.act.type === 'box') {
      const b = s.act.box;
      next = { ...next, boxes: [...next.boxes, newBox({ name: b.name, target: b.target, color: BOX_COLORS[d.boxes.length % BOX_COLORS.length], plan: { amount: b.planAmount, every: 'semana', startDate: today } })] };
    }
    if (s.act.type === 'goal') {
      const g = { id: uid(), area: 'voce' as const, title: s.act.goal.title, note: 'Veio do Conte sobre você', deadline: null, steps: [], doneAt: null, createdAt: new Date().toISOString() };
      next = { ...next, career: { ...next.career, goals: [...next.career.goals, g] } };
    }
    if (s.act.type === 'events') {
      const evs: CalendarEvent[] = s.act.events.map((e) => ({ id: uid(), title: e.title, date: e.date, time: e.time, location: '', description: 'Sugerido em Você.' }));
      next = { ...next, events: [...next.events, ...evs] };
    }
    return next;
  };
}

export function dismissSuggestion(id: string) {
  return (d: AppData): AppData => ({ ...d, profile: { ...d.profile, dismissed: [...d.profile.dismissed, id] } });
}

/** Altera o perfil (e guarda quando foi). */
export function setProfile(fn: (p: Profile) => Profile) {
  return (d: AppData): AppData => moveProfileGoals({ ...d, profile: { ...fn(d.profile), updatedAt: new Date().toISOString() } });
}

/** "Agora não" no cartão do Início. */
export function snoozeAsk(today: string = todayISO()) {
  return setProfile((p) => ({ ...p, onboarding: { ...p.onboarding, askHiddenUntil: addDays(today, ASK_SNOOZE_DAYS), askDismissals: p.onboarding.askDismissals + 1 } }));
}

// ---------- M53.0: "Gostou desta prática?" ----------

export const practiceKey = (type: string, sub: string) => `${type}:${sub}`;
/** A pessoa disse "Não é para mim" para esta prática? (`link` = "respiracao:478" ou só "meditacao") */
export const dislikes = (p: Pick<Profile, 'practiceLikes'>, link: string): boolean => !!link && p.practiceLikes.items[link.includes(':') ? link : `${link}:`]?.like === false;

/** Pergunta agora? Uma vez por prática, no máximo uma por dia, e nunca depois de "Não perguntar mais". */
export function askLike(p: Pick<Profile, 'practiceLikes'>, key: string, today: string = todayISO()): boolean {
  const l = p.practiceLikes;
  return !l.off && !(key in l.asked) && !(key in l.items) && !Object.values(l.asked).includes(today);
}

const setLikes = (fn: (l: PracticeLikes) => PracticeLikes) => (d: AppData): AppData => ({ ...d, profile: { ...d.profile, practiceLikes: fn(d.profile.practiceLikes) } });
export const markAsked = (key: string, today: string = todayISO()) => setLikes((l) => ({ ...l, asked: { ...l.asked, [key]: today } }));
export const setLikeOff = (off: boolean) => setLikes((l) => ({ ...l, off }));
/** Guarda a resposta (null = apagar). */
export const setLike = (key: string, like: boolean | null, title: string, today: string = todayISO()) =>
  setLikes((l) => {
    const items = { ...l.items };
    if (like === null) delete items[key];
    else items[key] = { like, title, date: today };
    return { ...l, items };
  });

// ---------- M53.1: o que o app pode observar ----------

/** Grupos de "O app percebeu", na ordem da tela, com o que cada chave de Configurações › Inteligência explica. */
export const LEARN_KINDS: { id: LearnKind; label: string; desc: string }[] = [
  { id: 'horarios', label: 'Horários', desc: 'A que horas você pratica, estuda e dorme' },
  { id: 'mais', label: 'O que você mais faz', desc: 'Hábitos e práticas com mais constância, e as suas conquistas' },
  { id: 'falta', label: 'O que fica para trás', desc: 'Blocos pulados e hábitos esquecidos' },
  { id: 'humor', label: 'Humor', desc: 'Como ficam os dias com cada atividade' },
  { id: 'sentiu', label: 'Depois das práticas', desc: 'Pela resposta de "Como você está agora?"' },
];
/** As contas olham as últimas 8 semanas. */
export const LEARN_DAYS = 56;
export const learnOn = (p: Pick<Profile, 'learn'>, kind: LearnKind): boolean => !p.learn.off.includes(kind);
/** Primeiro dia que conta: 8 semanas atrás, ou o dia de "Esquecer o que percebeu", o que for mais novo. */
export function learnFrom(p: Pick<Profile, 'learn'>, today: string = todayISO()): string {
  const start = addDays(today, 1 - LEARN_DAYS);
  return p.learn.since > start ? p.learn.since : start;
}
export const setLearn = (kind: LearnKind, on: boolean) =>
  setProfile((p) => ({ ...p, learn: { ...p.learn, off: on ? p.learn.off.filter((k) => k !== kind) : [...p.learn.off.filter((k) => k !== kind), kind] } }));
/** Volta a contar a partir de hoje. Os registros e o que a pessoa contou não mudam. */
export const forgetLearned = (today: string = todayISO()) => setProfile((p) => ({ ...p, learn: { ...p.learn, since: today } }));

// ---------- M53.2: sugestões tiradas do uso ----------

/** Assuntos das sugestões, com o que cada chave de Configurações › Inteligência explica. */
export const SUGGEST_AREAS: { id: SuggestArea; label: string; desc: string }[] = [
  { id: 'rotina', label: 'Sugestões da rotina', desc: 'Mudar horário, trocar o dia e pôr bloco novo' },
  { id: 'notas', label: 'Sugestões das notas', desc: 'Levar para a Agenda ou para Listas' },
  { id: 'financas', label: 'Sugestões das finanças', desc: 'Conta fixa e limite por categoria' },
  { id: 'habitos', label: 'Sugestões dos hábitos', desc: 'Tirar o dia que não dá certo e pausar' },
];
export const suggestOn = (p: Pick<Profile, 'suggest'>, area: SuggestArea): boolean => !p.suggest.off.includes(area);
const setSuggest = (fn: (s: SuggestPrefs) => SuggestPrefs) => (d: AppData): AppData => ({ ...d, profile: { ...d.profile, suggest: fn(d.profile.suggest) } });
export const setSuggestOn = (area: SuggestArea, on: boolean) => setSuggest((s) => ({ ...s, off: on ? s.off.filter((x) => x !== area) : [...s.off.filter((x) => x !== area), area] }));

/** "Agora não": na 1ª vez a sugestão pode voltar em 7 dias; da 2ª em diante, em 30. */
export const NO_DAYS = [7, 30] as const;
export const snoozed = (p: Pick<Profile, 'suggest'>, id: string, today: string): boolean => today < (p.suggest.no[id]?.until ?? '');
export const snoozeSug = (id: string, today: string = todayISO()) =>
  setSuggest((s) => {
    const n = (s.no[id]?.n ?? 0) + 1;
    return { ...s, no: { ...s.no, [id]: { n, until: addDays(today, n === 1 ? NO_DAYS[0] : NO_DAYS[1]) } } };
  });

/** Início: no máximo 2 sugestões por dia. Cada resposta (sim ou não) gasta uma, e o assunto dela vai para o fim da fila. */
export const HOME_SUGS = 2;
export const homeSugsLeft = (p: Pick<Profile, 'suggest'>, today: string = todayISO()): number => Math.max(0, HOME_SUGS - (p.suggest.answered.day === today ? p.suggest.answered.n : 0));
export const countHomeSug = (today: string = todayISO(), area = '') =>
  setSuggest((s) => {
    const now = s.answered.day === today ? s.answered : { n: 0, areas: [] as string[] };
    return { ...s, answered: { day: today, n: now.n + 1, areas: area && !now.areas.includes(area) ? [...now.areas, area] : now.areas } };
  });
