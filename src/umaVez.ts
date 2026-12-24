/**
 * E79: marcar uma vez só. O que foi registrado num lugar vale nos outros, venha o toque de onde vier
 * (Início, sino, Rotinas, Corpo e mente, Jornada): a gravação dos dados (`store.tsx`) passa por aqui.
 * - Hábito marcado conclui o bloco dele na rotina; desmarcado, reabre. Bater a meta de água entra aqui (o número mora no hábito).
 * - Hábito, bloco e "Já treinei" ligados a Treino são o mesmo treino: contam 1 na semana e desfazem juntos.
 * - "Vou dormir" (ou registrar a noite) conclui o bloco do sono; Feito no bloco, à noite, grava a hora de deitar.
 * - Dieta do dia e hora de deitar marcam os hábitos ligados a elas (`saudeHabitos.ts`).
 * - Foco, tópico concluído e horário da Semana marcam o bloco Estudos e o hábito de estudar (`estudosDia.ts`), e uns aos outros (`cronograma.ts`).
 * - Combinado de reunião e a tarefa que veio dele andam juntos (`veioDe.ts`).
 * - Noite fora do normal e treino marcam as fichas Sono e Exercício do Humor do dia (`mood.ts`).
 * O que foi feito de verdade (treino pela ficha, noite registrada, água bebida) nunca é apagado por um Desfazer.
 */
import type { AppData, Habit, RoutineBlock } from './types.ts';
import { syncSlots } from './cronograma.ts';
import { STUDY_LINK, studyBlockOff, studyHabitOff, studyHabitOn, syncStudyDay } from './estudosDia.ts';
import { isQuantity } from './habits.ts';
import { syncAutoTags } from './mood.ts';
import { linkMatches, markLinked, markTrained, undoPractice } from './practices.ts';
import { blocksFor, followBlock, habitBlocks, isExtraPiece, markKey, markOf, practiceBlocks, setMarks, toMin, type DayBlock } from './rotinas.ts';
import { cancelNight, goToBed, openNight, wakeDayOpen } from './saude.ts';
import { syncHealthHabits } from './saudeHabitos.ts';
import { addDays, nowTime, todayISO } from './utils.ts';
import { syncMeetingTodos } from './veioDe.ts';

export interface Clock {
  today: string;
  now: string;
}

const isDone = (d: AppData, day: string, b: RoutineBlock) => markOf(d.rotinas, day, b.id) === 'feito';
const linkParts = (link: string): [string, string] => [link.split(':')[0], link.split(':')[1] ?? ''];

// ---------- Hábito → bloco (e treino) ----------

function habitOn(d: AppData, h: Habit, day: string): AppData {
  let next = d;
  const mine = habitBlocks(d.rotinas, h.id, day);
  // Dois blocos do mesmo hábito e um já feito: o toque veio dele, os outros continuam esperando a hora deles.
  if (isQuantity(h) || !mine.some((b) => isDone(d, day, b))) {
    const open = mine.filter((b) => !isDone(d, day, b));
    if (open.length) next = setMarks(day, open, 'feito', true)(next);
  }
  if (!h.link) return next;
  if (h.link === STUDY_LINK) return studyHabitOn(next, day);
  const [type, sub] = linkParts(h.link);
  const blocks = practiceBlocks(next.rotinas, type, sub, day);
  if (blocks.length && !blocks.some((b) => isDone(next, day, b))) next = setMarks(day, blocks, 'feito', true)(next);
  return type === 'treino' ? markTrained(day, sub)(next) : next;
}

function habitOff(d: AppData, h: Habit, day: string): AppData {
  let next = d;
  const mine = habitBlocks(d.rotinas, h.id, day).filter((b) => isDone(d, day, b));
  // Água repartida em vários blocos: só reabrem os que a meta concluiu, não os marcados um a um.
  const back = isQuantity(h) && habitBlocks(d.rotinas, h.id, day).length > 1 ? mine.filter((b) => d.rotinas.auto[day]?.includes(markKey(b.id))) : mine;
  if (back.length) next = setMarks(day, back, undefined)(next);
  if (!h.link) return next;
  if (h.link === STUDY_LINK) return studyHabitOff(next, day);
  const [type, sub] = linkParts(h.link);
  const other = next.habits.some((x) => x.id !== h.id && x.kind !== 'abandonar' && x.checks.includes(day) && linkMatches(x.link, type, sub));
  return other ? next : undoPractice(type, sub, day)(next);
}

// ---------- Sono ----------

const NOON = 12 * 60;
/** Bloco de sono da noite (o cochilo da tarde fica de fora). */
function isNight(b: RoutineBlock): boolean {
  if (b.link !== 'sono') return false;
  if (b.flex === 'quando') return true;
  const s = toMin(b.start);
  const length = (toMin(b.end) - s + 1440) % 1440;
  return s >= 18 * 60 || s < 5 * 60 || length >= 180;
}
/** O dia em que se acorda da noite deste bloco (é o dia em que o sono fica guardado). */
const wakeDayOf = (b: RoutineBlock, day: string) => (b.flex === 'quando' || toMin(b.start) >= NOON ? addDays(day, 1) : day);

