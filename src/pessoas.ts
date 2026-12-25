/**
 * Pessoas (N17.1): quem importa e o que a pessoa é para você.
 * Regras puras: grupos, sugestões de "o que ela é", próximo aniversário, último encontro e links de contato.
 * N17.2: aniversários entram sozinhos na Agenda (este ano e o próximo) e avisam no sino (no dia e 3 dias antes).
 * N17.3: de quanto em quanto tempo quer ver ou falar (intervalo), "Vi hoje" e "Falei hoje",
 * aviso leve no sino quando passa do prazo e visita marcada vira compromisso na Agenda.
 * N17.4: vida fora do celular, toques leves e nunca cobrança: frase no Início de vez em quando,
 * convite para mandar mensagem depois de uma sessão longa (no sino, como Toque do dia) e
 * "Com quem você esteve esta semana?" na Revisão.
 * N17.5b: widget "Faz tempo que não vê" no Início (com Vi hoje) e pessoas marcadas no Diário.
 * E79: "Com quem foi o dia" (Diário) já conta como Vi naquele dia, e compromisso com a pessoa segura o
 * aviso de contato, como a visita marcada.
 */
import { oncePerSeries } from './repete.ts';
import type { AppData, CalendarEvent, JournalEntry, Person, PersonGroup, Photo } from './types.ts';
import { addDays, fromISO, todayISO, toISO, uid } from './utils.ts';

export const PERSON_GROUPS: { value: PersonGroup; label: string }[] = [
  { value: 'familia', label: 'Família' },
  { value: 'amigos', label: 'Amigos' },
  { value: 'trabalho', label: 'Trabalho' },
  { value: 'outros', label: 'Outros' },
];

/** Sugestões de "o que ela é para você" (a pessoa pode escrever outra). */
export const DEFAULT_RELATIONS = ['mãe', 'pai', 'irmã', 'irmão', 'avó', 'avô', 'filha', 'filho', 'parceira', 'parceiro', 'tia', 'tio', 'prima', 'primo', 'melhor amiga', 'melhor amigo', 'amiga', 'amigo', 'colega'];

const GROUP_IDS = new Set(PERSON_GROUPS.map((g) => g.value));
const SEEN_MAX = 30;

export function newPerson(group: PersonGroup = 'familia'): Person {
  return { id: uid(), name: '', relation: '', group, emoji: '', birthday: null, birthYear: null, why: '', phone: '', address: '', seen: [], talked: [], every: 0, visit: null, createdAt: new Date().toISOString() };
}

const isRec = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const str = (x: unknown, max = 200) => (typeof x === 'string' ? x.slice(0, max) : '');
const isDay = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);

/** "MM-DD" válido (aceita 29/02). */
export function validBirthday(x: unknown): string | null {
  if (typeof x !== 'string' || !/^\d{2}-\d{2}$/.test(x)) return null;
  const [m, d] = x.split('-').map(Number);
  const max = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  return max && d >= 1 && d <= max ? x : null;
}

/** Dados antigos e backups: sem pessoas vira lista vazia; campos ruins ganham o padrão. */
export function normalizePeople(raw: unknown): Person[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((p): p is Record<string, unknown> => isRec(p) && typeof p.id === 'string').map((p) => {
    const year = typeof p.birthYear === 'number' && Number.isInteger(p.birthYear) && p.birthYear > 1900 && p.birthYear < 2200 ? p.birthYear : null;
    const days = (x: unknown) => (Array.isArray(x) ? [...new Set(x.filter(isDay))].sort().reverse().slice(0, SEEN_MAX) : []);
    const v = p.visit;
    const visit = isRec(v) && isDay(v.date) ? { date: v.date, time: typeof v.time === 'string' && /^\d{2}:\d{2}$/.test(v.time) ? v.time : '' } : null;
    return {
      id: p.id as string,
      name: str(p.name, 80),
      relation: str(p.relation, 40),
      group: GROUP_IDS.has(p.group as PersonGroup) ? (p.group as PersonGroup) : 'outros',
      emoji: str(p.emoji, 8),
      birthday: validBirthday(p.birthday),
      birthYear: year,
      why: str(p.why, 1000),
      phone: str(p.phone, 30),
      address: str(p.address, 500),
      seen: days(p.seen),
      talked: days(p.talked),
      every: EVERY_IDS.has(p.every as number) ? (p.every as number) : 0,
      visit,
      createdAt: typeof p.createdAt === 'string' ? p.createdAt : new Date(0).toISOString(),
    };
  });
}

