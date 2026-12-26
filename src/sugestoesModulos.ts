/**
 * M53.3: sugestões de Notas, Finanças e Hábitos. Regra pura, no mesmo formato das da rotina (`sugestoes.ts`):
 * no aparelho, sem internet e sem IA; nada muda sem a pessoa aceitar, e o aviso tem Desfazer.
 * Quem mostra é `src/modules/Sugestoes.tsx`: no Início (no máximo 2 por dia), dentro do módulo e no Perfil.
 */
import { categoryAverage, monthSpend, setBudget } from './budget.ts';
import { isFreeDay } from './diaLivre.ts';
import { entender, itemDeLista } from './falar.ts';
import { addExpense } from './finance.ts';
import { diffDays, isArchived, isAuto, isDone, isPaused, isScheduled, pauseHabit, startOf, weekday } from './habits.ts';
import { catalogFor, createListWithItems, findProduct, matchKey, newList, parseItemText } from './lists.ts';
import { linesOf, markBecame } from './notas.ts';
import { DAYS, ON_DAY } from './perfilUso.ts';
import { learnFrom, learnOn, snoozed, suggestOn } from './profile.ts';
import { isHidden } from './setup.ts';
import { routineSugs, type RoutineSug } from './sugestoes.ts';
import { acharData, acharRepeticao, semAcento } from './textoLivre.ts';
import type { AppData, Expense, Habit, Note, Profile, SuggestArea } from './types.ts';
import { addDays, addMonths, clampDay, dayOf, formatMoney, fromISO, monthKey, nowTime, todayISO, toISO, uid } from './utils.ts';

export type Sug = Omit<RoutineSug, 'kind'> & {
  area: SuggestArea;
  /** Tem dia marcado (AAAA-MM-DD): vem primeiro, porque passa do prazo. */
  date?: string;
};

const FULL = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const SHORT = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const monthName = (key: string) => MONTHS[Number(key.slice(5, 7)) - 1];
const dm = (day: string) => `${day.slice(8)}/${day.slice(5, 7)}`;
const the = (wd: number) => `${wd === 0 || wd === 6 ? 'o' : 'a'} ${FULL[wd]}`;
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trim()}…` : s);
const and = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} e ${xs[xs.length - 1]}` : (xs[0] ?? ''));
/** O que a pessoa pediu para esquecer não entra nas contas. */
const known = (d: AppData, day: string) => day >= d.profile.learn.since;

// ---------- Notas ----------

/** Só nota curta: num texto comprido, um dia solto no meio não é um compromisso. */
const NOTE_LINES = 4;
const NOTE_CHARS = 160;
/** O que já passou ("o jantar de sexta foi ótimo") não vira compromisso. */
const PAST = /\b(?:foi|fui|fomos|foram|era|estava|gostei|adorei)\b/;

const nameOf = (n: Note) => cut(n.title.trim() || linesOf(n.content)[0] || '', 40);
const noteDay = (n: Note, today: string) => {
  const day = toISO(new Date(n.updatedAt));
  return day === today ? 'de hoje' : day === addDays(today, -1) ? 'de ontem' : `de ${dm(day)}`;
};
const whenIs = (day: string, today: string) => {
  const n = diffDays(today, day);
  return n === 0 ? 'para hoje' : n === 1 ? 'para amanhã' : n < 7 ? ON_DAY[weekday(day)] : `em ${dm(day)}`;
};
/** "Dentista" → "dentista" no meio da frase; nome de pessoa e sigla ficam como estão. */
const inside = (d: AppData, s: string) => {
  const first = semAcento(s.split(/\s/)[0]);
  const keep = /^.[A-ZÀ-Ý]/.test(s) || d.people.some((p) => semAcento(p.name).split(/\s/)[0] === first);
  return keep ? s : s.charAt(0).toLowerCase() + s.slice(1);
};