/** Conclui (ou reabre) os blocos do sono da noite que termina em `wake`. Bloco pulado continua pulado. */
function nightBlocks(d: AppData, wake: string, on: boolean): AppData {
  let next = d;
  for (const day of [addDays(wake, -1), wake]) {
    const mine = blocksFor(d.rotinas, day).filter((b) => !isExtraPiece(b.id) && isNight(b) && wakeDayOf(b, day) === wake);
    const change = mine.filter((b) => (on ? !markOf(d.rotinas, day, b.id) : isDone(d, day, b)));
    if (change.length) next = setMarks(day, change, on ? 'feito' : undefined)(next);
  }
  return next;
}

// ---------- Bloco → resto ----------

function blockOn(d: AppData, b: DayBlock, day: string, { today, now }: Clock): AppData {
  // Também quando o bloco foi concluído pelas tarefas dele na Agenda.
  if (b.link.startsWith('habito:')) return followBlock(day, b, true)(d);
  if (b.link.startsWith('pratica:')) {
    const [type, sub] = linkParts(b.link.slice(8));
    const next = followBlock(day, b, true)(d);
    return type === 'treino' ? markTrained(day, sub)(next) : next;
  }
  if (b.link === STUDY_LINK) return markLinked(STUDY_LINK, '', day)(d);
  if (!isNight(b) || day !== today || openNight(d, today)) return d;
  const wake = wakeDayOf(b, day);
  if (d.health.sleep[wake]) return d;
  const hour = Number(now.slice(0, 2));
  const inBed = wake === today ? hour < 4 : hour >= 18;
  return inBed ? goToBed(today, now)(d) : d;
}

function blockOff(d: AppData, b: DayBlock, day: string): AppData {
  if (b.link.startsWith('habito:')) return followBlock(day, b, false)(d);
  if (b.link.startsWith('pratica:')) {
    const [type, sub] = linkParts(b.link.slice(8));
    return practiceBlocks(d.rotinas, type, sub, day).some((x) => isDone(d, day, x)) ? d : undoPractice(type, sub, day)(d);
  }
  if (b.link === STUDY_LINK) return studyBlockOff(d, day);
  const open = d.health.sleepOpen;
  return isNight(b) && open && wakeDayOpen(open) === wakeDayOf(b, day) ? cancelNight()(d) : d;
}

// ---------- Juntando ----------

/** Um passo: olha o que mudou de `prev` para `next` e leva para os outros lugares. */
function step(prev: AppData, next: AppData, clock: Clock): AppData {
  let d = syncAutoTags(prev, syncHealthHabits(prev, syncMeetingTodos(prev, next)));
  if (prev.study !== next.study) {
    const study = syncSlots(prev.study, next.study);
    if (study !== next.study) d = { ...d, study };
    d = syncStudyDay(prev, d, clock);
  }
  if (prev.habits !== next.habits) {
    const old = new Map(prev.habits.map((h) => [h.id, h]));
    for (const h of next.habits) {
      const o = old.get(h.id);
      if (!o || o.checks === h.checks || h.kind === 'abandonar') continue;
      const a = new Set(o.checks);
      const b = new Set(h.checks);
      for (const day of b) if (!a.has(day)) d = habitOn(d, h, day);
      for (const day of a) if (!b.has(day)) d = habitOff(d, h, day);
    }
  }
  const ma = prev.rotinas.marks;
  const mb = next.rotinas.marks;
  if (ma !== mb) {
    for (const day of new Set([...Object.keys(ma), ...Object.keys(mb)])) {
      if (ma[day] === mb[day]) continue;
      // Só blocos que ainda existem no dia: excluir um modelo não desmarca nada.
      for (const b of blocksFor(next.rotinas, day)) {
        if (isExtraPiece(b.id)) continue;
        const was = ma[day]?.[b.id] === 'feito';
        const on = mb[day]?.[b.id] === 'feito';
        if (on && !was) d = blockOn(d, b, day, clock);
        else if (was && !on) d = blockOff(d, b, day);
      }
    }
  }
  const ha = prev.health;
  const hb = next.health;
  if (ha.sleepOpen !== hb.sleepOpen) {
    if (hb.sleepOpen && hb.sleepOpen.date !== ha.sleepOpen?.date) d = nightBlocks(d, wakeDayOpen(hb.sleepOpen), true);
    // Cancelou a noite (acordar também fecha a noite, mas guarda o sono).
    else if (ha.sleepOpen && !hb.sleepOpen && ha.sleep === hb.sleep) d = nightBlocks(d, wakeDayOpen(ha.sleepOpen), false);
  }
  if (ha.sleep !== hb.sleep) {
    for (const day of Object.keys(hb.sleep)) if (!ha.sleep[day]) d = nightBlocks(d, day, true);
    for (const day of Object.keys(ha.sleep)) if (!hb.sleep[day]) d = nightBlocks(d, day, false);
  }
  return d;
}

/** Leva cada registro para os lugares ligados a ele. Sem nada a ligar, devolve o próprio `next`. */
export function settle(prev: AppData, next: AppData, clock: Clock = { today: todayISO(), now: nowTime() }): AppData {
  let a = prev;
  let b = next;
  // Uma ligação puxa a outra (bloco → hábito → treino); poucos passos bastam.
  for (let i = 0; i < 5; i++) {
    const c = step(a, b, clock);
    if (c === b) break;
    a = b;
    b = c;
  }
  return b;
}
