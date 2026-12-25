/**
 * N14: Toques do dia. Lembretes leves que convidam a usar o app, sem cobrança.
 * Regra pura: escolhe os toques do dia (os ligados, fora do silêncio, até o máximo por dia),
 * mostra só os que já chegaram na hora e **não lembra o que já foi feito**
 * (sono registrado, meta de água batida, Diário escrito hoje, Jornada visitada hoje, texto do dia lido).
 * Os textos variam por dia, sem repetir o mesmo em dias seguidos.
 * Refeições (4B): segue os horários do plano da Dieta, desligado de início e fora do máximo por dia.
 * Plano de sono (M64): meia hora antes de cada faixa do plano em andamento, fora do máximo e também no silêncio
 * (a hora de deitar costuma cair nele, e foi a pessoa que escolheu).
 * Parte 2: um toque pode virar **lembrete** (texto, dias e horários próprios), que também vai para o Google Agenda.
 */
import { readMinutes, readToday, temaLabel, textOfDay } from './crescer.ts';
import { isFreeDay } from './diaLivre.ts';
import { mealDue, mealsOf, mealTimes } from './dieta.ts';
import { LONG_SESSION_MIN, messageInvite } from './pessoas.ts';
import type { AppData, ToqueId, ToqueReminder, ToquesSettings } from './types.ts';
import { bandDue, bandMinutes, bandsLeft, bandTitle, currentPlan } from './planoSono.ts';
import { fmtNap, openNight, waterMet, waterOn, waterSetup } from './saude.ts';
import { addDays, fromISO, todayISO, WEEKDAYS } from './utils.ts';

export interface ToqueInfo {
  id: ToqueId;
  /** Nome em Configurações › Notificações. */
  label: string;
  /** Módulo de que depende (oculto = o toque some). */
  mod: string | null;
  /** Horário padrão ('' = ao abrir o app). */
  time: string;
  on: boolean;
}

export const TOQUES: ToqueInfo[] = [
  { id: 'sono', label: 'Registrar o sono', mod: 'saude', time: '08:30', on: true },
  { id: 'agua', label: 'Beber água', mod: 'saude', time: '10:00', on: true },
  // 4B: na hora de cada refeição do plano da Dieta; desligado de início.
  { id: 'refeicao', label: 'Refeições', mod: 'saude', time: '', on: false },
  // M64: só existe com um plano de sono em andamento.
  { id: 'planosono', label: 'Plano de sono', mod: 'saude', time: '', on: true },
  { id: 'diario', label: 'Fechar o dia', mod: 'diario', time: '21:30', on: true },
  { id: 'jornada', label: 'Visitar a Jornada', mod: 'jornada', time: '19:00', on: false },
  { id: 'frase', label: 'Frase do dia', mod: null, time: '', on: false },
  // N17.4: depois de um tempo seguido no app, convite para mandar mensagem a alguém da lista.
  // N20C: convite para o texto do dia do Crescer; desligado de início.
  { id: 'crescer', label: 'Ler o texto do dia', mod: 'crescer', time: '12:30', on: false },
  { id: 'pessoas', label: 'Mandar mensagem a alguém', mod: 'pessoas', time: '', on: true },
];

/** Toques sem hora própria (a frase "ao abrir", o da sessão longa, as refeições e o sono, que seguem os planos). */
const NO_TIME: ToqueId[] = ['frase', 'pessoas', 'refeicao', 'planosono'];
/** Toques fora do máximo por dia: têm a hora deles em `dayToques`. */
const OUT_OF_MAX: ToqueId[] = ['pessoas', 'refeicao', 'planosono'];

export const MAX_OPTIONS = [1, 2, 3, 4, 5];

/** Água: outros horários padrão além do primeiro (13/12). */
export const WATER_MORE = ['14:00', '17:00'];
/** Água: no máximo quantos horários no dia. */
export const WATER_MAX_TIMES = 6;

export function defaultToques(): ToquesSettings {
  return {
    items: Object.fromEntries(TOQUES.map((t) => [t.id, t.id === 'agua' ? { on: t.on, time: t.time, more: [...WATER_MORE] } : { on: t.on, time: t.time }])) as ToquesSettings['items'],
    max: 3,
    quiet: { on: true, from: '22:00', to: '07:00' },
    collapsed: false,
  };
}