function dateSug(d: AppData, n: Note, today: string, now: string): Sug | null {
  const title = n.title.trim();
  const lines = linesOf(n.content);
  const all = [title, ...lines].filter(Boolean);
  if (all.length > NOTE_LINES || all.join(' ').length > NOTE_CHARS || PAST.test(semAcento(all.join(' ')))) return null;
  // "Terça" é a terça depois do dia em que a nota foi escrita.
  const written = toISO(new Date(n.updatedAt));
  const dated = all.filter((l) => acharData(l, written));
  // Dois dias na mesma nota: não dá para saber qual é.
  if (dated.length !== 1 || acharRepeticao(dated[0], written)) return null;
  const line = dated[0];
  const inBody = !!title && line !== title;
  const e = entender(d, inBody ? `${title} ${line}` : line, written);
  if (e.tipo !== 'compromisso' && e.tipo !== 'tarefa') return null;
  // "Jantar" termina como verbo, mas é compromisso.
  const task = e.tipo === 'tarefa' && !/^jantar\b/.test(semAcento(e.title));
  const date = e.tipo === 'tarefa' ? e.due : e.date;
  const time = e.tipo === 'tarefa' ? '' : e.time;
  if (!date || date < today || (date === today && time && time <= now)) return null;
  const name = cut(inBody ? title : e.title, 80);
  if (name.replace(/[^\p{L}]/gu, '').length < 3) return null;
  // Já está na Agenda, feito à mão.
  const same = (t: string, day: string | null) => day === date && matchKey(t) === matchKey(name);
  if (d.events.some((x) => same(x.title, x.date)) || d.tasks.some((x) => same(x.title, x.due))) return null;
  const body = title ? n.content.trim() : lines.filter((l) => l !== line).join('\n');
  const place = e.tipo === 'compromisso' ? e.location : '';
  const day = `${SHORT[weekday(date)]} ${dm(date)}`;
  const after = task ? `${cut(name, 40)}, até ${day}` : `${cut(name, 40)}, ${day}${time ? ` às ${time}` : ''}${place ? ` · ${place}` : ''}`;
  return {
    id: `nota:${n.id}`,
    area: 'notas',
    date,
    icon: task ? 'tasks' : 'calendar',
    title: task ? `Pôr "${cut(name, 40)}" nas tarefas` : `Marcar ${inside(d, cut(name, 40))} ${whenIs(date, today)}`,
    why: `Está na nota **"${nameOf(n)}"**, ${noteDay(n, today)}.`,
    where: task ? 'Agenda · Tarefas' : 'Agenda',
    before: '',
    after,
    label: 'Pôr na Agenda',
    done: ['Está na Agenda', `${after}. A nota foi para Arquivados.`],
    apply: (x) => {
      if (!x.notes.some((y) => y.id === n.id && !y.became)) return x;
      const [id, stamp] = [uid(), new Date().toISOString()];
      const made = task
        ? { ...x, tasks: [{ id, title: name, notes: body, due: date, priority: 'media' as const, tag: '', done: false, createdAt: stamp, doneAt: null }, ...x.tasks] }
        : { ...x, events: [...x.events, { id, title: name, date, time, location: place, description: body }] };
      return markBecame(made, n.id, task ? 'tarefa' : 'compromisso', id, stamp);
    },
  };
}

/** Itens para dizer que a nota é uma lista de compras, e a parte deles que precisa ser de mercado. */
const LIST_MIN = 3;
const LIST_SHARE = 0.6;
const HEADER = /:$|\b(?:compras?|comprar|lista|mercado|supermercado|feira|hortifruti)\b/;
const RECIPE = /\b(?:receita|ingredientes?|modo de|preparo)\b/;

const ofMarket = (d: AppData, item: string, market: Set<string>) => {
  const { text } = parseItemText(itemDeLista(item));
  const own = findProduct(d, text);
  return own ? market.has(own.categoryId) : !!(catalogFor(text) ?? (text.length > 2 ? catalogFor(text.split(/\s+/)[0]) : undefined));
};

