/**
 * M62: Seu retrato (#/voce/retrato). Frases que explicam padrões, no aparelho, sem internet e sem IA. Regra pura, sem interface.
 * Aqui ficam Humor e Hábitos (M62a), a ordem da tela e o cartão; Conquistas e Desejado × vivido (M62b e c), em `retratoVivido.ts`.
 * Olha os últimos 3 meses (as conquistas, desde o começo).
 * Não repete "O app percebeu" (`perfilUso.ts`: hábito mais firme, humor por atividade, horários): aqui entram o dia da semana,
 * o sono e o gasto nos dias difíceis, o que virou costume e o que parou. Só fala com registro suficiente e diferença clara.
 */
import { isArchived, isAuto, isPaused, isScheduled, startOf, weekday, diffDays } from './habits.ts';
import { learnOn, suggestOn } from './profile.ts';
import { spentBetween } from './review.ts';
import { sleepMinutes } from './saude.ts';
import { conquestFacts, hasWishes, wins, wishFacts, WINS_MIN } from './retratoVivido.ts';
import { isHidden } from './setup.ts';
import { NAME } from './sugestoes.ts';
import { whole } from './sugestoesModulos.ts';
import type { AppData, Habit, LearnKind, PracticeType } from './types.ts';
import { addDays, mondayOf, sum, todayISO } from './utils.ts';

export type RetratoBlock = 'humor' | 'habitos' | 'conquistas' | 'desejado';
export interface RetratoFact {
  id: string;
  block: RetratoBlock;
  icon: 'smile' | 'moon' | 'wallet' | 'check' | 'pause' | 'clock' | 'flag' | 'trophy' | 'heartPulse' | 'book' | 'tasks' | 'shield';
  /** Pede atenção (ícone laranja). */
  warn: boolean;
  /** Com **negrito** no que importa. */
  text: string;
  /** De onde saiu. */
  from: string;
  /** Quantas vezes passou do mínimo da própria regra (até 3): as mais fortes vão para o cartão do Perfil. */
  force: number;
}

/** Todo id daqui começa assim, para "Mostrar de novo" saber quais frases são desta tela. */
export const RETRATO = 'retrato:';
/** Os últimos 3 meses (13 semanas). */
export const RETRATO_DAYS = 91;
/** Frases no cartão do Perfil. */
export const RETRATO_CARD = 3;

/** Dias com humor para falar de dia da semana, e quantos de cada dia citado. */
const MOOD_DAYS = 21;
const WEEKDAY_MIN = 3;
const MOOD_DIFF = 0.5;
/** Dia difícil: humor 1 ou 2, como em "O app percebeu". */
const LOW = 2;
const LOW_MIN = 5;
/** "A maioria". */
const MOST = 0.6;
/** Noite curta: menos de 6 h. */
const SHORT_NIGHT = 360;
/** Dias comuns para comparar, e o quanto as noites curtas precisam aparecer mais nos dias difíceis. */
const OTHER_NIGHTS = 5;
const NIGHT_DIFF = 0.25;
/** Gasto: dias comuns para comparar, e a diferença por dia (em reais e em parte do normal). */
const OTHER_SPENT = 10;
const SPENT_DIFF = 20;
const SPENT_SHARE = 0.3;
/** Virou costume: 4 semanas seguidas, nenhuma abaixo de 60%, e 80% no total, com 8 dias ou mais. */
const FIRM_DAYS = 28;
const FIRM_WEEK = 0.6;
const FIRM = 0.8;
const HABIT_MIN = 8;
/** Parou: 2 semanas sem fazer, depois de 4 semanas em que era frequente. */
const STOPPED_DAYS = 14;
const BEFORE_DAYS = 28;

const DAY = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const short = (day: string) => `${day.slice(8)}/${day.slice(5, 7)}`;
const bold = (s: string) => `**${s.replace(/\*/g, '').trim()}**`;
const force = (x: number) => Math.min(3, x);

/** O primeiro dia que conta: 3 meses atrás, ou o dia de "Esquecer o que percebeu". */
function windowFrom(d: Pick<AppData, 'profile'>, today: string): string {
  const start = addDays(today, 1 - RETRATO_DAYS);
  return d.profile.learn.since > start ? d.profile.learn.since : start;
}
/** O período de um cartão da tela: as conquistas são poucas em 3 meses, então contam desde o começo. */
export const blockPeriod = (d: Pick<AppData, 'profile'>, block: RetratoBlock, today: string = todayISO()): string =>
  block !== 'conquistas' ? retratoPeriod(d, today) : d.profile.learn.since ? `desde ${short(d.profile.learn.since)}` : 'desde o começo';