const isRec = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const hm = (x: unknown, base: string) => (typeof x === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x) ? x : base);

/** Dados antigos ou de backup: tudo com valor padrão. */
export function normalizeToques(raw: unknown): ToquesSettings {
  const base = defaultToques();
  const r = isRec(raw) ? raw : {};
  const items = isRec(r.items) ? r.items : {};
  const quiet = isRec(r.quiet) ? r.quiet : {};
  const max = typeof r.max === 'number' && MAX_OPTIONS.includes(r.max) ? r.max : base.max;
  return {
    items: Object.fromEntries(
      TOQUES.map((t) => {
        const it = isRec(items[t.id]) ? (items[t.id] as Record<string, unknown>) : {};
        const time = NO_TIME.includes(t.id) ? '' : hm(it.time, t.time);
        const on = typeof it.on === 'boolean' ? it.on : t.on;
        const remind = normalizeReminder(it.remind);
        const extra = remind ? { remind } : {};
        if (t.id !== 'agua') return [t.id, { on, time, ...extra }];
        const more = Array.isArray(it.more) ? cleanMore(time, it.more) : [...WATER_MORE].filter((x) => x !== time);
        return [t.id, { on, time, more, ...extra }];
      }),
    ) as ToquesSettings['items'],
    max,
    quiet: { on: quiet.on !== false, from: hm(quiet.from, base.quiet.from), to: hm(quiet.to, base.quiet.to) },
    collapsed: r.collapsed === true,
  };
}

/** No máximo quantos horários um lembrete tem no dia, e o tamanho do texto. */
export const REMIND_MAX_TIMES = 6;
export const REMIND_MAX_TEXT = 120;
export const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
export const WORK_DAYS = [1, 2, 3, 4, 5];

/** Horários válidos, sem repetir, em ordem, até o máximo. */
export function cleanTimes(list: unknown[]): string[] {
  const ok = list.filter((x): x is string => typeof x === 'string' && hm(x, '') !== '');
  return [...new Set(ok)].sort().slice(0, REMIND_MAX_TIMES);
}

/** Lembrete guardado; sem texto, dia ou horário válido, não há lembrete. */
export function normalizeReminder(raw: unknown): ToqueReminder | null {
  if (!isRec(raw)) return null;
  const text = typeof raw.text === 'string' ? raw.text.trim().slice(0, REMIND_MAX_TEXT) : '';
  const times = cleanTimes(Array.isArray(raw.times) ? raw.times : []);
  const date = typeof raw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.date) ? raw.date : null;
  const days = Array.isArray(raw.days) ? EVERY_DAY.filter((x) => (raw.days as unknown[]).includes(x)) : [];
  if (!text || !times.length || (!date && !days.length)) return null;
  return { text, date, days: date ? [] : days, times, google: raw.google !== false };
}

/** Outros horários da água: válidos, sem repetir o primeiro, em ordem, até o máximo. */
export function cleanMore(first: string, more: unknown[]): string[] {
  const ok = more.filter((x): x is string => typeof x === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x) && x !== first);
  return [...new Set(ok)].sort().slice(0, WATER_MAX_TIMES - 1);
}

/** Todos os horários de um toque no dia, em ordem (a água pode ter vários). */
export function toqueTimes(st: ToquesSettings, id: ToqueId): string[] {
  const it = st.items[id];
  if (NO_TIME.includes(id)) return [''];
  return [...new Set([it.time, ...(id === 'agua' ? (it.more ?? []) : [])])].sort();
}

/** A hora (HH:MM) cai no silêncio? O silêncio pode passar da meia-noite (22:00 às 07:00). */
export function inQuiet(time: string, q: ToquesSettings['quiet']): boolean {
  if (!q.on || q.from === q.to) return false;
  return q.from < q.to ? time >= q.from && time < q.to : time >= q.from || time < q.to;
}

/** Hora em que o toque vale: "ao abrir o app" conta a partir do fim do silêncio. */
const startOf = (time: string, q: ToquesSettings['quiet']) => time || (q.on ? q.to : '00:00');

export function toqueTimeLabel(id: ToqueId, time: string): string {
  if (id === 'pessoas') return `Depois de ${LONG_SESSION_MIN} min seguidos no app, uma vez por dia`;
  if (id === 'refeicao') return 'Na hora de cada refeição do seu plano. Fica fora do máximo por dia';
  if (id === 'planosono') return 'Meia hora antes de cada horário do plano, mesmo no silêncio. Fica fora do máximo por dia';
  return id === 'frase' || !time ? 'Ao abrir o app' : time;
}