function listSug(d: AppData, n: Note): Sug | null {
  const cat = d.listCategories.find((c) => c.kind === 'mercado');
  if (!cat || RECIPE.test(semAcento(`${n.title} ${n.content}`))) return null;
  const market = new Set(d.listCategories.filter((c) => c.kind === 'mercado').map((c) => c.id));
  // Item já marcado na nota não volta para a lista.
  let items = linesOf(n.content.split('\n').filter((l) => !/^\s*\[x\]/i.test(l)).join('\n'));
  let name = n.title.trim();
  if (!name && items.length > 1 && HEADER.test(semAcento(items[0])) && !ofMarket(d, items[0], market)) {
    name = items[0].replace(/\s*:$/, '');
    items = items.slice(1);
  }
  if (items.length === 1) items = items[0].split(/\s*[,;]\s*(?:e\s+)?|\s+e\s+/).map((x) => x.trim()).filter(Boolean);
  name = cut(name || 'Compras', 40);
  if (items.length < LIST_MIN || items.some((x) => x.length > 40)) return null;
  const hits = items.filter((x) => ofMarket(d, x, market)).length;
  if (hits < LIST_MIN || hits / items.length < LIST_SHARE) return null;
  return {
    id: `nota:${n.id}`,
    area: 'notas',
    icon: 'cart',
    title: `Levar "${name}" para Listas`,
    why: `A nota tem **${items.length} itens**, ${hits === items.length ? 'todos de mercado' : `e ${hits} são de mercado`}.`,
    where: `Listas · ${cat.name}`,
    before: '',
    after: `${name}, com ${items.length} itens`,
    label: 'Levar para Listas',
    done: ['Está em Listas', `${name}, com ${items.length} itens. A nota foi para Arquivados.`],
    apply: (x) => {
      if (!x.notes.some((y) => y.id === n.id && !y.became)) return x;
      const list = newList(name, cat.id);
      return markBecame(createListWithItems(list, items.map(itemDeLista))(x), n.id, 'lista', list.id, new Date().toISOString());
    },
  };
}

export function noteSugs(d: AppData, today: string = todayISO(), now: string = nowTime()): Sug[] {
  if (!suggestOn(d.profile, 'notas') || isHidden(d, 'arquivo')) return [];
  const agenda = !isHidden(d, 'agenda');
  const out = d.notes
    // Com lembrete, ela já está na Agenda.
    .filter((n) => n.kind === 'nota' && !n.archived && !n.became && !n.remindAt)
    .flatMap((n) => (agenda ? dateSug(d, n, today, now) : null) ?? listSug(d, n) ?? [])
    .filter((s) => !snoozed(d.profile, s.id, today));
  return [...out.filter((s) => s.date).sort((a, b) => a.date!.localeCompare(b.date!)), ...out.filter((s) => !s.date)];
}

// ---------- Finanças ----------

/** Dias de diferença entre um mês e outro, e o quanto o valor pode mudar. */
const DAY_SLACK = 6;
const SAME_VALUE = 1.15;
const boughtOn = (e: Expense) => e.purchaseDate ?? e.dueDate;