/** Salva a pessoa e já acerta aniversários (N17.2) e visitas marcadas (N17.3) na Agenda. */
export function savePerson(p: Person) {
  return (d: AppData): AppData =>
    syncPeopleEvents({
      ...d,
      people: d.people.some((x) => x.id === p.id) ? d.people.map((x) => (x.id === p.id ? p : x)) : [...d.people, p],
    });
}

export function removePerson(id: string) {
  return (d: AppData): AppData => syncPeopleEvents({ ...d, people: d.people.filter((p) => p.id !== id), deleted: { ...d.deleted, [id]: new Date().toISOString() } });
}

const toggleDay = (list: string[], day: string) => (list.includes(day) ? list.filter((x) => x !== day) : [day, ...list].sort().reverse().slice(0, SEEN_MAX));

/** "Vi hoje": guarda o dia (sem repetir). Tocar de novo no mesmo dia desfaz. */
export function toggleSeen(p: Person, day: string = todayISO()): Person {
  return { ...p, seen: toggleDay(p.seen, day) };
}

/** "Falei hoje" (N17.3): igual ao "Vi hoje", para ligação ou mensagem. */
export function toggleTalked(p: Person, day: string = todayISO()): Person {
  return { ...p, talked: toggleDay(p.talked, day) };
}

/** Último contato (visto ou falado). */
export const lastSeen = (p: Person): string | null => {
  const a = p.seen[0] ?? null;
  const b = p.talked[0] ?? null;
  return a && b ? (a > b ? a : b) : a ?? b;
};

/** Último contato, dizendo se foi visto ou falado ("viu" ganha no mesmo dia). */
export function lastContact(p: Person): { day: string; how: 'viu' | 'falou' } | null {
  const day = lastSeen(p);
  return day ? { day, how: p.seen[0] === day ? 'viu' : 'falou' } : null;
}

/** Dias entre duas datas AAAA-MM-DD (b − a). */
export function daysBetween(a: string, b: string): number {
  return Math.round((fromISO(b).getTime() - fromISO(a).getTime()) / 86400000);
}

/** "hoje", "ontem", "há 5 dias", "há 3 semanas", "há 2 meses". */
export function agoLabel(day: string, today: string = todayISO()): string {
  const n = daysBetween(day, today);
  if (n <= 0) return 'hoje';
  if (n === 1) return 'ontem';
  if (n < 14) return `há ${n} dias`;
  if (n < 60) return `há ${Math.floor(n / 7)} semanas`;
  if (n < 730) return `há ${Math.floor(n / 30)} meses`;
  return `há ${Math.floor(n / 365)} anos`;
}

export interface BirthdayView {
  person: Person;
  /** Data do próximo aniversário (hoje conta). */
  date: string;
  days: number;
  /** Idade que vai fazer, se o ano for conhecido. */
  age: number | null;
}