export interface Toque {
  /** Chave do dia: é o que fica guardado ao dispensar. */
  key: string;
  id: ToqueId;
  title: string;
  meta: string;
  /** Hora mostrada no cartão. */
  time: string;
  /** Endereço (sem "#/") e rótulo do botão. */
  to: string;
  open: string;
  /** Veio de um lembrete (N14 parte 2). */
  remind?: boolean;
}

const dayIndex = (today: string) => Math.round(fromISO(today).getTime() / 864e5);
/** Texto do dia: muda todo dia e nunca repete o do dia anterior. */
export const pickText = (list: string[], today: string) => list[((dayIndex(today) % list.length) + list.length) % list.length];

const TEXTS: Record<ToqueId, string[]> = {
  sono: ['Vamos registrar sua noite de sono?', 'Como foi a noite? Registre o sono.', 'Que tal anotar como você dormiu?'],
  agua: ['Não se esqueça de beber água!', 'Hora de um copo de água?', 'Um gole de água agora faz bem.'],
  diario: ['Vamos fechar o dia?', 'Como foi o seu dia?', 'Que tal fechar o dia?'],
  refeicao: ['Hora da refeição'],
  planosono: ['Hora de dormir, como no plano'],
  jornada: ['{nome} espera por você na Jornada', '{nome} evolui quando você cumpre as atividades do dia, sem pressão!', '{nome} quer saber como foi seu dia'],
  pessoas: ['Que tal mandar uma mensagem para {pessoa}?', 'Um "oi" para {pessoa}?', '{pessoa} ia gostar de ter notícias suas.'],
  crescer: ['Texto de hoje: {texto}', 'Um minuto para ler: {texto}', 'Para hoje no Crescer: {texto}'],
  frase: [
    'Um dia de cada vez.',
    'Feito é melhor que perfeito.',
    'Pequenos passos também levam longe.',
    'Cuidar de si é parte do caminho.',
    'Recomeçar também é avançar.',
    'Abandonar um hábito nunca é fácil. Um dia de cada vez.',
    'O que você fizer hoje já conta.',
  ],
};

/** O toque já foi feito hoje? (Então não aparece.) */
export function toqueDone(d: AppData, id: ToqueId, today: string): boolean {
  switch (id) {
    case 'sono':
      return !!d.health.sleep[today] || !!openNight(d, today);
    case 'agua':
      return waterMet(d, today);
    case 'diario':
      // E79: fechou o dia (mesmo sem texto) ou já escreveu hoje.
      return !!d.moods[today]?.closed || d.journal.some((e) => localDay(e.createdAt) === today);
    case 'jornada':
      return d.journey.lastSeen?.date === today;
    case 'pessoas':
      return !messageInvite(d.people, today, d.events);
    case 'refeicao':
      return !(mealsOf(d, today)?.meals ?? []).some((m) => m.time && !d.health.diet.log[today]?.[m.id]);
    case 'crescer':
      return readToday(d.crescer, today);
    default:
      return false;
  }
}

/** Dia local (AAAA-MM-DD) de uma data ISO. */
function localDay(iso: string): string {
  const t = new Date(iso);
  if (Number.isNaN(t.getTime())) return iso.slice(0, 10);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}

/** O toque existe para esta pessoa? (Módulo à vista; Jornada só com personagem criado.) */
function available(d: AppData, t: ToqueInfo, today = todayISO()): boolean {
  if (t.mod && d.settings.hiddenModules.includes(t.mod)) return false;
  if (t.id === 'jornada') return !!d.journey.avatar;
  if (t.id === 'pessoas') return d.people.length > 0;
  if (t.id === 'refeicao') return mealTimes(d).length > 0;
  if (t.id === 'planosono') return currentPlan(d, today) !== null;
  return true;
}

/** Quantos toques estão ligados (resumo em Configurações). */
export function toquesOnCount(d: AppData): number {
  const st = d.settings.notices.toques;
  return TOQUES.filter((t) => st.items[t.id]?.on && available(d, t)).length;
}