function fixedSugs(d: AppData, today: string): Sug[] {
  const by = new Map<string, Expense[]>();
  for (const e of d.expenses) {
    const key = matchKey(e.description);
    if (key) by.set(key, [...(by.get(key) ?? []), e]);
  }
  const out: { amount: number; s: Sug }[] = [];
  for (const [key, list] of by) {
    const last = [...list].sort((a, b) => boughtOn(a).localeCompare(boughtOn(b))).at(-1)!;
    const month = monthKey(boughtOn(last));
    // Já é conta fixa ou parcela, ou o próximo já está lançado.
    if (boughtOn(last) > today || month < addMonths(monthKey(today), -1)) continue;
    if (d.series.some((s) => matchKey(s.description) === key && (s.kind === 'fixa' ? s.count === null : list.some((e) => e.seriesId === s.id && boughtOn(e) >= addDays(today, -92))))) continue;
    // Uma vez em cada um dos 3 últimos meses. Mais de uma é compra do dia a dia.
    const three = [0, 1, 2].map((i) => list.filter((e) => monthKey(boughtOn(e)) === addMonths(month, -i)));
    if (three.some((x) => x.length !== 1 || x[0].kind !== 'avulsa' || x[0].method === 'vale' || x[0].voucherId || !known(d, boughtOn(x[0])))) continue;
    const days = three.map(([e]) => dayOf(boughtOn(e))).sort((a, b) => a - b);
    const values = three.map(([e]) => e.amount).sort((a, b) => a - b);
    if (days[2] - days[0] > DAY_SLACK || values[0] <= 0 || values[2] / values[0] > SAME_VALUE) continue;
    const day = days[1];
    const next = addMonths(month, 1);
    const start = clampDay(next, day);
    if (start < today) continue;
    const card = last.cardId ? d.cards.find((c) => c.id === last.cardId) : undefined;
    if (last.cardId && !card) continue;
    const name = last.description.trim();
    const text = `${name}, ${formatMoney(last.amount)} todo dia ${day}`;
    out.push({ amount: last.amount, s: {
      id: `fixa:${key}`,
      area: 'financas',
      icon: 'repeat',
      title: `${cut(name, 40)} vira conta fixa`,
      why: `Você lançou em **3 meses seguidos**, ${days[0] === days[2] ? `sempre no dia **${day}**` : `perto do dia **${day}**`} e com ${values[0] === values[2] ? 'o mesmo valor' : 'quase o mesmo valor'}.`,
      where: `Contas fixas · a partir de ${monthName(next)}`,
      before: '',
      after: `${text}${card ? `, no ${card.name}` : ''}`,
      label: 'Virar conta fixa',
      done: ['Conta fixa criada', `${text}, a partir de ${monthName(next)}.`],
      apply: (x) => addExpense(x, { kind: 'fixa', description: name, categoryId: last.categoryId, method: last.method, cardId: last.cardId, date: start, amounts: [last.amount], paidAt: null, accountId: last.accountId ?? null }, today),
    } });
  }
  return out.sort((a, b) => b.amount - a.amount).map((x) => x.s);
}

/** Acima do normal: um quarto a mais que a média dos 3 meses de antes, e pelo menos R$ 50. */
const OVER = 1.25;
const OVER_MIN = 50;

function limitSugs(d: AppData, today: string): Sug[] {
  const month = monthKey(today);
  if (!known(d, `${addMonths(month, -3)}-01`)) return [];
  const now = monthSpend(d, month, today);
  const before = [1, 2, 3].map((i) => monthSpend(d, addMonths(month, -i), today));
  return d.categories
    .flatMap((c): { over: number; s: Sug }[] => {
      const x = now.get(c.id);
      // Com limite, o sino já avisa. Só conta fixa não é gasto que dê para segurar.
      if (!x || d.budgets[c.id] || !x.variableToDate || before.some((m) => !m.get(c.id)?.total)) return [];
      const spent = x.fixed + x.variableToDate;
      const usual = categoryAverage(d, c.id, month, 3, today);
      if (usual < 10 || spent < usual * OVER || spent - usual < OVER_MIN) return [];
      const limit = Math.round(usual / 10) * 10;
      return [{ over: spent - usual, s: {
        id: `limite:${c.id}`,
        area: 'financas',
        icon: 'bars',
        title: `Limite de ${whole(limit)} para ${c.name}`,
        why: `Já foram **${whole(spent)}** em ${monthName(month)}. O normal é **${whole(usual)}** por mês.`,
        where: `Orçamento · ${c.name}`,
        before: 'sem limite',
        after: `${whole(limit)} por mês`,
        label: 'Pôr limite',
        done: ['Limite criado', `${c.name}: ${whole(limit)} por mês. ${monthName(month).replace(/^./, (l) => l.toUpperCase())} já passou disso.`],
        apply: setBudget(c.id, limit),
      } }];
    })
    .sort((a, b) => b.over - a.over)
    .map((x) => x.s);
}
/** Sem os centavos: "R$ 390". */
export const whole = (n: number) => formatMoney(Math.round(n)).replace(/,00$/, '');