export const retratoPeriod = (d: Pick<AppData, 'profile'>, today: string = todayISO()): string => {
  const from = windowFrom(d, today);
  return from > addDays(today, 1 - RETRATO_DAYS) ? `desde ${short(from)}` : 'últimos 3 meses';
};
const moodDays = (d: AppData, today: string): string[] => {
  const from = windowFrom(d, today);
  return Object.keys(d.moods).filter((day) => day >= from && day <= today).sort();
};

// ---------- Humor ----------

/** Os melhores dias da semana e o mais pesado: cada um contra a média dos outros dias. */
function weekdayFact(d: AppData, days: string[]): RetratoFact[] {
  if (days.length < MOOD_DAYS) return [];
  const mean = avg(days.map((day) => d.moods[day].v));
  const rows = DAY.flatMap((_, wd) => {
    const mine = days.filter((day) => weekday(day) === wd).map((day) => d.moods[day].v);
    const rest = days.filter((day) => weekday(day) !== wd).map((day) => d.moods[day].v);
    if (mine.length < WEEKDAY_MIN || !rest.length) return [];
    const gap = avg(mine) - avg(rest);
    // "Costuma": a maioria daqueles dias, e não um só muito bom ou muito ruim.
    const often = mine.filter((v) => (gap > 0 ? v > mean : v < mean)).length / mine.length;
    return Math.abs(gap) >= MOOD_DIFF && often >= MOST ? [{ wd, gap }] : [];
  });
  const best = rows.filter((x) => x.gap > 0).sort((a, b) => b.gap - a.gap).slice(0, 2);
  const [hard] = rows.filter((x) => x.gap < 0).sort((a, b) => a.gap - b.gap);
  if (!best.length && !hard) return [];
  const of = `${days.length} dias com humor`;
  const id = `${RETRATO}semana:${best.map((x) => x.wd).sort().join('+')}:${hard?.wd ?? ''}`;
  const base = { id, block: 'humor' as const, icon: 'smile' as const, force: force(Math.max(...[...best, ...(hard ? [hard] : [])].map((x) => Math.abs(x.gap))) / MOOD_DIFF) };
  if (!best.length) return [{ ...base, warn: true, text: `${bold(cap(DAY[hard.wd]))} costuma ser o seu dia mais pesado`, from: of }];
  const names = best.map((x) => bold(DAY[x.wd]));
  return [{ ...base, warn: false, text: names.length > 1 ? `Seus melhores dias costumam ser ${names.join(' e ')}` : `Seu melhor dia costuma ser ${names[0]}`, from: hard ? `${cap(DAY[hard.wd])} é o mais pesado · ${of}` : of }];
}

/** Noites curtas antes dos dias difíceis. A noite fica guardada no dia em que a pessoa acordou. */
function nightFact(d: AppData, days: string[]): RetratoFact[] {
  const nights = days.filter((day) => d.health.sleep[day]);
  const isShort = (day: string) => sleepMinutes(d.health.sleep[day]) < SHORT_NIGHT;
  const low = nights.filter((day) => d.moods[day].v <= LOW);
  const rest = nights.filter((day) => d.moods[day].v > LOW);
  if (low.length < LOW_MIN || rest.length < OTHER_NIGHTS) return [];
  const n = low.filter(isShort).length;
  // Quem dorme pouco todo dia também dorme pouco antes dos dias bons: aí não é padrão.
  const diff = n / low.length - rest.filter(isShort).length / rest.length;
  if (n / low.length < MOST || diff < NIGHT_DIFF) return [];
  return [{ id: `${RETRATO}sono`, block: 'humor', icon: 'moon', warn: true, text: `Noites com ${bold('menos de 6 h')} vieram antes de ${n} dos seus ${low.length} piores dias`, from: 'Sono e Humor', force: force(diff / NIGHT_DIFF) }];
}

