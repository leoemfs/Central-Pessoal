/**
 * M53.1: perfil de uso. Contas sobre os registros, no aparelho, sem internet e sem IA.
 * Horários reais, o que mais faz, o que fica para trás e o humor com cada atividade. Quem junta e mostra é `sabe.ts`.
 * Só fala com registro suficiente: cada conta tem o seu mínimo, e hoje só entra pelo que já foi feito.
 */
import { isStudyFocus, localDay, MIN_STUDY, studyFocus } from './foco.ts';
import { isArchived, isAuto, isPaused, isScheduled, startOf, weekday } from './habits.ts';
import { learnFrom, LEARN_DAYS, practiceKey } from './profile.ts';
import { blocksFor, fromMin, isAnytime, isExtraPiece, isFreeBlock, isOptional, toMin } from './rotinas.ts';
import type { AppData, DayModel, Habit, LearnKind, PracticeType, Rotinas, RoutineBlock } from './types.ts';
import { addDays } from './utils.ts';

export interface LearnedFact {
  id: string;
  kind: LearnKind;
  text: string;
  /** De onde saiu ("6 de 8 vezes"). */
  from: string;
}

/** Perto do horário: até 1 hora para mais ou para menos. */
const NEAR = 60;
/** Vezes com hora para falar de um horário, e a parte delas que precisa cair perto dele. */
const TIME_MIN = 4;
const TIME_SHARE = 0.6;
/** Dias programados para falar de um hábito. */
const HABIT_MIN = 8;
const FIRM = 0.8;
const FORGOT = 0.3;
/** Vezes marcadas "Pulei" para falar de um bloco; num dia da semana só, a parte pulada precisa ser maior. */
export const SKIP_MIN = 3;
/** Dias com e sem a atividade (os dois com humor), e a diferença entre as médias. */
const MOOD_MIN = 4;
const MOOD_DIFF = 0.5;

/** "em 8 semanas", ou "desde 26/12" depois de "Esquecer o que percebeu". */
export function periodText(from: string, today: string): string {
  return from > addDays(today, 1 - LEARN_DAYS) ? `desde ${from.slice(8)}/${from.slice(5, 7)}` : 'em 8 semanas';
}
const daysFrom = (from: string, today: string): string[] => {
  const out: string[] = [];
  for (let day = from; day <= today; day = addDays(day, 1)) out.push(day);
  return out;
};

// ---------- Horários reais ----------

/** Diferença entre dois horários, dando a volta na meia-noite (−720 a 719). */
const gap = (a: number, b: number) => ((((b - a + 720) % 1440) + 1440) % 1440) - 720;

/** O horário em que a maioria cai (de 15 em 15 min), ou null quando os horários são espalhados ou poucos. */
export function usualTime(mins: number[]): { at: number; hits: number; total: number } | null {
  if (mins.length < TIME_MIN) return null;
  let best: { near: number[]; c: number; spread: number } | null = null;
  for (const c of mins) {
    const near = mins.map((m) => gap(c, m)).filter((x) => Math.abs(x) <= NEAR);
    const spread = near.reduce((s, x) => s + Math.abs(x), 0);
    if (!best || near.length > best.near.length || (near.length === best.near.length && spread < best.spread)) best = { near, c, spread };
  }
  const mid = best!.c + best!.near.reduce((s, x) => s + x, 0) / best!.near.length;
  const at = (((Math.round(mid / 15) * 15) % 1440) + 1440) % 1440;
  const hits = mins.filter((m) => Math.abs(gap(at, m)) <= NEAR).length;
  return hits >= TIME_MIN && hits / mins.length >= TIME_SHARE ? { at, hits, total: mins.length } : null;
}
/** "das 22:00", "da 01:15". */
const ofHour = (min: number) => `${[1, 13].includes(Math.floor(min / 60)) ? 'da' : 'das'} ${fromMin(min)}`;
const minutesOf = (d: Date) => d.getHours() * 60 + d.getMinutes();

export const DOING: Record<PracticeType, string> = {
  meditacao: 'meditar', respiracao: 'fazer a respiração', alongamento: 'alongar', yoga: 'fazer yoga', treino: 'treinar', caminhada: 'caminhar',
};

/** Os modelos que valem na semana: "Todos os dias", os de evento ativo e os que têm algum dia. */
export const activeModels = (r: Rotinas): DayModel[] => r.models.filter((m) => !m.off && (m.base || !!m.evento || r.week.includes(m.id)));
export const isPracticeLink = (link: string, type: string): boolean => link.split(':')[0] === 'pratica' && link.split(':')[1] === type;

