/**
 * Pessoas (N17.1): quem importa e o que a pessoa é para você.
 * Regras puras: grupos, sugestões de "o que ela é", próximo aniversário, último encontro e links de contato.
 * N17.2: aniversários entram sozinhos na Agenda (este ano e o próximo) e avisam no sino (no dia e 3 dias antes).
 * Intervalo de visitas e avisos de contato ficam para o N17.3.
 */
import type { AppData, CalendarEvent, Person, PersonGroup } from './types.ts';
import { fromISO, todayISO, uid } from './utils.ts';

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
  return { id: uid(), name: '', relation: '', group, emoji: '', birthday: null, birthYear: null, why: '', phone: '', seen: [], createdAt: new Date().toISOString() };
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
    const seen = Array.isArray(p.seen) ? [...new Set(p.seen.filter(isDay))].sort().reverse().slice(0, SEEN_MAX) : [];
    return {
      id: p.id as string,
      name: str(p.name, 80),
      relation: str(p.relation, 40),
      group: GROUP_IDS.has(p.group as PersonGroup) ? (p.group as PersonGroup) : 'outros',
      emoji: str(p.emoji, 8),
      birthday: validBirthday(p.birthday),
      birthYear: year,
      why: str(p.why, 300),
      phone: str(p.phone, 30),
      seen,
      createdAt: typeof p.createdAt === 'string' ? p.createdAt : new Date(0).toISOString(),
    };
  });
}

/** Salva a pessoa e já acerta os aniversários na Agenda (N17.2). */
export function savePerson(p: Person) {
  return (d: AppData): AppData =>
    syncBirthdayEvents({
      ...d,
      people: d.people.some((x) => x.id === p.id) ? d.people.map((x) => (x.id === p.id ? p : x)) : [...d.people, p],
    });
}

export function removePerson(id: string) {
  return (d: AppData): AppData => syncBirthdayEvents({ ...d, people: d.people.filter((p) => p.id !== id), deleted: { ...d.deleted, [id]: new Date().toISOString() } });
}

/** "Vi hoje" / "Falei hoje": guarda o dia (sem repetir). Tocar de novo no mesmo dia desfaz. */
export function toggleSeen(p: Person, day: string = todayISO()): Person {
  const seen = p.seen.includes(day) ? p.seen.filter((x) => x !== day) : [day, ...p.seen].sort().reverse().slice(0, SEEN_MAX);
  return { ...p, seen };
}

export const lastSeen = (p: Person): string | null => p.seen[0] ?? null;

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