/** Data do aniversário num ano. 29/02 vira 28/02 em ano que não é bissexto. */
export function birthdayOn(mmdd: string, year: number): string {
  const [m, d] = mmdd.split('-').map(Number);
  const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const day = m === 2 && d === 29 && !leap ? 28 : d;
  return `${year}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Próximo aniversário a partir de hoje. 29/02 vira 28/02 em ano que não é bissexto. */
export function nextBirthday(p: Person, today: string = todayISO()): BirthdayView | null {
  if (!p.birthday) return null;
  const y = Number(today.slice(0, 4));
  let date = birthdayOn(p.birthday, y);
  if (date < today) date = birthdayOn(p.birthday, y + 1);
  const age = p.birthYear ? Number(date.slice(0, 4)) - p.birthYear : null;
  return { person: p, date, days: daysBetween(today, date), age };
}

/** Aniversários em ordem: o mais perto primeiro. */
export function upcomingBirthdays(people: Person[], today: string = todayISO()): BirthdayView[] {
  return people.map((p) => nextBirthday(p, today)).filter((b): b is BirthdayView => b !== null).sort((a, b) => a.days - b.days || a.person.name.localeCompare(b.person.name, 'pt-BR'));
}

/** "hoje", "amanhã", "em 3 dias", "em 2 meses". */
export function inLabel(days: number): string {
  if (days === 0) return 'hoje';
  if (days === 1) return 'amanhã';
  if (days < 45) return `em ${days} dias`;
  return `em ${Math.round(days / 30)} meses`;
}

/** Sugestões de "o que ela é": as que você já usou primeiro, depois as padrão (sem repetir). */
export function relationOptions(people: Person[]): string[] {
  const used = people.map((p) => p.relation.trim().toLowerCase()).filter(Boolean);
  return [...new Set([...used, ...DEFAULT_RELATIONS])];
}

/** Pessoas de um grupo (ou todas), em ordem alfabética. */
export function peopleOf(people: Person[], group: PersonGroup | 'todas'): Person[] {
  return people.filter((p) => group === 'todas' || p.group === group).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}

/** Para a tela Visitas: quem você não vê há mais tempo primeiro (nunca visto vem antes de tudo). */
export function byLongestAway(people: Person[]): Person[] {
  return [...people].sort((a, b) => (lastSeen(a) ?? '').localeCompare(lastSeen(b) ?? '') || a.name.localeCompare(b.name, 'pt-BR'));
}

// ---------- Intervalo de contato (N17.3) ----------

/** De quanto em quanto tempo quer ver ou falar (dias; 0 = sem lembrete). */
export const EVERY: { value: number; label: string; short: string }[] = [
  { value: 0, label: 'Sem lembrete', short: 'sem lembrete' },
  { value: 7, label: 'Toda semana', short: 'toda semana' },
  { value: 15, label: 'A cada 15 dias', short: 'a cada 15 dias' },
  { value: 30, label: 'Todo mês', short: 'todo mês' },
  { value: 90, label: 'A cada 3 meses', short: 'a cada 3 meses' },
];
const EVERY_IDS = new Set(EVERY.map((e) => e.value));
export const everyLabel = (n: number): string => EVERY.find((e) => e.value === n)?.short ?? 'sem lembrete';

export interface ContactView {
  person: Person;
  /** Dia em que o prazo vence (último contato + intervalo; sem contato, conta do dia em que entrou na lista). */
  due: string;
  /** Dias desde o último contato (ou desde que entrou na lista). */
  away: number;
  /** Dias além do prazo (negativo = ainda no prazo). */
  late: number;
}

/** Situação do contato com a pessoa (null sem intervalo). */
export function contactStatus(p: Person, today: string = todayISO()): ContactView | null {
  if (!p.every) return null;
  const base = lastSeen(p) ?? (isDay(p.createdAt.slice(0, 10)) ? p.createdAt.slice(0, 10) : today);
  const due = addDays(base, p.every);
  return { person: p, due, away: Math.max(0, daysBetween(base, today)), late: daysBetween(due, today) };
}

/** Compromisso que se repete só segura o aviso perto do dia (senão o "todo ano" calaria o ano inteiro). */
export const MEET_REPEAT_DAYS = 31;

/** Quem já tem encontro marcado de hoje em diante: visita (na ficha) ou compromisso com a pessoa (na Agenda). */
export function withMeeting(people: Person[], events: CalendarEvent[], today: string = todayISO()): Set<string> {
  const near = addDays(today, MEET_REPEAT_DAYS);
  const out = new Set(people.filter((p) => p.visit && p.visit.date >= today).map((p) => p.id));
  for (const e of events) if (e.people?.length && e.date >= today && (!e.serie || e.date <= near)) e.people.forEach((id) => out.add(id));
  return out;
}

/** Quem passou do prazo, o mais atrasado primeiro. Encontro marcado daqui para a frente segura o aviso. */
export function overdueContacts(people: Person[], today: string = todayISO(), events: CalendarEvent[] = []): ContactView[] {
  const soon = withMeeting(people, events, today);
  return people
    .filter((p) => !soon.has(p.id))
    .map((p) => contactStatus(p, today))
    .filter((c): c is ContactView => c !== null && c.late > 0)
    .sort((a, b) => b.late - a.late || a.person.name.localeCompare(b.person.name, 'pt-BR'));
}

/** "5 dias", "3 semanas", "2 meses". */
export function spanLabel(n: number): string {
  if (n < 14) return `${n} ${n === 1 ? 'dia' : 'dias'}`;
  if (n < 60) return `${Math.floor(n / 7)} semanas`;
  if (n < 730) return `${Math.floor(n / 30)} meses`;
  return `${Math.floor(n / 365)} anos`;
}

/** Texto do aviso, com o nome primeiro (não some no corte): "Vó Maria: faz 5 semanas sem contato". */
export function contactNoticeTitle(c: ContactView): string {
  return `${c.person.name.trim() || 'Sem nome'}: faz ${spanLabel(c.away)} sem contato`;
}

/** Letra ou emoji do avatar. */
export const avatarOf = (p: Pick<Person, 'emoji' | 'name'>): string => p.emoji.trim() || p.name.trim().charAt(0).toUpperCase() || '?';

const digits = (phone: string) => phone.replace(/\D/g, '');
/** Link para ligar (null sem telefone). */
export const telHref = (phone: string): string | null => (digits(phone).length >= 8 ? `tel:+${digits(phone).length <= 11 ? '55' : ''}${digits(phone)}` : null);
/** Link do WhatsApp (número brasileiro ganha o 55 na frente). */
export const whatsHref = (phone: string): string | null => {
  const n = digits(phone);
  if (n.length < 10) return null;
  return `https://wa.me/${n.length <= 11 ? '55' : ''}${n}`;
};

