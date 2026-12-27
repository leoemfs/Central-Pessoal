/**
 * M62b e M62c: Seu retrato, parte 2. **Conquistas** (o que elas dizem da pessoa; a lista fica só em Sua história) e
 * **Desejado × vivido** (o que ela contou, comparado com o que registrou). Regra pura, sem interface; quem monta a tela é `retrato.ts`.
 * Só fala com registro suficiente. A frase de atenção diz o que aconteceu, sem cobrar, e só para quem já registrava aquilo aqui.
 */
import { boxDone, conquests, type Conquest } from './ficha.ts';
import { studyActs } from './estudosDia.ts';
import { isStudyFocus, localDay, MIN_STUDY } from './foco.ts';
import { cleanDays, diffDays, isArchived, isAuto, isPaused, suggestAttributes } from './habits.ts';
import { listText, suggestOn } from './profile.ts';
import type { RetratoFact } from './retrato.ts';
import { isHidden } from './setup.ts';
import type { AppData, CareerGoal, Habit } from './types.ts';
import { addDays } from './utils.ts';

const ID = 'retrato:';
const force = (x: number) => Math.min(3, x);
const bold = (s: string) => `**${s.replace(/\*/g, '').trim()}**`;
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const short = (day: string) => `${day.slice(8)}/${day.slice(5, 7)}`;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
/** Registro com hora vira o dia de quem usa; o que já é só o dia fica como está. */
const dayOf = (iso: string) => (iso.length > 10 ? localDay(iso) : iso);

// ---------- Conquistas ----------

/** Cada frase precisa de pelo menos 3. */
export const WINS_MIN = 3;
/** "Costuma": a maioria leva entre metade e o dobro do tempo do meio. */
const NEAR = 2;
const MOST = 0.6;

const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const goalMod = (g: Pick<CareerGoal, 'area'>) => (g.area === 'voce' ? 'objetivos' : 'carreira');
const seenGoals = (d: AppData) => d.career.goals.filter((g) => !isHidden(d, goalMod(g)));
const seenBoxes = (d: AppData) => (isHidden(d, 'financas') ? [] : d.boxes);

/** As conquistas que contam: módulo à vista, até hoje, e depois de "Esquecer o que percebeu". */
export const wins = (d: AppData, today: string): Conquest[] => conquests(d).filter((x) => !isHidden(d, x.mod) && x.date <= today && x.date >= d.profile.learn.since);

/** "9 dias", "5 semanas", "2 meses". */
function howLong(days: number): string {
  if (days < 14) return plural(days, 'dia', 'dias');
  if (days < 56) return `${Math.round(days / 7)} semanas`;
  return `${Math.round(days / 30.44)} meses`;
}

/** Quanto tempo uma meta leva, da criação até o fim. Anotada no dia em que ficou pronta não diz nada. */
function paceFact(d: AppData, today: string): RetratoFact[] {
  const took = seenGoals(d)
    .filter((g) => g.doneAt && g.createdAt && g.doneAt <= today && g.doneAt >= d.profile.learn.since)
    .map((g) => diffDays(dayOf(g.createdAt), g.doneAt!))
    .filter((n) => n >= 1)
    .sort((a, b) => a - b);
  if (took.length < WINS_MIN) return [];
  const mid = took[Math.floor((took.length - 1) / 2)];
  if (took.filter((n) => n >= mid / NEAR && n <= mid * NEAR).length / took.length < MOST) return [];
  return [{ id: `${ID}tempo`, block: 'conquistas', icon: 'clock', warn: false, text: `Você costuma alcançar uma meta em ${bold(`cerca de ${howLong(mid)}`)}`, from: `${took.length} metas alcançadas, da criação até o fim`, force: force(took.length / WINS_MIN) }];
}