/** O gasto do dia a dia nos dias de humor baixo. Conta fixa e parcela caem em dia marcado: ficam fora. Hoje ainda não acabou. */
function spentFact(d: AppData, days: string[], today: string): RetratoFact[] {
  const daily = d.expenses.filter((e) => e.kind === 'avulsa');
  const first = daily.map((e) => e.purchaseDate ?? e.dueDate).sort()[0];
  if (!first) return [];
  const rows = days
    .filter((day) => day >= first && day < today)
    .map((day) => {
      const by = new Map<string, number>();
      for (const x of spentBetween({ expenses: daily }, day, day)) by.set(x.categoryId, sum([by.get(x.categoryId) ?? 0, x.amount]));
      return { low: d.moods[day].v <= LOW, by, total: sum([...by.values()]) };
    });
  const [low, rest] = [rows.filter((x) => x.low), rows.filter((x) => !x.low)];
  if (low.length < LOW_MIN || rest.length < OTHER_SPENT) return [];
  const usual = Math.round(avg(rest.map((x) => x.total)));
  const spent = Math.round(avg(low.map((x) => x.total)));
  const heavy = (a: number) => a - usual >= SPENT_DIFF && a - usual >= usual * SPENT_SHARE;
  // Uma compra grande num dia só não vira costume: sem o dia mais caro, a diferença continua.
  const without = avg(low.map((x) => x.total).sort((a, b) => b - a).slice(1));
  if (!heavy(spent) || !heavy(without)) return [];
  const extra = (id: string) => avg(low.map((x) => x.by.get(id) ?? 0)) - avg(rest.map((x) => x.by.get(id) ?? 0));
  const [top] = d.categories.map((c) => ({ c, extra: extra(c.id), days: low.filter((x) => x.by.get(c.id)).length })).sort((a, b) => b.extra - a.extra);
  // "Quase sempre": em 7 de cada 10 daqueles dias, e pelo menos metade da diferença.
  const where = top && top.days / low.length >= 0.7 && top.extra >= (spent - usual) / 2 ? `, quase sempre em ${top.c.name}` : '';
  return [{ id: `${RETRATO}gasto`, block: 'humor', icon: 'wallet', warn: true, text: `Nos dias de humor baixo você gasta ${bold(`${whole(spent - usual)} a mais`)}${where}`, from: `Média de ${whole(spent)}, contra ${whole(usual)} nos outros dias`, force: force((spent - usual) / Math.max(SPENT_DIFF, usual * SPENT_SHARE)) }];
}

// ---------- Hábitos ----------

/** Conta para o hábito: programado, sem pausa nem automático, depois do começo dele e de "Esquecer". Hoje, só se já foi feito. */
function countsFor(d: AppData, h: Habit, today: string): (day: string) => boolean {
  const checks = new Set(h.checks);
  const start = startOf(h);
  const floor = d.profile.learn.since > start ? d.profile.learn.since : start;
  return (day) => day >= floor && day <= today && isScheduled(h, day) && !isAuto(h, day) && day >= (h.daysFrom?.[weekday(day)] ?? '') && (day < today || checks.has(day));
}
const liveHabits = (d: AppData, today: string) => d.habits.filter((h) => h.kind !== 'abandonar' && !isArchived(h, today) && !isPaused(h, today) && !isAuto(h, today));

/** Desde quando o hábito não falha: volta semana a semana (de segunda a domingo, para a data não mudar a cada dia). */
function becameFact(d: AppData, h: Habit, today: string, from: string): RetratoFact[] {
  const checks = new Set(h.checks);
  const counts = countsFor(d, h, today);
  const tally = (a: string, b: string) => {
    const x = { done: 0, total: 0 };
    for (let day = a; day <= b; day = addDays(day, 1)) if (counts(day)) (x.total++, checks.has(day) && x.done++);
    return x;
  };
  const born = startOf(h);
  const since = d.profile.learn.since;
  const monday = mondayOf(today);
  const now = tally(monday, today);
  if (now.total >= 3 && now.done / now.total < FIRM_WEEK) return [];
  const weeks: string[] = [];
  for (let w = addDays(monday, -7); addDays(w, 6) >= (since > born ? since : born); w = addDays(w, -7)) {
    const x = tally(w, addDays(w, 6));
    // Semana inteira em pausa não conta nem a favor nem contra.
    if (x.total && x.done / x.total < FIRM_WEEK) break;
    if (x.done) weeks.push(w);
  }
  while (weeks.length) {
    const week = weeks.pop()!;
    const start = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(week, i)).find((day) => checks.has(day) && counts(day));
    if (!start) continue;
    if (diffDays(start, today) < FIRM_DAYS) return [];
    const x = tally(start, today);
    if (x.total < HABIT_MIN || x.done / x.total < FIRM) continue;
    // Já era costume antes dos 3 meses, ou vem de antes de "Esquecer": não dá para dizer quando virou.
    if (start < from || (since > born && start < addDays(mondayOf(since), 7))) return [];
    // Ritual já entra no app como costume: só vale se teve uma fase sem fazer.
    if (h.kind === 'ritual' && diffDays(born, start) < 7) return [];
    return [{ id: `${RETRATO}virou:${h.id}`, block: 'habitos', icon: 'check', warn: false, text: `${bold(h.name)} virou costume em ${short(start)}`, from: `Feito em ${x.done} de ${x.total} dias desde então`, force: force(diffDays(start, today) / FIRM_DAYS) }];
  }
  return [];
}