export function moneySugs(d: AppData, today: string = todayISO()): Sug[] {
  if (!suggestOn(d.profile, 'financas') || isHidden(d, 'financas')) return [];
  const free = (s: Sug) => !snoozed(d.profile, s.id, today);
  return [...fixedSugs(d, today).filter(free).slice(0, 2), ...limitSugs(d, today).filter(free).slice(0, 2)];
}

// ---------- Hábitos ----------

/** O dia da semana que não dá certo: 4 ou mais vezes, no máximo 1 em 4 feita, com os outros dias em pelo menos 60%. */
const WD_MIN = 4;
const WD_BAD = 0.25;
const WD_GOOD = 0.6;
/** Vezes seguidas sem fazer para sugerir a pausa. */
const MISSED = 5;
const PAUSE_DAYS = 7;

/** "todos os dias", "segunda a sábado" ou "segunda, quarta e sexta". */
export function daysText(days: number[]): string {
  const week = [1, 2, 3, 4, 5, 6, 0].map((wd) => days.includes(wd));
  const on = [1, 2, 3, 4, 5, 6, 0].filter((wd) => days.includes(wd));
  if (on.length === 7) return 'todos os dias';
  const run = week.lastIndexOf(true) - week.indexOf(true) + 1 === on.length;
  return run && on.length > 2 ? `${FULL[on[0]]} a ${FULL[on[on.length - 1]]}` : and(on.map((wd) => FULL[wd]));
}

function weekdaySug(d: AppData, h: Habit, today: string): Sug | null {
  if (h.days.length < 3) return null;
  const [first, from] = [startOf(h), learnFrom(d.profile, today)];
  const per = Array.from({ length: 7 }, () => ({ done: 0, total: 0 }));
  for (let day = from > first ? from : first; day <= today; day = addDays(day, 1)) {
    const wd = weekday(day);
    // Dia acrescentado depois só conta dali em diante.
    if (!isScheduled(h, day) || isAuto(h, day) || day < (h.daysFrom?.[wd] ?? '')) continue;
    const done = isDone(h, day);
    if (day === today && !done) continue;
    per[wd].total++;
    if (done) per[wd].done++;
  }
  const bad = h.days.filter((wd) => per[wd].total >= WD_MIN && per[wd].done / per[wd].total <= WD_BAD);
  // Mais de um dia ruim: não é o dia, é o hábito.
  if (bad.length !== 1) return null;
  const [wd] = bad;
  const rest = h.days.filter((x) => x !== wd).reduce((s, x) => ({ done: s.done + per[x].done, total: s.total + per[x].total }), { done: 0, total: 0 });
  if (!rest.total || rest.done / rest.total < WD_GOOD) return null;
  const left = h.days.filter((x) => x !== wd);
  return {
    id: `habito:${h.id}:dia:${wd}`,
    area: 'habitos',
    icon: 'calendar',
    title: `${cut(h.name, 40)} sem ${the(wd)}`,
    why: `Você fez em **${per[wd].done} de ${per[wd].total} ${DAYS[wd]}**. Nos outros dias, em **${rest.done} de ${rest.total}**.`,
    where: h.name,
    before: daysText(h.days),
    after: daysText(left),
    label: `Tirar ${the(wd)}`,
    done: ['Dia tirado', `${h.name}: ${daysText(left)}.`],
    apply: (x) => ({ ...x, habits: x.habits.map((y) => (y.id === h.id ? { ...y, days: y.days.filter((k) => k !== wd) } : y)) }),
  };
}

