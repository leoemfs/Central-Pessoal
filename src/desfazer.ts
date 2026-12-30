/**
 * C44: o Desfazer de quem apaga com um toque (cochilo, noite, combinado, entrega, preço, item, etiqueta, motivo, categoria).
 * Cada função devolve só o que saiu, no lugar de antes, sem mexer no que mudou depois.
 */
import { addNap } from './saude.ts';
import type { AppData, ListItem, Meeting, Nap, PriceEntry, SleepEntry, StudyData, WorkProject } from './types.ts';

/** Põe `item` de volta na posição `at`. Se ele já está na lista (voltou por outro aparelho), nada muda. */
export function putBack<T>(list: T[], item: T, at: number, same: (x: T) => boolean = (x) => x === item): T[] {
  if (list.some(same)) return list;
  const i = at < 0 ? list.length : Math.min(at, list.length);
  return [...list.slice(0, i), item, ...list.slice(i)];
}
/** O mesmo, para o que tem `id`. */
const putBackId = <T extends { id: string }>(list: T[], item: T, at: number) => putBack(list, item, at, (x) => x.id === item.id);

type Change = (d: AppData) => AppData;

/** Cochilo: a lista do dia é por horário. */
export const napBack = (day: string, nap: Nap): Change => (d) => ((d.health.naps[day] ?? []).some((n) => n.start === nap.start && n.end === nap.end) ? d : addNap(day, nap)(d));

/** Noite de sono: só se o dia continua vazio. */
export const sleepBack = (day: string, e: SleepEntry): Change => (d) => (d.health.sleep[day] ? d : { ...d, health: { ...d.health, sleep: { ...d.health.sleep, [day]: e } } });

/** Combinado de uma reunião. */
export const todoBack = (meetingId: string, todo: Meeting['todos'][number], at: number): Change => (d) => ({
  ...d,
  career: { ...d.career, meetings: d.career.meetings.map((m) => (m.id === meetingId ? { ...m, todos: putBackId(m.todos, todo, at) } : m)) },
});

/** Entrega de um projeto (a lista dele, para salvar com o projeto). */
export const deliveryBack = (p: WorkProject, x: WorkProject['deliveries'][number], at: number): WorkProject => ({ ...p, deliveries: putBackId(p.deliveries, x, at) });

/** Preço anotado. */
export const priceBack = (e: PriceEntry, at: number): Change => (d) => ({ ...d, prices: putBackId(d.prices, e, at) });

/** Item de uma lista. */
export const itemBack = (listId: string, item: ListItem, at: number): Change => (d) => ({ ...d, lists: d.lists.map((l) => (l.id === listId ? { ...l, items: putBackId(l.items, item, at) } : l)) });

/** Etiqueta do Humor, com a estrela se ela estava fixada. `was` são os ajustes de antes de apagar. */
export const moodTagBack = (tag: string, was: Pick<AppData['settings'], 'moodTags' | 'moodPinned'>): Change => (d) => ({
  ...d,
  settings: {
    ...d.settings,
    moodTags: putBack(d.settings.moodTags, tag, was.moodTags.indexOf(tag)),
    moodPinned: was.moodPinned.includes(tag) ? putBack(d.settings.moodPinned, tag, was.moodPinned.indexOf(tag)) : d.settings.moodPinned,
  },
});

/** Motivo de Quero aprender: volta também nos temas que eram dele e continuam sem motivo. */
export function reasonBack(name: string, was: Pick<StudyData, 'wishCats' | 'wishes'>) {
  const mine = new Set(was.wishes.filter((w) => w.cat === name).map((w) => w.id));
  return (s: StudyData): StudyData => ({ ...s, wishCats: putBack(s.wishCats, name, was.wishCats.indexOf(name)), wishes: s.wishes.map((w) => (mine.has(w.id) && !w.cat ? { ...w, cat: name } : w)) });
}

/** Categoria das músicas: volta também nas músicas que eram dela e continuam sem categoria. */
export function musicCatBack(name: string, was: Pick<StudyData, 'musicCats' | 'music'>) {
  const mine = new Set(was.music.filter((m) => m.cat === name).map((m) => m.id));
  return (s: StudyData): StudyData => ({ ...s, musicCats: putBack(s.musicCats, name, was.musicCats.indexOf(name)), music: s.music.map((m) => (mine.has(m.id) && !m.cat ? { ...m, cat: name } : m)) });
}