/** O lembrete do toque que ainda vale ("Só hoje" acaba quando o dia passa). */
export function activeReminder(st: ToquesSettings, id: ToqueId, today: string): ToqueReminder | null {
  const r = st.items[id]?.remind;
  return r && (!r.date || r.date === today) ? r : null;
}

const remindsOn = (r: ToqueReminder, day: string) => (r.date ? r.date === day : r.days.includes(fromISO(day).getDay()));

/** Todos os lembretes em uso (toque ligado e módulo à vista), na ordem da lista de toques. */
export function toqueReminders(d: AppData, today: string): { id: ToqueId; label: string; remind: ToqueReminder }[] {
  const st = d.settings.notices.toques;
  return TOQUES.flatMap((t) => {
    const remind = st.items[t.id]?.on && available(d, t, today) ? activeReminder(st, t.id, today) : null;
    return remind ? [{ id: t.id, label: t.label, remind }] : [];
  });
}

/** Avisos para o Google Agenda nos próximos `days` dias: hoje sai se já foi feito; dia livre não avisa. */
export function reminderEvents(d: AppData, today: string, days: number): { id: ToqueId; day: string; time: string; text: string }[] {
  const list = toqueReminders(d, today).filter((x) => x.remind.google);
  const out: { id: ToqueId; day: string; time: string; text: string }[] = [];
  for (let i = 0; i < days && list.length; i++) {
    const day = addDays(today, i);
    if (isFreeDay(d, day)) continue;
    for (const { id, remind } of list) {
      if (!remindsOn(remind, day) || (i === 0 && toqueDone(d, id, today))) continue;
      // M64: do plano de sono, só os dias dele e as faixas que ainda faltam.
      const left = id === 'planosono' ? bandsLeft(d, day, today).map((b) => b.start) : null;
      for (const time of remind.times) if (!left || left.includes(time)) out.push({ id, day, time, text: remind.text });
    }
  }
  return out;
}

