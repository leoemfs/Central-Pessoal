/**
 * N14 (parte 1): Toques do dia. Lembretes leves que convidam a usar o app, sem cobrança.
 * Regra pura: escolhe os toques do dia (os ligados, fora do silêncio, até o máximo por dia),
 * mostra só os que já chegaram na hora e **não lembra o que já foi feito**
 * (sono registrado, meta de água batida, Diário escrito hoje, Jornada visitada hoje, texto do dia lido).
 * Os textos variam por dia, sem repetir o mesmo em dias seguidos.
 */
import { readMinutes, readToday, temaLabel, textOfDay } from './crescer.ts';
import { isFreeDay } from './diaLivre.ts';
import { LONG_SESSION_MIN, messageInvite } from './pessoas.ts';
import type { AppData, ToqueId, ToquesSettings } from './types.ts';
import { openNight, waterMet, waterOn, waterSetup } from './saude.ts';
import { addDays, fromISO } from './utils.ts';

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
  { id: 'diario', label: 'Escrever no Diário', mod: 'diario', time: '21:30', on: true },
  { id: 'jornada', label: 'Visitar a Jornada', mod: 'jornada', time: '19:00', on: false },
  { id: 'frase', label: 'Frase do dia', mod: null, time: '', on: false },
  // N17.4: depois de um tempo seguido no app, convite para mandar mensagem a alguém da lista.
  // N20C: convite para o texto do dia do Crescer; desligado de início.
  { id: 'crescer', label: 'Ler o texto do dia', mod: 'crescer', time: '12:30', on: false },
  { id: 'pessoas', label: 'Mandar mensagem a alguém', mod: 'pessoas', time: '', on: true },
];

/** Toques sem hora marcada (só a frase "ao abrir" e o da sessão longa). */
const NO_TIME: ToqueId[] = ['frase', 'pessoas'];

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
        if (t.id !== 'agua') return [t.id, { on, time }];
        const more = Array.isArray(it.more) ? cleanMore(time, it.more) : [...WATER_MORE].filter((x) => x !== time);
        return [t.id, { on, time, more }];
      }),
    ) as ToquesSettings['items'],
    max,
    quiet: { on: quiet.on !== false, from: hm(quiet.from, base.quiet.from), to: hm(quiet.to, base.quiet.to) },
    collapsed: r.collapsed === true,
  };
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
}

const dayIndex = (today: string) => Math.round(fromISO(today).getTime() / 864e5);
/** Texto do dia: muda todo dia e nunca repete o do dia anterior. */
export const pickText = (list: string[], today: string) => list[((dayIndex(today) % list.length) + list.length) % list.length];

const TEXTS: Record<ToqueId, string[]> = {
  sono: ['Vamos registrar sua noite de sono?', 'Como foi a noite? Registre o sono.', 'Bom dia! Que tal anotar como você dormiu?'],
  agua: ['Não se esqueça de beber água!', 'Hora de um copo de água?', 'Um gole de água agora faz bem.'],
  diario: ['Escrever faz bem: que tal anotar seu dia no Diário?', 'Duas linhas sobre o seu dia?', 'O Diário está aberto para você.'],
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
      return d.journal.some((e) => localDay(e.createdAt) === today);
    case 'jornada':
      return d.journey.lastSeen?.date === today;
    case 'pessoas':
      return !messageInvite(d.people, today);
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
function available(d: AppData, t: ToqueInfo): boolean {
  if (t.mod && d.settings.hiddenModules.includes(t.mod)) return false;
  if (t.id === 'jornada') return !!d.journey.avatar;
  if (t.id === 'pessoas') return d.people.length > 0;
  return true;
}

/** Quantos toques estão ligados (resumo em Configurações). */
export function toquesOnCount(d: AppData): number {
  const st = d.settings.notices.toques;
  return TOQUES.filter((t) => st.items[t.id]?.on && available(d, t)).length;
}

/** Os toques escolhidos para o dia, em ordem de hora (no máximo `max`), sem olhar o que já foi feito.
 *  O de Pessoas (N17.4) não tem hora nem entra no máximo: aparece uma vez por dia, depois de uma sessão longa. */
export function plannedToques(d: AppData, st: ToquesSettings): { id: ToqueId; time: string }[] {
  return TOQUES.filter((t) => t.id !== 'pessoas' && st.items[t.id]?.on && available(d, t))
    .map((t) => ({ id: t.id, time: toqueTimes(st, t.id).find((x) => !x || !inQuiet(x, st.quiet)) ?? st.items[t.id].time }))
    .filter((t) => !t.time || !inQuiet(t.time, st.quiet))
    .sort((a, b) => startOf(a.time, st.quiet).localeCompare(startOf(b.time, st.quiet)))
    .slice(0, st.max);
}

/** Toques à mostra agora: já chegou a hora, fora do silêncio, não feitos e não dispensados.
 *  `sessionMin`: minutos seguidos no app agora (N17.4, convite de mandar mensagem). */
export function dayToques(d: AppData, today: string, now: string, dismissed: Record<string, string> = {}, sessionMin = 0): Toque[] {
  const st = d.settings.notices.toques;
  if (inQuiet(now, st.quiet) || isFreeDay(d, today)) return [];
  const name = d.journey.avatar?.name?.trim() || 'Seu personagem';
  const out: Toque[] = [];
  for (const p of plannedToques(d, st)) {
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
  // N17.4: uma vez por dia, só depois de uma sessão longa. Fica fora do máximo (senão, com sono, água e Diário, nunca caberia).
  const pk = `toque:pessoas:${today}`;
  const pt = TOQUES.find((t) => t.id === 'pessoas')!;
  const who = messageInvite(d.people, today);
  if (st.items.pessoas?.on && available(d, pt) && who && sessionMin >= LONG_SESSION_MIN && !(pk in dismissed)) {
    const first = who.name.trim().split(/\s+/)[0] || 'alguém';
    out.push({ key: pk, id: 'pessoas', title: pickText(TEXTS.pessoas, today).replace('{pessoa}', first), meta: 'Você está há um tempo no app. Uma mensagem curta já aproxima.', time: 'Agora', ...WHERE.pessoas });
  }
  return out;
}

const WHERE: Record<ToqueId, { to: string; open: string }> = {
  sono: { to: 'saude', open: 'Registrar' },
  agua: { to: 'saude', open: 'Abrir' },
  diario: { to: 'diario/nova', open: 'Escrever' },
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
  if (id === 'diario') return 'Sem regra de tamanho: uma linha já vale.';
  if (id === 'jornada') return 'Evolua cumprindo o dia, sem pressão!';
  if (id === 'crescer') return `${temaLabel(textOfDay(today).tema)} · ${readMinutes(textOfDay(today))} min de leitura`;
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
