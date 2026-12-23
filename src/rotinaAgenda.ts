/**
 * N21B.1 (parte 1 do M74): Rotinas preenchem a Agenda.
 * Cada bloco escolhe o que gera: nada (padrão), tarefa (com subtarefas) ou compromisso (só com horário).
 * - Dia a dia: só o dia de hoje ganha tarefas e compromissos, do jeito que o dia está (modelo, noite, empurrado, ajustado).
 * - Pulei o bloco, pulei o dia ou trocou o modelo: as tarefas abertas e o compromisso de hoje saem; as feitas ficam.
 * - Tarefas abertas de dias que já passaram saem (sem culpa); as feitas ficam no histórico.
 * - Apagou na Agenda: não volta no mesmo dia (`rotinas.made`).
 * - Feito vale nos dois lugares: todas as tarefas do bloco feitas = bloco feito; reabriu uma = bloco volta a "ainda não".
 *   (Marcar o bloco feito em Rotinas marca as tarefas: `markBlock`.)
 */
import type { AppData, CalendarEvent, RoutineBlock, Task } from './types.ts';
import { blocksFor, markKey, TASK_ORIGIN } from './rotinas.ts';

/** Começo do id dos compromissos criados pelos blocos: 'rot-ev-<dia>-<bloco>'. */
export const EVENT_PREFIX = 'rot-ev-';

/** O compromisso pede horário: bloco "Quando der" não gera compromisso. */
export const canEvent = (b: RoutineBlock): boolean => b.flex !== 'quando';

/** O que o bloco gera, em texto curto ('' = nada). */
export function genLabel(b: RoutineBlock): string {
  if (b.gen === 'tarefa') return b.subs?.length ? `${b.subs.length} tarefas na Agenda` : 'Tarefa na Agenda';
  if (b.gen === 'compromisso' && canEvent(b)) return 'Compromisso na Agenda';
  return '';
}

/** Gera algo na Agenda (para a seção Rotina do dia não repetir o mesmo bloco). */
export const generates = (b: RoutineBlock): boolean => !!genLabel(b);

interface Want {
  tasks: Task[];
  events: CalendarEvent[];
  /** chaves dos blocos que geram tarefas. */
  taskBlocks: Set<string>;
}

function wanted(d: AppData, day: string): Want {
  const r = d.rotinas;
  const seen = new Set<string>();
  const out: Want = { tasks: [], events: [], taskBlocks: new Set() };
  for (const b of blocksFor(r, day)) {
    const k = markKey(b.id);
    if (seen.has(k) || !generates(b)) continue;
    seen.add(k);
    if (r.marks[day]?.[k] === 'pulei') continue;
    if (b.gen === 'tarefa') {
      out.taskBlocks.add(k);
      const items = b.subs?.length ? b.subs : [b.name];
      items.forEach((title, i) =>
        out.tasks.push({ id: `rt-${day}-${k}-${i}`, title, notes: `Rotina: ${b.name}`, due: day, priority: 'media', tag: 'Rotina', done: false, createdAt: new Date().toISOString(), doneAt: null, origin: `${TASK_ORIGIN}${day}/${k}/${i}` }),
      );
    } else {
      out.events.push({ id: `${EVENT_PREFIX}${day}-${k}`, title: b.name, date: day, time: b.start, location: '', description: 'Bloco da rotina', remind: false, origin: 'rotinas' });
    }
  }
  return out;
}

const keyOfTask = (t: Task): string => `t:${t.origin!.slice(TASK_ORIGIN.length).split('/').slice(1).join('/')}`;
const keyOfEvent = (e: CalendarEvent, day: string): string => `e:${e.id.slice(`${EVENT_PREFIX}${day}-`.length)}`;

/**
 * Tarefa salva na janela de editar: guarda a ligação com o bloco da rotina (`origin`). Se o prazo foi para
 * outro dia (ou saiu), ela vira tarefa sua: com a ligação, sumiria sozinha na virada do dia.
 */