const perWeek = (n: number) => (n >= 7 ? 'todos os dias' : n <= 1 ? '1 vez por semana' : `${n} vezes por semana`);

interface Stop { key: string; name: string; last: string; week: number }
const stopFact = (x: Stop, today: string): RetratoFact => ({
  id: `${RETRATO}parou:${x.key}:${x.last}`, block: 'habitos', icon: 'pause', warn: true, text: `${bold(x.name)} parou depois de ${short(x.last)}`, from: `Antes, ${perWeek(x.week)}`,
  // Quanto mais frequente era, mais forte; e o que parou há pouco vem antes.
  force: force((x.week / 2) * (diffDays(x.last, today) <= 42 ? 1.5 : 1)),
});
/** As 4 semanas até a última vez: os dias feitos ali, se ocupam pelo menos 2 semanas (4 dias seguidos ainda não é costume). */
function before(dates: string[], last: string): { days: string[]; weeks: number } | null {
  const days = dates.filter((day) => day <= last && day > addDays(last, -BEFORE_DAYS));
  const span = diffDays(days[0], last) + 1;
  return span >= 14 ? { days, weeks: span / 7 } : null;
}

function habitStops(d: AppData, today: string, from: string): Stop[] {
  return liveHabits(d, today).flatMap((h): Stop[] => {
    const counts = countsFor(d, h, today);
    const done = [...new Set(h.checks)].filter(counts).sort();
    const last = done[done.length - 1];
    if (!last || last < from) return [];
    const missed: string[] = [];
    let away = 0;
    for (let day = addDays(last, 1); day <= today; day = addDays(day, 1)) {
      if (!isPaused(h, day)) away++;
      if (counts(day)) missed.push(day);
    }
    // Hábito de 1 vez por semana: 2 faltas ainda é pouco.
    if (away < STOPPED_DAYS || missed.length < 3) return [];
    const b = before(done, last);
    if (!b) return [];
    let total = 0;
    for (let day = b.days[0]; day <= last; day = addDays(day, 1)) if (counts(day)) total++;
    const week = b.days.length / b.weeks;
    // Era frequente: a maioria dos dias programados, ou 2 vezes por semana.
    if (b.days.length < 4 || (b.days.length / total < MOST && week < 2)) return [];
    return [{ key: h.id, name: h.name, last, week: Math.round(week) }];
  });
}

/** Práticas sem hábito ligado: o hábito já conta a mesma história (e, se está pausado, a pessoa parou de propósito). */
function practiceStops(d: AppData, today: string, from: string): Stop[] {
  const linked = new Set(d.habits.map((h) => h.link.split(':')[0]));
  return (Object.keys(NAME) as PracticeType[]).flatMap((type): Stop[] => {
    if (linked.has(type)) return [];
    const dates = [...new Set(d.sessions.filter((s) => s.type === type && s.date <= today && s.date >= d.profile.learn.since).map((s) => s.date))].sort();
    const last = dates[dates.length - 1];
    if (!last || last < from || diffDays(last, today) < STOPPED_DAYS) return [];
    const b = before(dates, last);
    const week = b ? b.days.length / b.weeks : 0;
    return b && b.days.length >= 4 && week >= 1.5 ? [{ key: type, name: cap(NAME[type]), last, week: Math.round(week) }] : [];
  });
}

/** Sem nenhum registro nas 2 últimas semanas, quem parou foi o uso do app: não dá para falar dos hábitos. */
function inUse(d: AppData, today: string): boolean {
  const from = addDays(today, 1 - STOPPED_DAYS);
  const recent = (day: string) => day >= from && day <= today;
  return d.habits.some((h) => h.checks.some(recent)) || d.sessions.some((s) => recent(s.date)) || Object.keys(d.moods).some(recent) || Object.keys(d.health.sleep).some(recent) || d.expenses.some((e) => recent(e.createdAt.slice(0, 10)));
}

// ---------- A tela ----------