/** Metas e caixinhas com prazo: a que passou da data sem ficar pronta também entra na conta. */
function deadlineFact(d: AppData, today: string): RetratoFact[] {
  const rows = [
    ...seenGoals(d).map((g) => ({ from: 'Objetivos', deadline: g.deadline, done: g.doneAt })),
    ...seenBoxes(d).map((b) => ({ from: 'Caixinhas', deadline: b.deadline, done: boxDone(b) })),
  ].flatMap((x) => {
    const done = x.done && x.done <= today ? x.done : null;
    if (!x.deadline || (!done && x.deadline >= today) || (done ?? x.deadline) < d.profile.learn.since) return [];
    return [{ from: x.from, ok: !!done && done <= x.deadline }];
  });
  const ok = rows.filter((x) => x.ok).length;
  if (rows.length < WINS_MIN || ok / rows.length < MOST) return [];
  const which = ok === rows.length ? `Todas as suas ${ok}` : `${ok} das suas ${rows.length}`;
  return [{ id: `${ID}prazo`, block: 'conquistas', icon: 'flag', warn: false, text: `${bold(which)} metas com prazo ficaram prontas a tempo`, from: listText([...new Set(rows.map((x) => x.from))]), force: force((rows.length / WINS_MIN) * (ok / rows.length)) }];
}

const KIND: [Conquest['kind'], string, string][] = [['meta', 'meta', 'metas'], ['caixinha', 'caixinha', 'caixinhas'], ['estudo', 'estudo', 'estudos']];

/** O mês com mais conquistas, sem empate. Tudo marcado num dia só é arrumação, e um mês só não tem com o que comparar. */
function bestMonthFact(list: Conquest[], today: string): RetratoFact[] {
  const by = new Map<string, Conquest[]>();
  for (const x of list) by.set(x.date.slice(0, 7), [...(by.get(x.date.slice(0, 7)) ?? []), x]);
  const [best, next] = [...by].sort((a, b) => b[1].length - a[1].length);
  if (!next || best[1].length < WINS_MIN || best[1].length === next[1].length || new Set(best[1].map((x) => x.date)).size < 2) return [];
  const [month, mine] = best;
  const name = `${MONTHS[Number(month.slice(5, 7)) - 1]}${month.slice(0, 4) === today.slice(0, 4) ? '' : ` de ${month.slice(0, 4)}`}`;
  const what = month === today.slice(0, 7) ? `é ${bold('este mês')}` : `foi ${bold(name)}`;
  const from = listText(KIND.flatMap(([k, one, many]) => {
    const n = mine.filter((x) => x.kind === k).length;
    return n ? [plural(n, one, many)] : [];
  }));
  return [{ id: `${ID}forte:${month}`, block: 'conquistas', icon: 'trophy', warn: false, text: `Seu período mais forte ${what}, com ${mine.length} conquistas`, from, force: force(mine.length / WINS_MIN) }];
}

export const conquestFacts = (d: AppData, today: string): RetratoFact[] => [...paceFact(d, today), ...deadlineFact(d, today), ...bestMonthFact(wins(d, today), today)];

// ---------- Desejado × vivido ----------

/** "Em N dos últimos 30 dias"; quem recomeçou há menos de 3 semanas ainda espera. */
const RECENT = 30;
const RECENT_MIN = 21;
/** Sem fazer: 3 semanas, de quem fez em 4 dias ou mais nos últimos 3 meses. */
const AWAY = 21;
const USED = 4;
/** Desejo escrito: dias de estudo nos últimos 3 meses. */
const WISH_DAYS = 3;
/** Sem recaída: 2 semanas. */
const CLEAN = 14;
/** Quantas frases, no máximo: das áreas, na ordem de prioridade da pessoa, e dos desejos escritos. */
const MAX_AREAS = 3;
const MAX_WISHES = 2;

/** O que já parou em Hábitos (id do hábito ou tipo da prática): a mesma história não se repete aqui. */
export type Told = Set<string>;

interface Source {
  days: string[];
  /** Módulo guardado ou trancado: não dá para dizer que a pessoa não fez. */
  hidden: boolean;
  from: string;
}
interface Area {
  want: string;
  icon: RetratoFact['icon'];
  sources: Source[];
  /** "e anotou gastos" em 22 dos últimos 30 dias. */
  did: string;
  /** "sem anotar gastos". */
  without: string;
  /** Dias, dos últimos 30, para valer a frase. */
  min: number;
  /** Parou de propósito (pausado ou no automático), ou já dito em Hábitos. */
  quiet: boolean;
}