/** O bloco com hora mais perto da hora real, quando nem ele cai perto dela (undefined = bate, ou não está na rotina). */
export function farBlock(d: Pick<AppData, 'rotinas'>, at: number, ok: (link: string) => boolean): RoutineBlock | undefined {
  const blocks = activeModels(d.rotinas)
    .flatMap((m) => [...m.blocks, ...m.nights.flatMap((n) => n.blocks)])
    .filter((b) => !isAnytime(b) && ok(b.link));
  // Bloco "entre X e Y": qualquer hora dentro dele vale.
  const far = (b: RoutineBlock) => {
    const g = gap(toMin(b.start), at);
    const len = b.flex === 'janela' ? (toMin(b.end) - toMin(b.start) + 1440) % 1440 : 0;
    return (g + 1440) % 1440 <= len ? 0 : Math.abs(g);
  };
  const [near] = [...blocks].sort((a, b) => far(a) - far(b));
  return near && far(near) > NEAR ? near : undefined;
}

export interface TimedPractice {
  type: PracticeType;
  date: string;
  /** Hora do começo (fim menos a duração), em minutos. */
  start: number;
  minutes: number;
}
/** As práticas com hora confiável. Sem tempo ("Já treinei", "Fiz tudo") a hora é a do toque, não a da prática. */
export function timedPractices(d: Pick<AppData, 'sessions'>, from: string, today: string): TimedPractice[] {
  return d.sessions.flatMap((s): TimedPractice[] => {
    if (s.date < from || s.date > today || s.quick || !s.minutes || !s.createdAt) return [];
    const end = new Date(s.createdAt);
    if (Number.isNaN(end.getTime()) || localDay(s.createdAt) !== s.date) return [];
    return [{ type: s.type, date: s.date, start: (minutesOf(end) - s.minutes + 1440) % 1440, minutes: s.minutes }];
  });
}

export interface UsualTime {
  key: PracticeType | 'estudo';
  at: number;
  hits: number;
  total: number;
  /** O bloco da rotina ligado àquilo, quando está longe da hora real. */
  far?: RoutineBlock;
}
/** A hora de costume de cada prática (da mais feita para a menos) e do estudo no Foco. */
export function usualTimes(d: AppData, today: string): UsualTime[] {
  const from = learnFrom(d.profile, today);
  const by = new Map<PracticeType, number[]>();
  for (const s of timedPractices(d, from, today)) by.set(s.type, [...(by.get(s.type) ?? []), s.start]);
  const out = [...by].sort((a, b) => b[1].length - a[1].length).flatMap(([type, mins]): UsualTime[] => {
    const t = usualTime(mins);
    return t ? [{ key: type, ...t, far: farBlock(d, t.at, (l) => isPracticeLink(l, type)) }] : [];
  });
  const focus = d.study.focus.filter((f) => isStudyFocus(f) && f.minutes >= MIN_STUDY && localDay(f.startedAt) >= from && localDay(f.startedAt) <= today);
  const study = usualTime(focus.map((f) => minutesOf(new Date(f.startedAt))));
  if (study) out.push({ key: 'estudo', ...study, far: farBlock(d, study.at, (l) => l === 'estudos') });
  return out;
}

export function timeFacts(d: AppData, today: string): LearnedFact[] {
  const from = learnFrom(d.profile, today);
  const out = usualTimes(d, today).map((t): LearnedFact => ({
    id: `hora:${t.key}`,
    kind: 'horarios',
    text: `Costuma ${t.key === 'estudo' ? 'estudar' : DOING[t.key]} por volta ${ofHour(t.at)}`,
    from: `${t.hits} de ${t.total} ${t.key === 'estudo' ? 'sessões de Foco' : 'vezes'}${t.far ? ` · na rotina está ${t.far.start}` : ''}`,
  }));
  const nights = Object.entries(d.health.sleep).filter(([day]) => day >= from && day <= today);
  const bed = usualTime(nights.map(([, e]) => toMin(e.bed)));
  if (bed) {
    const told = Math.abs(gap(toMin(d.profile.sleep), bed.at)) > 30 ? ` · no perfil está ${d.profile.sleep}` : '';
    out.push({ id: 'hora:dormir', kind: 'horarios', text: `Costuma dormir por volta ${ofHour(bed.at)}`, from: `${bed.hits} de ${bed.total} noites${told}` });
  }
  return out;
}