/** "Só hoje", "Todo dia", "Dias úteis" ou "Seg, Qua, Sex". */
export function repeatLabel(r: Pick<ToqueReminder, 'date' | 'days'>): string {
  if (r.date) return 'Só hoje';
  if (r.days.length === 7) return 'Todo dia';
  if (r.days.join() === WORK_DAYS.join()) return 'Dias úteis';
  return [...r.days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((x) => WEEKDAYS[x]).join(', ');
}

export const reminderLabel = (r: ToqueReminder) => [repeatLabel(r), ...r.times].join(' · ');

/** Lembrete novo de um toque: o texto e os horários que ele já tem, todo dia, com o Google Agenda. */
export function draftReminder(d: AppData, id: ToqueId): ToqueReminder {
  const text =
    id === 'crescer' ? 'Ler o texto do dia no Crescer' : id === 'pessoas' ? 'Mandar uma mensagem para alguém querido' : TEXTS[id][0].replace('{nome}', heroName(d));
  const times = cleanTimes(id === 'refeicao' ? mealTimes(d) : id === 'planosono' ? (currentPlan(d, todayISO())?.bands ?? []).map((b) => b.start) : toqueTimes(d.settings.notices.toques, id));
  return { text, date: null, days: [...EVERY_DAY], times: times.length ? times : [id === 'pessoas' ? '18:00' : '09:00'], google: true };
}

/** Próximo horário a sugerir no "+ horário": 3 horas depois do último, ou a primeira hora livre. */
export function nextReminderTime(times: string[]): string {
  const hour = (h: number) => `${String(h).padStart(2, '0')}:00`;
  const last = Number(([...times].sort().pop() ?? '06:00').slice(0, 2));
  return [last + 3, ...Array.from({ length: 15 }, (_, i) => i + 7)].filter((h) => h <= 21).map(hour).find((t) => !times.includes(t)) ?? '22:00';
}

/** Guarda (ligando o toque) ou tira (null) o lembrete de um toque. */
export function setReminder(d: AppData, id: ToqueId, remind: ToqueReminder | null): AppData {
  const st = d.settings.notices.toques;
  const { remind: _old, ...item } = st.items[id];
  const clean = remind && normalizeReminder(remind);
  const items = { ...st.items, [id]: clean ? { ...item, on: true, remind: clean } : item };
  return { ...d, settings: { ...d.settings, notices: { ...d.settings.notices, toques: { ...st, items } } } };
}

const heroName = (d: AppData) => d.journey.avatar?.name?.trim() || 'Seu personagem';

/** Os toques escolhidos para o dia, em ordem de hora (no máximo `max`), sem olhar o que já foi feito.
 *  Com `today`, saem os que viraram lembrete: seguem o próprio horário, fora do máximo.
 *  O de Pessoas (N17.4) não tem hora nem entra no máximo: aparece uma vez por dia, depois de uma sessão longa.
 *  O das refeições (4B) também fica de fora: segue os horários do plano. */
export function plannedToques(d: AppData, st: ToquesSettings, today?: string): { id: ToqueId; time: string }[] {
  return TOQUES.filter((t) => !OUT_OF_MAX.includes(t.id) && st.items[t.id]?.on && available(d, t, today) && !(today && activeReminder(st, t.id, today)))
    .map((t) => ({ id: t.id, time: toqueTimes(st, t.id).find((x) => !x || !inQuiet(x, st.quiet)) ?? st.items[t.id].time }))
    .filter((t) => !t.time || !inQuiet(t.time, st.quiet))
    .sort((a, b) => startOf(a.time, st.quiet).localeCompare(startOf(b.time, st.quiet)))
    .slice(0, st.max);
}

/** M64: a faixa da vez do plano de sono (deitar, cochilo), até ser feita ou dispensada. */
function planToque(d: AppData, today: string, now: string, dismissed: Record<string, string>): Toque[] {
  const due = d.settings.notices.toques.items.planosono?.on && !d.settings.hiddenModules.includes('saude') ? bandDue(d, today, now) : null;
  if (!due) return [];
  const key = `toque:planosono:${due.day}:${due.band.start}`;
  if (key in dismissed) return [];
  return [{ key, id: 'planosono', title: bandTitle(due.band), meta: `${due.plan.name} · ${fmtNap(bandMinutes(due.band))} no plano`, time: due.band.start, ...WHERE.planosono }];
}

/** Toques à mostra agora: já chegou a hora, fora do silêncio, não feitos e não dispensados.
 *  `sessionMin`: minutos seguidos no app agora (N17.4, convite de mandar mensagem). */
export function dayToques(d: AppData, today: string, now: string, dismissed: Record<string, string> = {}, sessionMin = 0): Toque[] {
  const st = d.settings.notices.toques;
  if (isFreeDay(d, today)) return [];
  const out: Toque[] = planToque(d, today, now, dismissed);
  if (inQuiet(now, st.quiet)) return out;
  const name = heroName(d);
  for (const p of plannedToques(d, st, today)) {
    if (now < startOf(p.time, st.quiet)) continue;
    // Água com vários horários: vale o último que já chegou; cada horário dispensa à parte (conta como um toque no máximo).
    const time = p.id === 'agua' ? toqueTimes(st, 'agua').filter((x) => !inQuiet(x, st.quiet) && x <= now).pop() ?? p.time : p.time;
    const key = time === p.time ? `toque:${p.id}:${today}` : `toque:${p.id}:${today}:${time}`;
    if (key in dismissed || toqueDone(d, p.id, today)) continue;
    const texts = TEXTS[p.id];
    const turn = p.id === 'agua' ? toqueTimes(st, 'agua').indexOf(time) : 0;
    const title = (turn > 0 ? texts[(texts.indexOf(pickText(texts, today)) + turn) % texts.length] : pickText(texts, today)).replace('{nome}', name).replace('{texto}', textOfDay(today).titulo);
    out.push({ key, id: p.id, title, meta: metaOf(d, p.id, today), time: time || 'Hoje', ...WHERE[p.id], ...(p.id === 'crescer' ? { to: `leituras/${textOfDay(today).id}` } : {}) });
  }
  // Parte 2: os que viraram lembrete, no texto e nos horários escolhidos (vale o último que já chegou).
  for (const { id, remind } of toqueReminders(d, today)) {
    if (id === 'planosono') continue; // já está no topo, no horário do plano
    const time = remindsOn(remind, today) ? remind.times.filter((x) => x <= now).pop() : undefined;
    if (!time) continue;
    const key = `toque:${id}:${today}:${time}`;
    if (key in dismissed || toqueDone(d, id, today) || (id === 'refeicao' && !mealDue(d, today, now))) continue;
    out.push({ key, id, title: remind.text, meta: metaOf(d, id, today), time, ...WHERE[id], ...(id === 'crescer' ? { to: `leituras/${textOfDay(today).id}` } : {}), remind: true });
  }
  // 4B: a refeição da vez, no horário do plano (sem virar lembrete), até marcar ou dispensar.
  const meal = st.items.refeicao?.on && available(d, TOQUES.find((t) => t.id === 'refeicao')!) && !activeReminder(st, 'refeicao', today) ? mealDue(d, today, now) : null;
  if (meal && !inQuiet(meal.time, st.quiet)) {
    const key = `toque:refeicao:${today}:${meal.time}`;
    if (!(key in dismissed)) out.push({ key, id: 'refeicao', title: `${TEXTS.refeicao[0]}: ${meal.name}`, meta: meal.food.trim() || 'Depois, marque se seguiu o plano.', time: meal.time, ...WHERE.refeicao });
  }
  out.sort((a, b) => (a.time === 'Hoje' ? '' : a.time).localeCompare(b.time === 'Hoje' ? '' : b.time));
  // N17.4: uma vez por dia, só depois de uma sessão longa. Fica fora do máximo (senão, com sono, água e Diário, nunca caberia).
  const pk = `toque:pessoas:${today}`;
  const pt = TOQUES.find((t) => t.id === 'pessoas')!;
  const who = messageInvite(d.people, today, d.events);
  if (st.items.pessoas?.on && !activeReminder(st, 'pessoas', today) && available(d, pt) && who && sessionMin >= LONG_SESSION_MIN && !(pk in dismissed)) {
    const first = who.name.trim().split(/\s+/)[0] || 'alguém';
    out.push({ key: pk, id: 'pessoas', title: pickText(TEXTS.pessoas, today).replace('{pessoa}', first), meta: 'Você está há um tempo no app. Uma mensagem curta já aproxima.', time: 'Agora', ...WHERE.pessoas });
  }
  return out;
}

const WHERE: Record<ToqueId, { to: string; open: string }> = {
  sono: { to: 'saudehoje', open: 'Registrar' },
  agua: { to: 'saudehoje', open: 'Abrir' },
  refeicao: { to: 'saudehoje', open: 'Marcar' },
  planosono: { to: 'saudehoje', open: 'Abrir' },
  diario: { to: 'diario/fechar', open: 'Fechar o dia' },
  jornada: { to: 'jornada', open: 'Ir à Jornada' },
  crescer: { to: 'crescer', open: 'Ler' },
  frase: { to: 'nucleo', open: 'Abrir' },
  pessoas: { to: 'visitas', open: 'Ver pessoas' },
};

function metaOf(d: AppData, id: ToqueId, today: string): string {
  if (id === 'sono') return 'Leva só 10 segundos.';
  if (id === 'agua') {
    const { goal, step, unit } = waterSetup(d);
    const v = waterOn(d, today);
    if (unit === 'ml' && step > 0) return `Você está em ${Math.floor(v / step)} de ${Math.ceil(goal / step)} copos.`;
    return `Você está em ${v} de ${goal} ${unit}.`;
  }
  if (id === 'refeicao') return 'Depois, marque se seguiu o plano.';
  if (id === 'diario') return 'Dois toques já valem; escrever é opcional.';
  if (id === 'jornada') return 'Evolua cumprindo o dia, sem pressão!';
  if (id === 'crescer') return `${temaLabel(textOfDay(today).tema)} · ${readMinutes(textOfDay(today))} min de leitura`;
  if (id === 'pessoas') return 'Uma mensagem curta já aproxima.';
  return 'Frase do dia';
}

/** Dispensa toques do dia (só por hoje). Marcas com mais de 7 dias saem. */
export function dismissToques(d: AppData, keys: string[], today: string): AppData {
  const limit = addDays(today, -7);
  const st = d.settings.notices;
  const dismissed: Record<string, string> = {};
  for (const [k, v] of Object.entries(st.dismissed)) if (!k.startsWith('toque:') || v >= limit) dismissed[k] = v;
  for (const k of keys) dismissed[k] = today;
  return { ...d, settings: { ...d.settings, notices: { ...st, dismissed } } };
}

/** I5: a tela do toque, para o link do aviso no Google Agenda. */
export const toqueHome = (id: ToqueId): string => WHERE[id].to;