/** Hábitos de uma área: pela prática ligada, ou pelo atributo que treinam. */
function areaHabits(d: AppData, links: string[], attrs: string[]): Habit[] {
  return d.habits.filter((h) => h.kind !== 'abandonar' && (links.includes(h.link.split(':')[0]) || (h.attrs.length ? h.attrs : suggestAttributes(h.name)).some((a) => attrs.includes(a))));
}

function areaOf(d: AppData, id: string, today: string, told: Told): Area | null {
  const nucleo = isHidden(d, 'nucleo');
  const practices = (types: string[], attrs: string[]) => {
    const habits = areaHabits(d, types, attrs);
    return {
      days: [...d.sessions.filter((s) => types.includes(s.type)).map((s) => s.date), ...habits.flatMap((h) => h.checks)],
      quiet: types.some((t) => told.has(t)) || habits.some((h) => told.has(h.id) || (!isArchived(h, today) && (isPaused(h, today) || isAuto(h, today)))),
    };
  };
  if (id === 'corpo') {
    const x = practices(['treino', 'caminhada', 'alongamento', 'yoga'], ['FOR', 'AGI']);
    return { want: 'cuidar do corpo', icon: 'heartPulse', sources: [{ days: x.days, hidden: nucleo, from: 'Corpo e mente' }], did: 'se mexeu', without: 'treino nem caminhada', min: 8, quiet: x.quiet };
  }
  if (id === 'bemestar') {
    const x = practices(['meditacao', 'respiracao', 'yoga'], ['SAB']);
    return { want: 'ter mais calma', icon: 'smile', sources: [{ days: x.days, hidden: nucleo, from: 'Corpo e mente' }], did: 'teve um momento de calma', without: 'meditação nem respiração', min: 8, quiet: x.quiet };
  }
  if (id === 'mente') {
    const x = practices(['estudos'], ['INT']);
    return {
      want: 'cuidar da mente', icon: 'book', did: 'estudou ou leu', without: 'estudar nem ler', min: 8, quiet: x.quiet,
      sources: [{ days: [...studyActs(d.study).keys()], hidden: isHidden(d, 'estudos'), from: 'Estudos' }, { days: x.days, hidden: nucleo, from: 'Hábitos' }],
    };
  }
  if (id === 'rotina') {
    const blocks = Object.entries(d.rotinas.marks).flatMap(([day, m]) => (Object.values(m).includes('feito') ? [day] : []));
    return {
      want: 'organizar a rotina', icon: 'tasks', did: 'concluiu tarefas ou blocos', without: 'concluir tarefa nem bloco da rotina', min: 12, quiet: false,
      sources: [{ days: d.tasks.flatMap((t) => (t.done && t.doneAt ? [dayOf(t.doneAt)] : [])), hidden: isHidden(d, 'agenda'), from: 'Tarefas' }, { days: blocks, hidden: nucleo, from: 'Rotinas' }],
    };
  }
  // O dinheiro tem a própria chave. A conta fixa entra sozinha todo mês: não é anotar.
  if (id === 'dinheiro' && suggestOn(d.profile, 'financas'))
    return { want: 'cuidar do dinheiro', icon: 'wallet', sources: [{ days: d.expenses.filter((e) => e.kind !== 'fixa').map((e) => dayOf(e.createdAt)), hidden: isHidden(d, 'financas'), from: 'Finanças' }], did: 'anotou gastos', without: 'anotar gastos', min: 12, quiet: false };
  return null;
}

const inWindow = (days: string[], from: string, today: string) => [...new Set(days)].filter((day) => day >= from && day <= today).sort();
/** Há quanto tempo, se já faz 3 semanas e antes a pessoa registrava aqui. */
function awayFor(days: string[], today: string): string | null {
  const last = days[days.length - 1];
  const gap = days.length < USED ? 0 : diffDays(last, today);
  return gap < AWAY ? null : gap < 61 ? `${Math.floor(gap / 7)} semanas` : `${Math.floor(gap / 30.44)} meses`;
}