// ---------- Agenda e avisos (N17.2) ----------

/** Quantos dias antes o sino avisa (padrão do N17.2). */
export const BIRTHDAY_AHEAD = 3;

const firstName = (p: Person) => p.name.trim() || 'Sem nome';

/**
 * Aniversários que Pessoas mantém na Agenda: o deste ano e o do próximo (todo ano, sem precisar repetir).
 * `origin` abre a pessoa na tela Aniversários. Com o módulo guardado, nada entra.
 */
export function birthdayEvents(d: AppData, today: string = todayISO()): CalendarEvent[] {
  if (d.settings.hiddenModules.includes('pessoas')) return [];
  const y = Number(today.slice(0, 4));
  const out: CalendarEvent[] = [];
  for (const p of d.people) {
    if (!p.birthday) continue;
    for (const year of [y, y + 1]) {
      const age = p.birthYear ? year - p.birthYear : null;
      out.push({
        id: `pes-a-${p.id}-${year}`,
        title: `🎂 Aniversário: ${firstName(p)}${age && age > 0 ? ` (${age})` : ''}`,
        date: birthdayOn(p.birthday, year),
        time: '',
        location: '',
        description: p.relation ? `Aniversário (${p.relation})` : 'Aniversário',
        origin: `aniversarios/abrir-${p.id}`,
      });
    }
  }
  return out;
}

/** Deixa a Agenda igual a Pessoas (cria, atualiza e tira). O 🔔 escolhido na Agenda fica. Sem mudança, devolve o mesmo objeto. */
export function syncBirthdayEvents(d: AppData, today: string = todayISO()): AppData {
  const want = birthdayEvents(d, today);
  const byId = new Map(want.map((e) => [e.id, e]));
  let changed = false;
  const kept = d.events.flatMap((e) => {
    const w = byId.get(e.id);
    if (!w) {
      if (e.origin?.startsWith('aniversarios/')) {
        changed = true;
        return [];
      }
      return [e];
    }
    byId.delete(e.id);
    if (e.title === w.title && e.date === w.date && e.time === w.time && e.description === w.description && e.origin === w.origin) return [e];
    changed = true;
    return [e.remind === undefined ? { ...w, location: e.location } : { ...w, location: e.location, remind: e.remind }];
  });
  if (byId.size) changed = true;
  return changed ? { ...d, events: [...kept, ...byId.values()] } : d;
}

export interface BirthdayNotice {
  person: Person;
  date: string;
  days: number;
  age: number | null;
}

/** Aniversários para o sino: hoje e nos próximos 3 dias. */
export function birthdayNotices(people: Person[], today: string = todayISO(), ahead = BIRTHDAY_AHEAD): BirthdayNotice[] {
  return upcomingBirthdays(people, today).filter((b) => b.days <= ahead);
}

/** Texto do aviso: "Hoje é aniversário da Ana (faz 30)" / "Aniversário do João em 3 dias". */
export function birthdayNoticeTitle(b: BirthdayNotice): string {
  const who = firstName(b.person);
  return b.days === 0 ? `Hoje é aniversário de ${who}` : `Aniversário de ${who} ${inLabel(b.days)}`;
}

// ---------- Visita marcada na Agenda (N17.3) ----------

