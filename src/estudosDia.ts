/**
 * E79, sessão 8: estudou, está marcado. O que se faz em Estudos conclui o bloco **Estudos** da rotina e o hábito
 * com **Prática ligada: Estudos** daquele dia. A gravação (`umaVez.ts`) passa por aqui.
 * Vale como estudo: 10 minutos ou mais de Foco, tópico concluído ou estudo livre marcado na Semana.
 * O caminho contrário não existe: marcar o bloco ou o hábito não conclui tópico nem horário.
 */
import type { AppData, StudyData } from './types.ts';
import { isStudyFocus, localDay, MIN_STUDY } from './foco.ts';
import { linkMatches, markLinked } from './practices.ts';
import { blocksFor, isExtraPiece, markKey, markOf, setMarks, toMin, type DayBlock } from './rotinas.ts';
import { isQuantity } from './habits.ts';

export const STUDY_LINK = 'estudos';

/** Os estudos de cada dia (dia → o que foi feito). */
export function studyActs(s: Pick<StudyData, 'focus' | 'cycles' | 'schedule'>): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  const add = (day: string, id: string) => out.set(day, (out.get(day) ?? new Set<string>()).add(id));
  const total = new Map<string, number>();
  for (const f of s.focus) {
    if (!isStudyFocus(f)) continue;
    const day = localDay(f.startedAt);
    total.set(day, (total.get(day) ?? 0) + f.minutes);
    if (f.minutes >= MIN_STUDY) add(day, `foco:${f.id}`);
  }
  // Sessões curtas que juntas passam do mínimo.
  for (const [day, m] of total) if (m >= MIN_STUDY) add(day, 'foco');
  for (const c of s.cycles) for (const t of c.topics) if (t.status === 'feito' && t.doneAt) add(t.doneAt.slice(0, 10), `topico:${c.id}:${t.id}`);
  const cycles = new Set(s.cycles.map((c) => c.id));
  // Horário de tópico conta pelo dia em que ele foi concluído (acima); o livre, pelo dia marcado.
  for (const x of s.schedule.slots) if (x.done && !x.byFocus && !(x.topicId && x.cycleId && cycles.has(x.cycleId))) add(x.date, `horario:${x.id}`);
  return out;
}

export const studiedOn = (d: Pick<AppData, 'study'>, day: string): boolean => studyActs(d.study).has(day);

const isDone = (d: AppData, day: string, b: DayBlock) => markOf(d.rotinas, day, b.id) === 'feito';
/** Blocos do dia ligados a Estudos. */
export const studyBlocks = (d: Pick<AppData, 'rotinas'>, day: string): DayBlock[] => blocksFor(d.rotinas, day).filter((b) => b.link === STUDY_LINK && !isExtraPiece(b.id));

const uncheck = (d: AppData, day: string): AppData =>
  d.habits.some((h) => h.checks.includes(day) && linkMatches(h.link, STUDY_LINK, '') && h.kind !== 'abandonar' && !isQuantity(h))
    ? { ...d, habits: d.habits.map((h) => (h.kind !== 'abandonar' && !isQuantity(h) && h.checks.includes(day) && linkMatches(h.link, STUDY_LINK, '') ? { ...h, checks: h.checks.filter((c) => c !== day) } : h)) }
    : d;

/**
 * Estudou no dia: marca o hábito e o bloco. Com mais de um bloco de Estudos no dia, só os que já começaram
 * (o da noite continua esperando a hora dele). Pulei e depois estudou: fica feito, como no hábito. Sem XP de novo pelo bloco (`auto`).
 */
function studied(d: AppData, day: string, today: string, now: string): AppData {
  const next = markLinked(STUDY_LINK, '', day)(d);
  const blocks = studyBlocks(next, day);
  const open = blocks.filter((b) => !isDone(next, day, b));
  const started = day < today ? open : open.filter((b) => toMin(b.start) <= toMin(now));
  const waiting = started.filter((b) => !markOf(next.rotinas, day, b.id));
  const mine = waiting.length ? waiting : blocks.some((b) => isDone(next, day, b)) ? [] : started.length ? started : open.slice(0, 1);
  return mine.length ? setMarks(day, mine, 'feito', true)(next) : next;
}

/** Não sobrou estudo no dia (desfez, ou apagou a sessão): sai só o que o estudo marcou. Bloco marcado à mão fica, e o hábito com ele. */
function undone(d: AppData, day: string): AppData {
  const done = studyBlocks(d, day).filter((b) => isDone(d, day, b));
  const auto = done.filter((b) => d.rotinas.auto[day]?.includes(markKey(b.id)));
  const next = auto.length ? setMarks(day, auto, undefined)(d) : d;
  return auto.length < done.length ? next : uncheck(next, day);
}

/** Leva o que mudou em Estudos para a rotina e os hábitos. Sem mudança, devolve o próprio `next`. */
export function syncStudyDay(prev: AppData, next: AppData, clock: { today: string; now: string }): AppData {
  const a = prev.study;
  const b = next.study;
  if (a === b || (a.focus === b.focus && a.cycles === b.cycles && a.schedule.slots === b.schedule.slots)) return next;
  const before = studyActs(a);
  const after = studyActs(b);
  let d = next;
  for (const day of new Set([...before.keys(), ...after.keys()])) {
    if (day > clock.today) continue;
    const had = before.get(day);
    const has = after.get(day);
    if (has && [...has].some((x) => !had?.has(x))) d = studied(d, day, clock.today, clock.now);
    else if (had && !has) d = undone(d, day);
  }
  return d;
}

// ---------- O hábito e o bloco entre si ----------

/** Hábito de estudar marcado à mão conclui os blocos de Estudos do dia (se nenhum estava feito). */
export function studyHabitOn(d: AppData, day: string): AppData {
  const blocks = studyBlocks(d, day);
  return blocks.length && !blocks.some((b) => isDone(d, day, b)) ? setMarks(day, blocks, 'feito', true)(d) : d;
}

/** Desmarcado: os blocos reabrem, a não ser que tenha estudado de verdade no dia ou que outro hábito ligado siga marcado. */
export function studyHabitOff(d: AppData, day: string): AppData {
  if (studiedOn(d, day) || d.habits.some((h) => h.kind !== 'abandonar' && h.checks.includes(day) && linkMatches(h.link, STUDY_LINK, ''))) return d;
  const done = studyBlocks(d, day).filter((b) => isDone(d, day, b));
  return done.length ? setMarks(day, done, undefined)(d) : d;
}

/** Bloco de Estudos reaberto: o hábito sai junto, se não houver estudo de verdade nem outro bloco feito no dia. */
export function studyBlockOff(d: AppData, day: string): AppData {
  return studiedOn(d, day) || studyBlocks(d, day).some((b) => isDone(d, day, b)) ? d : uncheck(d, day);
}