function areaFact(d: AppData, id: string, today: string, from: string, told: Told): RetratoFact[] {
  if (id === 'largar') return quitFact(d, today);
  const a = areaOf(d, id, today, told);
  if (!a) return [];
  const open = a.sources.filter((x) => !x.hidden).map((x) => ({ ...x, days: inWindow(x.days, from, today) }));
  const days = inWindow(open.flatMap((x) => x.days), from, today);
  const base = { block: 'desejado' as const, icon: a.icon };
  const span = Math.min(RECENT, diffDays(from, today) + 1);
  const start = addDays(today, 1 - span);
  const n = days.filter((day) => day >= start).length;
  const names = (since: string) => listText(['Entrevista', ...open.filter((x) => x.days.some((day) => day >= since)).map((x) => x.from)]);
  if (span >= RECENT_MIN && n >= a.min) return [{ ...base, id: `${ID}quis:${id}:sim`, warn: false, text: `Você quis ${bold(a.want)} e ${a.did} em ${n} dos últimos ${span} dias`, from: names(start), force: force(n / a.min) }];
  const away = awayFor(days, today);
  if (!away || a.quiet || open.length < a.sources.length) return [];
  return [{ ...base, id: `${ID}quis:${id}:nao:${days[days.length - 1]}`, warn: true, text: `Você quis ${bold(a.want)}, mas está há ${away} sem ${a.without}`, from: names(from), force: force(diffDays(days[days.length - 1], today) / AWAY) }];
}

/** Largar hábitos: o que está há mais tempo sem recaída. Recaída não vira frase. */
function quitFact(d: AppData, today: string): RetratoFact[] {
  if (isHidden(d, 'nucleo') || (d.profile.learn.since && diffDays(d.profile.learn.since, today) < CLEAN)) return [];
  const [best] = d.habits
    .filter((h) => h.kind === 'abandonar' && !isArchived(h, today) && !isPaused(h, today) && h.startDate)
    .map((h) => ({ h, days: cleanDays(h, today) }))
    .sort((a, b) => b.days - a.days);
  if (!best || best.days < CLEAN) return [];
  return [{ id: `${ID}quis:largar:${best.h.id}`, block: 'desejado', icon: 'shield', warn: false, text: `Você quis ${bold('largar hábitos')} e está há ${best.days} dias sem recaída`, from: `Entrevista e Hábitos · ${best.h.name}`, force: force(best.days / CLEAN) }];
}

/** Palavras que não dizem o assunto ("aprender", "curso", "mais"). */
const GENERIC = new Set(
  'uma uns umas dos das nos nas para pra por com sem que meu minha meus minhas mais menos melhor muito todo toda dia dias ano mes semana vez quero querer aprender estudar estudo curso aula fazer ter ser tocar falar comecar voltar basico basica iniciante inicio intermediario avancado nivel modulo parte meta novo nova'.split(' '),
);
const words = (s: string) => new Set(plain(s).split(/[^a-z0-9]+/).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w)).filter((w) => w.length > 2 && !GENERIC.has(w) && !GENERIC.has(`${w}s`)));
/** O mesmo assunto: nome igual, ou as palavras de um cabem todas no outro. */
export function sameSubject(a: string, b: string): boolean {
  if (plain(a).trim() === plain(b).trim()) return !!a.trim();
  const [x, y] = [words(a), words(b)].sort((p, q) => p.size - q.size);
  return x.size > 0 && [...x].every((w) => y.has(w));
}