/** Visitas marcadas de hoje em diante viram compromisso (`origin` abre a pessoa na tela Visitas). */
export function visitEvents(d: AppData, today: string = todayISO()): CalendarEvent[] {
  if (d.settings.hiddenModules.includes('pessoas')) return [];
  return d.people
    .filter((p) => p.visit && p.visit.date >= today)
    .map((p) => ({
      id: `pes-v-${p.id}-${p.visit!.date}`,
      title: `🤝 Visita: ${firstName(p)}`,
      date: p.visit!.date,
      time: p.visit!.time,
      location: '',
      description: p.relation ? `Visita (${p.relation})` : 'Visita',
      origin: `visitas/abrir-${p.id}`,
      people: [p.id],
    }));
}

/**
 * Deixa a Agenda igual às visitas marcadas. As que já passaram ficam como lembrança,
 * menos as de quem saiu da lista. Local e 🔔 escolhidos na Agenda ficam. Sem mudança, devolve o mesmo objeto.
 */
export function syncVisitEvents(d: AppData, today: string = todayISO()): AppData {
  const want = visitEvents(d, today);
  const byId = new Map(want.map((e) => [e.id, e]));
  const ids = new Set(d.people.map((p) => p.id));
  let changed = false;
  const kept = d.events.flatMap((e) => {
    if (!e.origin?.startsWith('visitas/')) return [e];
    const w = byId.get(e.id);
    if (!w) {
      if (e.date >= today || !ids.has(e.origin.slice('visitas/abrir-'.length))) {
        changed = true;
        return [];
      }
      return [e];
    }
    byId.delete(e.id);
    if (e.title === w.title && e.time === w.time && e.description === w.description && e.people?.[0] === w.people?.[0]) return [e];
    changed = true;
    return [{ ...w, location: e.location, ...(e.remind === undefined ? {} : { remind: e.remind }) }];
  });
  if (byId.size) changed = true;
  return changed ? { ...d, events: [...kept, ...byId.values()] } : d;
}

/** Aniversários e visitas de Pessoas na Agenda. */
export const syncPeopleEvents = (d: AppData, today: string = todayISO()): AppData => syncVisitEvents(syncBirthdayEvents(d, today), today);

// ---------- Vida fora do celular (N17.4) ----------

/** Frases leves do Início. Aparecem de vez em quando (1 dia a cada `OFFLINE_EVERY`). */
export const OFFLINE_PHRASES = [
  'O melhor do dia pode estar fora da tela.',
  'Que tal um café com alguém que você gosta?',
  'Uma mensagem curta já aproxima.',
  'Às vezes, o melhor plano é estar com alguém.',
  'Olhar nos olhos vale mais que rolar a tela.',
  'Quem faz falta? Um "oi" já basta.',
];
export const OFFLINE_EVERY = 3;
/** Minutos seguidos no app até aparecer o convite de mandar mensagem. */
export const LONG_SESSION_MIN = 20;

const dayNum = (day: string) => Math.round(fromISO(day).getTime() / 86400000);

/** Frase do Início de hoje, ou null nos outros dias (sem lista de pessoas, ela não aparece). */
export function offlinePhrase(people: Person[], today: string = todayISO()): string | null {
  if (!people.length) return null;
  const n = dayNum(today);
  if (((n % OFFLINE_EVERY) + OFFLINE_EVERY) % OFFLINE_EVERY !== 0) return null;
  const i = Math.floor(n / OFFLINE_EVERY);
  return OFFLINE_PHRASES[((i % OFFLINE_PHRASES.length) + OFFLINE_PHRASES.length) % OFFLINE_PHRASES.length];
}

/** Alguém para mandar mensagem: quem passou do prazo primeiro, senão quem você não vê há mais tempo.
 *  Null sem pessoas ou se você já viu ou falou com alguém hoje (o convite já foi atendido). */
export function messageInvite(people: Person[], today: string = todayISO(), events: CalendarEvent[] = []): Person | null {
  if (!people.length || people.some((p) => p.seen.includes(today) || p.talked.includes(today))) return null;
  return overdueContacts(people, today, events)[0]?.person ?? byLongestAway(people)[0];
}

export interface WeekCompany {
  person: Person;
  seen: number;
  talked: number;
}

/** Com quem você esteve na semana (de `start` a `end`, inclusive): quem viu primeiro, depois quem mais falou. */
export function weekCompany(people: Person[], start: string, end: string): WeekCompany[] {
  const inWeek = (d: string) => d >= start && d <= end;
  return people
    .map((p) => ({ person: p, seen: p.seen.filter(inWeek).length, talked: p.talked.filter(inWeek).length }))
    .filter((c) => c.seen + c.talked > 0)
    .sort((a, b) => b.seen - a.seen || b.talked - a.talked || a.person.name.localeCompare(b.person.name, 'pt-BR'));
}