const BLOCKS: RetratoBlock[] = ['humor', 'habitos', 'conquistas', 'desejado'];
/** De onde cada bloco tira as frases: com um destes módulos à vista, o bloco aparece. */
const BLOCK_MODULES: Record<RetratoBlock, string[]> = {
  humor: ['diario'], habitos: ['nucleo'], conquistas: ['objetivos', 'carreira', 'financas', 'estudos'], desejado: ['nucleo', 'estudos', 'financas', 'agenda', 'objetivos', 'carreira'],
};
/** As chaves de Configurações › Inteligência que valem em cada bloco. */
const BLOCK_KINDS: Record<RetratoBlock, LearnKind[]> = { humor: ['humor'], habitos: ['mais', 'falta'], conquistas: ['mais'], desejado: ['mais', 'falta'] };
/** Os blocos que aparecem: módulo à vista (guardado ou trancado com o PIN não aparece). */
export const retratoBlocks = (d: Pick<AppData, 'settings'>): RetratoBlock[] => BLOCKS.filter((b) => BLOCK_MODULES[b].some((m) => !isHidden(d, m)));

/** Por que o bloco está vazio: desligado em Inteligência, ainda sem registro suficiente, sem nada que chame a atenção, ou (em Desejado) a pessoa ainda não contou o que quer. */
export function emptyReason(d: AppData, block: RetratoBlock, today: string = todayISO()): 'desligado' | 'cedo' | 'nada' | 'contar' {
  if (!BLOCK_KINDS[block].some((k) => learnOn(d.profile, k))) return 'desligado';
  if (block === 'conquistas') return wins(d, today).length < WINS_MIN ? 'cedo' : 'nada';
  if (block === 'desejado') return hasWishes(d) ? 'nada' : 'contar';
  if (block === 'humor') return moodDays(d, today).length < MOOD_DAYS ? 'cedo' : 'nada';
  const old = addDays(today, -FIRM_DAYS);
  if (d.profile.learn.since > old) return 'cedo';
  return d.habits.some((h) => h.kind !== 'abandonar' && startOf(h) <= old) || d.sessions.some((s) => s.date <= old) ? 'nada' : 'cedo';
}

/** As frases, na ordem da tela. `d` já vem sem os módulos trancados com o PIN. */
export function retratoFacts(d: AppData, today: string = todayISO()): RetratoFact[] {
  const from = windowFrom(d, today);
  const on = (k: LearnKind) => learnOn(d.profile, k);
  const blocks = retratoBlocks(d);
  const out: RetratoFact[] = [];
  if (blocks.includes('humor') && on('humor')) {
    const days = moodDays(d, today);
    out.push(...weekdayFact(d, days));
    if (!isHidden(d, 'nucleo')) out.push(...nightFact(d, days));
    // O dinheiro tem a própria chave (a mesma que vale na Revisão).
    if (!isHidden(d, 'financas') && suggestOn(d.profile, 'financas')) out.push(...spentFact(d, days, today));
  }
  const shown = (f: RetratoFact) => !d.profile.notSo.includes(f.id);
  const using = on('falta') && inUse(d, today);
  /** O que Hábitos já disse que parou (ou a pessoa disse que não é bem assim): Desejado × vivido não repete. */
  const told = new Set<string>();
  if (blocks.includes('habitos')) {
    const strong = (xs: RetratoFact[]) => xs.sort((a, b) => b.force - a.force);
    if (on('mais')) out.push(...strong(liveHabits(d, today).flatMap((h) => becameFact(d, h, today, from)).filter(shown)).slice(0, 2));
    if (using) {
      const stops = [...habitStops(d, today, from), ...practiceStops(d, today, from)].map((x) => ({ key: x.key, f: stopFact(x, today) })).sort((a, b) => b.f.force - a.f.force);
      const said = stops.filter((x) => shown(x.f)).slice(0, 2);
      out.push(...said.map((x) => x.f));
      for (const x of stops) if (said.includes(x) || !shown(x.f)) told.add(x.key);
    }
  }
  if (blocks.includes('conquistas') && on('mais')) out.push(...conquestFacts(d, today));
  if (blocks.includes('desejado')) out.push(...wishFacts(d, today, from, told, (f) => shown(f) && (f.warn ? using : on('mais'))));
  return out.filter((f) => !d.profile.notSo.includes(f.id));
}

/** As mais fortes, no máximo uma de cada bloco. */
export function retratoCard(facts: RetratoFact[]): RetratoFact[] {
  const sorted = [...facts].sort((a, b) => b.force - a.force);
  return sorted.filter((f, i) => sorted.findIndex((x) => x.block === f.block) === i).slice(0, RETRATO_CARD);
}