function pauseSug(d: AppData, h: Habit, today: string): Sug | null {
  if (d.profile.notSo.includes(`depois:${h.id}`) || isDone(h, today)) return null;
  const from = [startOf(h), d.profile.learn.since].sort()[1];
  let missed = 0;
  let first = '';
  for (let day = addDays(today, -1); day >= from; day = addDays(day, -1)) {
    // Voltou de uma pausa: a conta começa de novo.
    if (isDone(h, day) || isPaused(h, day) || isAuto(h, day)) break;
    if (!isScheduled(h, day) || day < (h.daysFrom?.[weekday(day)] ?? '')) continue;
    missed++;
    first = day;
  }
  if (missed < MISSED) return null;
  const back = addDays(today, PAUSE_DAYS);
  const daily = diffDays(first, today) === missed;
  return {
    id: `habito:${h.id}:pausa`,
    area: 'habitos',
    icon: 'pause',
    title: `Pausar ${cut(h.name, 40)} por 1 semana`,
    why: `Ficou de fora ${daily ? `nos últimos **${missed} dias**` : `nas últimas **${missed} vezes**`}. Na pausa não conta como falha, e ele volta sozinho.`,
    where: h.name,
    before: 'ativo',
    after: `volta em ${dm(back)}`,
    label: 'Pausar 1 semana',
    done: ['Hábito pausado', `${h.name} volta sozinho em ${dm(back)}.`],
    apply: pauseHabit(h.id, today, back),
  };
}

export function habitSugs(d: AppData, today: string = todayISO()): Sug[] {
  if (!suggestOn(d.profile, 'habitos') || !learnOn(d.profile, 'falta') || isHidden(d, 'nucleo') || isFreeDay(d, today)) return [];
  const free = (s: Sug | null): s is Sug => !!s && !snoozed(d.profile, s.id, today);
  const live = d.habits.filter((h) => h.kind !== 'abandonar' && !isArchived(h, today) && !isPaused(h, today) && !isAuto(h, today));
  const day = live.map((h) => weekdaySug(d, h, today)).filter(free);
  // Uma pergunta por hábito.
  const pause = live.filter((h) => !day.some((s) => s.id.startsWith(`habito:${h.id}:`))).map((h) => pauseSug(d, h, today)).filter(free);
  return [...day.slice(0, 2), ...pause.slice(0, 2)];
}

// ---------- Todas, na ordem do Início ----------

const AREAS: SuggestArea[] = ['rotina', 'financas', 'habitos', 'notas'];

/**
 * O que tem dia marcado primeiro; depois, uma de cada assunto, sem repetir o assunto já respondido hoje se houver outro esperando.
 * O assunto que começa muda a cada dia, para os últimos da fila também aparecerem.
 */
export function inOrder(list: Sug[], p: Pick<Profile, 'suggest'>, today: string = todayISO()): Sug[] {
  const done = p.suggest.answered.day === today ? p.suggest.answered.areas : [];
  const turn = Math.floor(fromISO(today).getTime() / 864e5) % AREAS.length;
  const areas = [...AREAS.slice(turn), ...AREAS.slice(0, turn)].map((id) => ({ id, items: list.filter((s) => s.area === id) }));
  const rank = (a: (typeof areas)[number]) => (done.includes(a.id) ? 2 : a.items.some((s) => s.date) ? 0 : 1);
  areas.sort((a, b) => rank(a) - rank(b));
  const most = Math.max(0, ...areas.map((a) => a.items.length));
  return Array.from({ length: most }, (_, i) => areas.flatMap((a) => a.items[i] ?? [])).flat();
}

/** Todas as que valem agora. `d` já vem sem os módulos trancados com o PIN. */
export function allSugs(d: AppData, today: string = todayISO(), now: string = nowTime()): Sug[] {
  const routine = routineSugs(d, today).map(({ kind: _kind, ...s }): Sug => ({ ...s, area: 'rotina' }));
  return inOrder([...noteSugs(d, today, now), ...routine, ...moneySugs(d, today), ...habitSugs(d, today)], d.profile, today);
}