// ---------- N17.5b: widget "Faz tempo que não vê" ----------

/** Sem intervalo escolhido, entra no widget quem você não vê nem fala há este tanto de dias. */
export const MISS_DAYS = 30;
/** Quantas pessoas o widget mostra no máximo. */
export const MISS_MAX = 3;

export interface MissView {
  person: Person;
  /** Dias desde o último contato (ou desde que entrou na lista). */
  away: number;
  /** Ainda sem nenhum "Vi hoje" ou "Falei hoje". */
  never: boolean;
}

/** Quem faz tempo que você não vê: primeiro quem passou do prazo escolhido; depois, sem intervalo,
 *  quem está há 30 dias ou mais sem contato. Fica fora quem tem encontro marcado, quem já foi visto
 *  ou falado hoje e quem está dentro do prazo. Tom carinhoso: só mostra, nunca cobra. */
export function missingPeople(people: Person[], today: string = todayISO(), max = MISS_MAX, events: CalendarEvent[] = []): MissView[] {
  const soon = withMeeting(people, events, today);
  const late: { v: MissView; late: number }[] = [];
  const quiet: MissView[] = [];
  for (const p of people) {
    if (soon.has(p.id)) continue;
    const last = lastSeen(p);
    const base = last ?? (isDay(p.createdAt.slice(0, 10)) ? p.createdAt.slice(0, 10) : today);
    const away = Math.max(0, daysBetween(base, today));
    if (away === 0) continue;
    const v = { person: p, away, never: !last };
    if (p.every) {
      const c = contactStatus(p, today)!;
      if (c.late > 0) late.push({ v, late: c.late });
    } else if (away >= MISS_DAYS) quiet.push(v);
  }
  const byName = (a: MissView, b: MissView) => a.person.name.localeCompare(b.person.name, 'pt-BR');
  late.sort((a, b) => b.late - a.late || byName(a.v, b.v));
  quiet.sort((a, b) => b.away - a.away || byName(a, b));
  return [...late.map((x) => x.v), ...quiet].slice(0, max);
}

/** Linha do widget: "faz 5 semanas" ou "ainda sem encontro anotado". */
export const missLabel = (m: MissView): string => (m.never ? 'ainda sem encontro anotado' : `faz ${spanLabel(m.away)}`);

// ---------- N17.5b: Diário (com quem foi o dia) ----------

/** Nomes das pessoas marcadas num registro, na ordem da lista (quem saiu da lista some). */
export function peopleNames(people: Person[], ids: string[] | undefined): string[] {
  if (!ids?.length) return [];
  return people.filter((p) => ids.includes(p.id)).map((p) => p.name.trim()).filter(Boolean);
}

// ---------- N17.7: compromisso com pessoas e "Ver no mapa" ----------