// ---------- O que mais faz e o que fica para trás ----------

/** Dias programados e feitos de um hábito. Pausa, dia livre e dia no automático ficam fora. */
function habitDays(h: Habit, days: string[], today: string): { done: number; total: number } {
  const start = startOf(h);
  const checks = new Set(h.checks);
  let done = 0;
  let total = 0;
  for (const day of days) {
    if (day < start || !isScheduled(h, day) || isAuto(h, day)) continue;
    if (day === today && !checks.has(day)) continue;
    total++;
    if (checks.has(day)) done++;
  }
  return { done, total };
}
const daysDone = (x: { done: number; total: number }) => `Feito em ${x.done} de ${x.total} dias`;

function habitRates(d: AppData, days: string[], today: string) {
  return d.habits
    .filter((h) => h.kind !== 'abandonar' && !isArchived(h, today) && !isPaused(h, today) && !isAuto(h, today))
    .map((h) => ({ h, ...habitDays(h, days, today) }))
    .filter((x) => x.total >= HABIT_MIN);
}

export function mostFacts(d: AppData, today: string): LearnedFact[] {
  const from = learnFrom(d.profile, today);
  const out: LearnedFact[] = [];
  const [firm] = habitRates(d, daysFrom(from, today), today).filter((x) => x.done / x.total >= FIRM).sort((a, b) => b.done / b.total - a.done / a.total || b.total - a.total);
  if (firm) out.push({ id: `firme:${firm.h.id}`, kind: 'mais', text: `${firm.h.name} é o seu hábito mais firme`, from: daysDone(firm) });
  const by = new Map<string, { n: number; titles: Map<string, number> }>();
  for (const s of d.sessions) {
    if (s.date < from || s.date > today) continue;
    const key = practiceKey(s.type, s.sub);
    const x = by.get(key) ?? { n: 0, titles: new Map<string, number>() };
    x.n++;
    x.titles.set(s.title, (x.titles.get(s.title) ?? 0) + 1);
    by.set(key, x);
  }
  const [top, next] = [...by].sort((a, b) => b[1].n - a[1].n);
  // Empate não tem "a que mais faz".
  if (top && top[1].n >= TIME_MIN && top[1].n > (next?.[1].n ?? 0)) {
    const [title] = [...top[1].titles].sort((a, b) => b[1] - a[1])[0];
    out.push({ id: `faz:${top[0]}`, kind: 'mais', text: `${title} é a prática que você mais faz`, from: `${top[1].n} vezes ${periodText(from, today)}` });
  }
  return out;
}

export const ON_DAY = ['no domingo', 'na segunda', 'na terça', 'na quarta', 'na quinta', 'na sexta', 'no sábado'];
export const DAYS = ['domingos', 'segundas', 'terças', 'quartas', 'quintas', 'sextas', 'sábados'];

/** Blocos marcados "Pulei" (só com marca vira conta; bloco de hábito fica com o hábito). No máximo 2. */
function skippedBlocks(d: AppData, days: string[], today: string): LearnedFact[] {
  const r = d.rotinas;
  // Bloco que mudou de horário por uma sugestão ("<id>><dia>"): só conta o que veio depois.
  const changed = new Map(r.tips.filter((x) => x.includes('>')).map((x) => x.split('>') as [string, string]));
  const by = new Map<string, { name: string; skipped: number[]; total: number[] }>();
  for (const day of days) {
    const marks = r.marks[day] ?? {};
    const wd = weekday(day);
    for (const b of blocksFor(r, day)) {
      if (isFreeBlock(b) || isExtraPiece(b.id) || isOptional(r, day, b) || b.link.startsWith('habito:') || day <= (changed.get(b.id) ?? '')) continue;
      const m = marks[b.id];
      if (day === today && !m) continue;
      // Pelo nome: "Estudos" pode morar em mais de um modelo de dia.
      const key = b.name.trim().toLowerCase();
      const x = by.get(key) ?? { name: b.name.trim(), skipped: Array(7).fill(0), total: Array(7).fill(0) };
      x.total[wd]++;
      if (m === 'pulei') x.skipped[wd]++;
      by.set(key, x);
    }
  }
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  const out: { fact: LearnedFact; n: number }[] = [];
  for (const [key, x] of by) {
    const [skipped, total] = [sum(x.skipped), sum(x.total)];
    const oneDay = x.total.filter((n) => n > 0).length === 1;
    if (!oneDay && skipped >= SKIP_MIN && skipped / total >= 0.5) {
      out.push({ n: skipped, fact: { id: `pula:${key}`, kind: 'falta', text: `Você costuma pular ${x.name}`, from: `${skipped} de ${total} dias` } });
      continue;
    }
    const [wd] = [0, 1, 2, 3, 4, 5, 6].filter((i) => x.skipped[i] >= SKIP_MIN && x.skipped[i] / x.total[i] >= 0.6).sort((a, b) => x.skipped[b] - x.skipped[a]);
    if (wd !== undefined) out.push({ n: x.skipped[wd], fact: { id: `pula:${key}:${wd}`, kind: 'falta', text: `Você costuma pular ${x.name} ${ON_DAY[wd]}`, from: `${x.skipped[wd]} de ${x.total[wd]} ${DAYS[wd]}` } });
  }
  return out.sort((a, b) => b.n - a.n).slice(0, 2).map((x) => x.fact);
}