export function keepRoutineLink(t: Task): Task {
  if (!t.origin?.startsWith(TASK_ORIGIN) || t.due === t.origin.slice(TASK_ORIGIN.length, TASK_ORIGIN.length + 10)) return t;
  const { origin: _origin, ...own } = t;
  return own;
}

/** Deixa a Agenda de hoje igual à rotina (cria, ajusta e tira) e junta o feito. Sem mudança, devolve o mesmo objeto. */
export function syncRoutineAgenda(d: AppData, today: string): AppData {
  const r = d.rotinas;
  const w = wanted(d, today);
  const made = new Set(r.made[today] ?? []);
  const madeBefore = made.size;
  let changed = false;

  // Tarefas
  const wantT = new Map(w.tasks.map((t) => [t.origin!, t]));
  const tasks = d.tasks.flatMap((t) => {
    if (!t.origin?.startsWith(TASK_ORIGIN)) return [t];
    const day = t.origin.slice(TASK_ORIGIN.length, TASK_ORIGIN.length + 10);
    // Mudou de dia por qualquer caminho (Google Tarefas, outro aparelho…): é tarefa comum, não some.
    // Tem de ser aqui também: a junção de dois aparelhos (`mergeData`) devolve a ligação que um lado tirou.
    const own = keepRoutineLink(t);
    if (own !== t) {
      if (day === today) made.add(keyOfTask(t));
      changed = true;
      return [own];
    }
    if (day === today && wantT.has(t.origin)) {
      wantT.delete(t.origin);
      made.add(keyOfTask(t));
      return [t];
    }
    if (t.done || day > today) return [t];
    changed = true;
    return [];
  });
  for (const t of wantT.values()) {
    const k = keyOfTask(t);
    if (made.has(k)) continue;
    made.add(k);
    tasks.push(t);
    changed = true;
  }

  // Compromissos (só os de hoje mudam; os de outros dias ficam como estão)
  const wantE = new Map(w.events.map((e) => [e.id, e]));
  const todayPre = `${EVENT_PREFIX}${today}-`;
  const events = d.events.flatMap((e) => {
    if (!e.id.startsWith(todayPre)) return [e];
    const x = wantE.get(e.id);
    if (!x) {
      changed = true;
      return [];
    }
    wantE.delete(e.id);
    made.add(keyOfEvent(e, today));
    if (e.title === x.title && e.time === x.time) return [e];
    changed = true;
    return [{ ...e, title: x.title, time: x.time }];
  });
  for (const e of wantE.values()) {
    const k = keyOfEvent(e, today);
    if (made.has(k)) continue;
    made.add(k);
    events.push(e);
    changed = true;
  }

  // Feito nos dois lugares: as tarefas mandam (o bloco feito em Rotinas já marcou as tarefas).
  const dayMarks = { ...(r.marks[today] ?? {}) };
  let marksChanged = false;
  for (const k of w.taskBlocks) {
    const mine = tasks.filter((t) => t.origin?.startsWith(`${TASK_ORIGIN}${today}/${k}/`));
    if (!mine.length) continue;
    const all = mine.every((t) => t.done);
    if (all && dayMarks[k] !== 'feito') {
      dayMarks[k] = 'feito';
      marksChanged = true;
    } else if (!all && dayMarks[k] === 'feito') {
      delete dayMarks[k];
      marksChanged = true;
    }
  }

  const madeChanged = made.size !== madeBefore || Object.keys(r.made).some((day) => day !== today);
  if (!changed && !marksChanged && !madeChanged) return d;
  const marks = { ...r.marks };
  if (Object.keys(dayMarks).length) marks[today] = dayMarks;
  else delete marks[today];
  return {
    ...d,
    tasks: changed ? tasks : d.tasks,
    events: changed ? events : d.events,
    rotinas: { ...r, marks: marksChanged ? marks : r.marks, made: made.size ? { [today]: [...made] } : {} },
  };
}