/** "Pedro", "Pedro e Ana", "Pedro, Ana e Lu". */
export const joinNames = (n: string[]): string => (n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} e ${n[n.length - 1]}`);

/** Ids de pessoas guardados num compromisso, só os que ainda estão na lista (sem repetir). */
export function eventPeople(people: Person[], ids: string[] | undefined): Person[] {
  if (!ids?.length) return [];
  return people.filter((p) => ids.includes(p.id) && p.name.trim());
}

/** Compromissos de hoje em diante com a pessoa (para "Próximos com ela" no perfil). */
export function eventsWith(events: CalendarEvent[], personId: string, today: string = todayISO(), max = 5): CalendarEvent[] {
  return oncePerSeries(events
    .filter((e) => e.date >= today && e.people?.includes(personId))
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '00:00').localeCompare(b.time || '00:00')))
    .slice(0, max);
}

/** 4E: "Fotos juntos": as fotos dos registros do Diário em que a pessoa foi marcada, da mais nova para a mais antiga. */
export function photosWith(journal: JournalEntry[], personId: string): Photo[] {
  return journal
    .filter((e) => e.photos.length > 0 && e.people?.includes(personId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .flatMap((e) => e.photos);
}

/** Quantos dias depois do compromisso a pergunta "Você viu…?" ainda aparece. */
export const MET_ASK_DAYS = 2;

export interface MetAsk {
  event: CalendarEvent;
  /** Pessoas do compromisso ainda sem "Vi" naquele dia. */
  people: Person[];
}

/**
 * Depois do dia (de ontem até `MET_ASK_DAYS` atrás), pergunta leve se viu as pessoas do compromisso.
 * Quem já tem "Vi" naquele dia fica de fora; nada é marcado sozinho.
 */
export function metAsks(d: AppData, today: string = todayISO()): MetAsk[] {
  if (d.settings.hiddenModules.includes('pessoas')) return [];
  const from = addDays(today, -MET_ASK_DAYS);
  const out: MetAsk[] = [];
  for (const e of d.events) {
    if (!e.people?.length || e.date >= today || e.date < from) continue;
    const people = eventPeople(d.people, e.people).filter((p) => !p.seen.includes(e.date));
    if (people.length) out.push({ event: e, people });
  }
  return out.sort((a, b) => b.event.date.localeCompare(a.event.date));
}

/** "Você viu Pedro e Ana?" (o nome do compromisso vai na linha de baixo). */
export function metAskTitle(a: MetAsk): string {
  return `Você viu ${joinNames(a.people.map(firstName))}?`;
}

/** Rótulo do botão: "Vi" para uma pessoa, "Vi os dois", "Vi todos". */
export const metAskYes = (n: number): string => (n === 1 ? 'Vi' : n === 2 ? 'Vi os dois' : 'Vi todos');

/** Marca "Vi" num dia para estas pessoas (só quem ainda não tem). Sem mudança, devolve o mesmo objeto. */
export function seeOn(d: AppData, ids: string[], day: string): AppData {
  const need = (p: Person) => ids.includes(p.id) && !p.seen.includes(day);
  return d.people.some(need) ? { ...d, people: d.people.map((p) => (need(p) ? toggleSeen(p, day) : p)) } : d;
}

/** Desfazer do `seeOn`. */
export function unseeOn(d: AppData, ids: string[], day: string): AppData {
  return { ...d, people: d.people.map((p) => (ids.includes(p.id) && p.seen.includes(day) ? toggleSeen(p, day) : p)) };
}

/** Marca "Vi" no dia do compromisso para as pessoas dele (só quem ainda não tem). */
export function markMet(d: AppData, eventId: string): AppData {
  const e = d.events.find((x) => x.id === eventId);
  return e?.people?.length ? seeOn(d, e.people, e.date) : d;
}

/**
 * E79: "Com quem foi o dia" conta como Vi no dia do registro. Devolve quem ainda não tinha o Vi.
 * Ao editar, só vale para quem entrou agora (ou se o dia do registro mudou): corrigir um texto antigo
 * não marca ninguém, nem volta um Vi que foi desfeito. Dia no futuro não conta.
 */
export function journalMet(d: AppData, e: JournalEntry, before?: JournalEntry, today: string = todayISO()): { day: string; people: Person[] } {
  const dayOfEntry = (x: JournalEntry) => toISO(new Date(x.createdAt));
  const day = dayOfEntry(e);
  if (d.settings.hiddenModules.includes('pessoas') || day > today) return { day, people: [] };
  const had = before && dayOfEntry(before) === day ? before.people ?? [] : [];
  return { day, people: eventPeople(d.people, e.people).filter((p) => !had.includes(p.id) && !p.seen.includes(day) && toggleSeen(p, day).seen.includes(day)) };
}

/** O texto do Local é um link (http ou https)? */
export const isLink = (s: string): boolean => /^https?:\/\/\S+$/i.test(s.trim());

/** Link do Google Maps (ou de outro mapa) reconhecido. */
export const isMapLink = (s: string): boolean => isLink(s) && /(google\.[a-z.]+\/maps|maps\.google\.|maps\.app\.goo\.gl|goo\.gl\/maps|waze\.com|openstreetmap\.org)/i.test(s);

/** "Ver no mapa": o próprio link, ou uma busca do texto no Google Maps. Vazio → null. */
export function mapUrl(location: string): string | null {
  const t = location.trim();
  if (!t) return null;
  if (isLink(t)) return t;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t)}`;
}

/** Como mostrar o Local: link vira "Link do Google Maps" (ou "Link do mapa"); texto fica como está. */
export function locationLabel(location: string): string {
  const t = location.trim();
  if (!isLink(t)) return t;
  if (/google|goo\.gl/i.test(t)) return 'Google Maps';
  return isMapLink(t) ? 'Link do mapa' : 'Link do local';
}