/** Os dias em que a pessoa estudou o assunto: tópico concluído, Foco de 10 min ou mais e horário marcado. */
function studyDaysOf(d: AppData, wish: string): { days: string[]; paused: boolean } {
  const cycles = d.study.cycles.filter((c) => sameSubject(wish, c.name));
  const topics = new Set(cycles.flatMap((c) => c.topics.map((t) => t.id)));
  const mine = new Set(cycles.map((c) => c.id));
  return {
    paused: cycles.some((c) => c.pausedAt || c.finishedAt),
    days: [
      ...cycles.flatMap((c) => c.topics.flatMap((t) => (t.status === 'feito' && t.doneAt ? [t.doneAt.slice(0, 10)] : []))),
      ...d.study.focus.filter((f) => isStudyFocus(f) && f.minutes >= MIN_STUDY && (f.topicId ? topics.has(f.topicId) : sameSubject(wish, f.label))).map((f) => localDay(f.startedAt)),
      ...d.study.schedule.slots.filter((x) => x.done && (x.cycleId ? mine.has(x.cycleId) && !x.topicId : !x.topicId && sameSubject(wish, x.title))).map((x) => x.date),
    ],
  };
}

/** Um desejo escrito com as palavras da pessoa: só fala se houver uma meta ou um estudo com o mesmo assunto. */
function wishFact(d: AppData, wish: string, today: string, from: string): RetratoFact[] {
  const name = wish.trim().replace(/^(eu )?quero /i, '');
  if (!name) return [];
  const want = bold(name.charAt(0).toLowerCase() + name.slice(1));
  const id = `${ID}desejo:${plain(name).replace(/[^a-z0-9]+/g, '-')}`;
  const base = { block: 'desejado' as const, warn: false };
  const goals = seenGoals(d).filter((g) => sameSubject(name, g.title));
  const [done] = goals.flatMap((g) => (g.doneAt && g.doneAt >= from && g.doneAt <= today ? [g.doneAt] : [])).sort().reverse();
  if (done) return [{ ...base, id: `${id}:meta`, icon: 'flag', text: `Você quis ${want} e alcançou a meta em ${short(done)}`, from: 'Conte sobre você e Objetivos', force: 2 }];
  const study = isHidden(d, 'estudos') ? { days: [], paused: false } : studyDaysOf(d, name);
  const days = inWindow(study.days, from, today);
  const away = awayFor(days, today);
  if (away && !study.paused) return [{ ...base, id: `${id}:nao:${days[days.length - 1]}`, icon: 'book', warn: true, text: `Você quer ${want}, mas está há ${away} sem estudar`, from: 'Conte sobre você e Estudos', force: force(diffDays(days[days.length - 1], today) / AWAY) }];
  if (!away && days.length >= WISH_DAYS) return [{ ...base, id: `${id}:estudo`, icon: 'book', text: `Você quer ${want} e já estudou em ${days.length} dias`, from: 'Conte sobre você e Estudos', force: force(days.length / WISH_DAYS / 2) }];
  const [goal] = goals.filter((g) => !g.doneAt).map((g) => ({ n: g.steps.filter((s) => s.done).length, total: g.steps.length })).sort((a, b) => b.n - a.n);
  if (goal?.n) return [{ ...base, id: `${id}:passos`, icon: 'flag', text: `Você quer ${want} e já fez ${goal.n} de ${plural(goal.total, 'passo', 'passos')} da meta`, from: 'Conte sobre você e Objetivos', force: 1 }];
  return [];
}

/** As áreas que a pessoa quer melhorar, na ordem de prioridade dela. Marcar o que quer largar também conta. */
const wantedAreas = (d: AppData) => [...new Set([...d.profile.areas, ...(d.profile.quits.length ? ['largar'] : [])])];
/** Já contou algo para comparar? */
export const hasWishes = (d: AppData): boolean => wantedAreas(d).length > 0 || d.profile.about.wishes.some((w) => w.trim());

/** `shown`: as que valem (chave ligada e sem "Não é bem assim"), para a próxima da fila entrar no lugar. */
export function wishFacts(d: AppData, today: string, from: string, told: Told, shown: (f: RetratoFact) => boolean): RetratoFact[] {
  return [
    ...wantedAreas(d).flatMap((id) => areaFact(d, id, today, from, told)).filter(shown).slice(0, MAX_AREAS),
    ...d.profile.about.wishes.flatMap((w) => wishFact(d, w, today, from)).filter(shown).slice(0, MAX_WISHES),
  ];
}