export function behindFacts(d: AppData, today: string): LearnedFact[] {
  const days = daysFrom(learnFrom(d.profile, today), today);
  const late = habitRates(d, days, today).filter((x) => x.done / x.total <= FORGOT).sort((a, b) => a.done / a.total - b.done / b.total || b.total - a.total).slice(0, 2);
  return [...skippedBlocks(d, days, today), ...late.map((x): LearnedFact => ({ id: `depois:${x.h.id}`, kind: 'falta', text: `${x.h.name} quase sempre fica para depois`, from: daysDone(x) }))];
}

// ---------- Humor por atividade ----------

const dec = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** As 2 atividades que mais mudam o humor do dia (média dos dias com e dos dias sem). */
export function moodFacts(d: AppData, today: string): LearnedFact[] {
  const from = learnFrom(d.profile, today);
  const days = daysFrom(from, today).filter((day) => d.moods[day]);
  const did = (...types: PracticeType[]) => {
    const on = new Set(d.sessions.filter((s) => types.includes(s.type)).map((s) => s.date));
    return (day: string) => on.has(day);
  };
  const study = new Set([...studyFocus(d.study.focus)].filter(([, per]) => [...per.values()].reduce((a, b) => a + b, 0) >= MIN_STUDY).map(([day]) => day));
  /** `on` = teve a atividade; `counts` = dia que serve de comparação. */
  const acts: { id: string; name: string; on: (day: string) => boolean; counts?: (day: string) => boolean }[] = [
    { id: 'treino', name: 'treino', on: did('treino') },
    { id: 'caminhada', name: 'caminhada', on: did('caminhada') },
    { id: 'mente', name: 'meditação ou respiração', on: did('meditacao', 'respiracao') },
    { id: 'corpo', name: 'alongamento ou yoga', on: did('alongamento', 'yoga') },
    { id: 'estudo', name: 'estudo no Foco', on: (day) => study.has(day) },
    // Hábito ligado a uma prática já conta acima. Os outros só se comparam com os dias em que estavam programados.
    ...d.habits.filter((h) => h.kind !== 'abandonar' && !h.link && !isArchived(h, today)).map((h) => {
      const checks = new Set(h.checks);
      const start = startOf(h);
      return { id: `habito:${h.id}`, name: `"${h.name}"`, on: (day: string) => checks.has(day), counts: (day: string) => day >= start && isScheduled(h, day) && !isAuto(h, day) };
    }),
  ];
  const avg = (xs: string[]) => xs.reduce((s, day) => s + d.moods[day].v, 0) / xs.length;
  return acts
    .flatMap((a) => {
      const yes = days.filter(a.on);
      // Hoje ainda dá tempo de fazer: não conta como dia sem.
      const no = days.filter((day) => day !== today && !a.on(day) && (a.counts?.(day) ?? true));
      if (yes.length < MOOD_MIN || no.length < MOOD_MIN) return [];
      const [y, n] = [avg(yes), avg(no)];
      if (Math.abs(y - n) < MOOD_DIFF) return [];
      const fact: LearnedFact = { id: `humor:${a.id}`, kind: 'humor', text: `Nos dias com ${a.name}, seu humor é ${y > n ? 'melhor' : 'mais baixo'}`, from: `Média ${dec(y)} com e ${dec(n)} sem, ${periodText(from, today)}` };
      return [{ fact, diff: Math.abs(y - n) }];
    })
    .sort((a, b) => b.diff - a.diff)
    .slice(0, 2)
    .map((x) => x.fact);
}
