/**
 * M53.0: "O que o app sabe sobre você" (#/voce/sabe). Regra pura, sem interface, sem internet e sem IA.
 * - `toldFacts`: o que a pessoa contou (perfil, Conte sobre você e "Gostou?"), com o uso de verdade de cada resposta
 *   (as regras ficam em `profile.ts` e `practices.ts`; resposta que ainda não muda nada diz "Guardado no seu perfil").
 * - `learnedFacts`: o que os registros mostram nas últimas 8 semanas (M53.1; as contas de horário, constância e humor ficam em `perfilUso.ts`).
 *   "Não é bem assim" guarda o id em `profile.notSo`, e o app deixa de contar com aquilo. Cada grupo tem a sua chave em Configurações › Inteligência.
 */
import { behindFacts, moodFacts, mostFacts, periodText, timeFacts, type LearnedFact } from './perfilUso.ts';
import { calms, FEEL_MIN, FEEL_SHARE, feelId, feelings } from './practices.ts';
import {
  ABOUT_SCORES, AREAS, currentScores, DAY, daysText, ENJOYS, labelOf, learnFrom, learnOn, LEARN_KINDS, LIKES, listText, MONEY, QUITS, restLabel, SAVE, setAbout, setLike, setProfile, type AboutStep,
} from './profile.ts';
import type { AppData, LearnKind, Profile, Rotinas } from './types.ts';
import { todayISO } from './utils.ts';

/** Partes de um toque da casa do Você (Cliques rápidos). */
export type QuickKey = 'sobre' | 'dia' | 'livre' | 'prefiro' | 'areas' | 'dinheiro' | 'largar' | 'cuidados' | 'mais';

type Change = (d: AppData) => AppData;
export interface ToldFact {
  id: string;
  text: string;
  /** Para que o app usa. */
  use: string;
  /** Onde se corrige: um clique rápido, uma pergunta do Conte sobre você, as 5 notas ou a própria resposta (gostou ou não). */
  edit: { quick: QuickKey } | { about: AboutStep } | { scores: true } | { run: Change };
  erase: Change;
}
export type { LearnedFact };

const KEPT = 'Guardado no seu perfil';
const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const LIMIT_TEXT: Record<string, [text: string, use: string]> = {
  joelho: ['Tem dor no joelho', 'Usado para não sugerir corrida'],
  costas: ['Tem dor nas costas', 'Usado para sugerir o alongamento da lombar'],
  tempo: ['Tem pouco tempo', 'Usado para encurtar as sugestões'],
  ansiedade: ['Sente ansiedade', 'Usado para sugerir respiração'],
  sono: ['Dorme mal', 'Usado para sugerir desligar as telas'],
  semacademia: ['Não tem academia perto', 'Usado para sugerir treino em casa'],
  orcamento: ['Está com o orçamento apertado', 'Usado nas sugestões de dinheiro'],
};
const WORK_TEXT: Record<string, [text: string, use: string]> = {
  pequenas: ['Metas pequenas funcionam com você', 'Usado para encurtar as sugestões'],
  noite: ['Lembrete à noite funciona com você', 'Usado no horário de planejar o dia'],
  manha: ['Lembrete de manhã funciona com você', 'Usado no horário de planejar o dia'],
  desafios: ['Desafios funcionam com você', 'Usado para sugerir desafios de 7 dias'],
  progresso: ['Ver o progresso funciona com você', KEPT],
  junto: ['Fazer junto com alguém funciona com você', KEPT],
};

/** Tudo o que a pessoa contou, do que mais muda as sugestões para o que só fica guardado. */
export function toldFacts(d: Pick<AppData, 'profile'>): ToldFact[] {
  const p = d.profile;
  const a = p.about;
  const { best, busy, home } = a.rhythm;
  const out: ToldFact[] = [];
  const add = (on: unknown, f: ToldFact) => on && out.push(f);
  const set = (fn: (p: Profile) => Profile): Change => setProfile(fn);
  const names = (list: [string, string][], ks: string[]) => listText(ks.map((k) => low(labelOf(list, k))));

  add(best, {
    id: 'melhor', text: best === 'varia' ? 'A sua melhor hora varia' : `Rende melhor ${best === 'manha' ? 'de manhã' : best === 'tarde' ? 'à tarde' : 'à noite'}`, use: best === 'varia' ? KEPT : 'Usado no horário das sugestões',
    edit: { about: 'ritmo' }, erase: setAbout((x) => ({ ...x, rhythm: { ...x.rhythm, best: '' } })),
  });
  add(busy.length, {
    id: 'cheios', text: busy.length === 1 ? `${cap(daysText(busy))} é o dia mais cheio` : `${cap(daysText(busy))} são os dias mais cheios`, use: 'Usado para deixar esses dias mais leves',
    edit: { about: 'ritmo' }, erase: setAbout((x) => ({ ...x, rhythm: { ...x.rhythm, busy: [] } })),
  });
  add(home, { id: 'chega', text: `Chega em casa às ${home}`, use: 'Usado no horário do treino sugerido', edit: { about: 'ritmo' }, erase: setAbout((x) => ({ ...x, rhythm: { ...x.rhythm, home: '' } })) });
  for (const k of p.limits) {
    const [text, use] = LIMIT_TEXT[k] ?? [k, KEPT];
    add(true, { id: `cuidado:${k}`, text, use, edit: { quick: 'cuidados' }, erase: set((x) => ({ ...x, limits: x.limits.filter((y) => y !== k) })) });
  }
  add(a.fitness, {
    id: 'corpo', text: a.fitness === 'parado' ? 'O corpo está parado há um tempo' : a.fitness === 'sempre' ? 'Treina sempre' : 'Se mexe às vezes', use: a.fitness === 'asvezes' ? KEPT : 'Usado no tamanho do treino sugerido',
    edit: { about: 'corpo' }, erase: setAbout((x) => ({ ...x, fitness: '' })),
  });
  add(a.rest.length, {
    id: 'descanso', text: `Descansa com ${listText(a.rest.map((k) => low(restLabel(k))))}`, use: a.rest.some((k) => k !== 'celular') ? 'Usado para sugerir descanso nos dias cheios' : KEPT,
    edit: { about: 'corpo' }, erase: setAbout((x) => ({ ...x, rest: [] })),
  });
  for (const k of a.works) {
    const [text, use] = WORK_TEXT[k] ?? [k, KEPT];
    add(true, { id: `funciona:${k}`, text, use, edit: { about: 'funciona' }, erase: setAbout((x) => ({ ...x, works: x.works.filter((y) => y !== k) })) });
  }
  for (const [k, v] of Object.entries(p.practiceLikes.items))
    add(true, {
      id: `gostou:${k}`, text: `${v.like ? 'Gostou' : 'Não gostou'} de ${v.title}`, use: v.like ? 'Usado para indicar de novo' : 'Usado para não sugerir de novo',
      edit: { run: setLike(k, !v.like, v.title) }, erase: setLike(k, null, v.title),
    });
  const sc = currentScores(a);
  const scores = ABOUT_SCORES.filter((x) => sc[x.key] !== null);
  add(scores.length, {
    id: 'notas', text: `Como está: ${listText(scores.map((x) => `${low(x.label)} ${sc[x.key]}`))}`, use: 'Usado para sugerir pausas, sono e cuidados',
    edit: { scores: true }, erase: setAbout((x) => ({ ...x, checks: [], notes: {} })),
  });
  add(p.areas.length, { id: 'areas', text: `Quer melhorar: ${p.areas.map((k) => low(labelOf(AREAS, k))).join(', ')}`, use: 'Usado na ordem das sugestões', edit: { quick: 'areas' }, erase: set((x) => ({ ...x, areas: [] })) });
  // Os horários já nascem preenchidos: só contam como resposta depois da entrevista ou de mudar.
  add(p.onboarding.state === 'feito' || p.onboarding.step > 0 || p.wake !== '07:00' || p.sleep !== '23:00', {
    id: 'horarios', text: `Acorda às ${p.wake} e dorme às ${p.sleep}`, use: 'Usado nos horários das sugestões', edit: { quick: 'sobre' }, erase: set((x) => ({ ...x, wake: '07:00', sleep: '23:00' })),
  });
  add(p.free !== 20, { id: 'livre', text: `Tem ${p.free === 60 ? '1 hora livre' : `${p.free} min livres`} por dia`, use: p.free <= 10 ? 'Usado para encurtar as sugestões' : KEPT, edit: { quick: 'livre' }, erase: set((x) => ({ ...x, free: 20 })) });
  add(p.day.length, {
    id: 'dia', text: `Dia a dia: ${names(DAY, p.day)}`, use: p.day.includes('sentado') || p.day.includes('cuido') ? 'Usado para sugerir pausas' : KEPT, edit: { quick: 'dia' }, erase: set((x) => ({ ...x, day: [] })),
  });
  add(p.quits.length, { id: 'largar', text: `Quer largar: ${names(QUITS, p.quits)}`, use: 'Usado para sugerir trocas', edit: { quick: 'largar' }, erase: set((x) => ({ ...x, quits: [] })) });
  add(p.likes.length, { id: 'prefere', text: `Prefere: ${names(LIKES, p.likes)}`, use: p.likes.includes('casa') ? 'Usado para sugerir treino em casa' : KEPT, edit: { quick: 'prefiro' }, erase: set((x) => ({ ...x, likes: [] })) });
  add(p.money.challenge, {
    id: 'dinheiro', text: `Dinheiro: ${low(labelOf(MONEY, p.money.challenge))}`, use: p.money.challenge === 'ok' ? KEPT : 'Usado nas sugestões de dinheiro',
    edit: { quick: 'dinheiro' }, erase: set((x) => ({ ...x, money: { ...x.money, challenge: '' } })),
  });
  add(p.money.saveFor && p.money.saveFor !== 'nada', {
    id: 'juntar', text: `Quer juntar para: ${low(labelOf(SAVE, p.money.saveFor))}`, use: 'Usado para sugerir a caixinha', edit: { quick: 'dinheiro' }, erase: set((x) => ({ ...x, money: { ...x.money, saveFor: '', amount: null } })),
  });
  add(a.enjoys.length, {
    id: 'gostos', text: `Gosta de ${names(ENJOYS, a.enjoys)}`, use: a.enjoys.some((k) => ['caminhar', 'natureza', 'musica'].includes(k)) ? 'Usado para juntar às sugestões' : KEPT, edit: { about: 'gostos' }, erase: setAbout((x) => ({ ...x, enjoys: [] })),
  });
  add(a.wishes.length, { id: 'desejos', text: `Quer trazer para a vida: ${listText(a.wishes.map(low))}`, use: 'Usado para sugerir metas', edit: { about: 'desejos' }, erase: setAbout((x) => ({ ...x, wishes: [] })) });
  add(p.name.trim(), { id: 'nome', text: `Gosta de ser chamado(a) de ${p.name.trim()}`, use: 'Usado no "Bom dia" do Início', edit: { quick: 'sobre' }, erase: set((x) => ({ ...x, name: '' })) });
  add(a.routine.manha || a.routine.tarde || a.routine.noite, {
    id: 'rotina', text: 'Contou como é a sua rotina', use: a.routine.noite ? 'A noite é usada na sugestão de desligar as telas' : KEPT, edit: { about: 'rotina' }, erase: setAbout((x) => ({ ...x, routine: { manha: '', tarde: '', noite: '' } })),
  });
  add(p.notes.trim(), { id: 'mais', text: `Algo mais: ${p.notes.trim()}`, use: KEPT, edit: { quick: 'mais' }, erase: set((x) => ({ ...x, notes: '' })) });
  add(a.story.trim(), { id: 'historia', text: 'Escreveu a sua história', use: 'Só você lê: não entra nas sugestões', edit: { about: 'historia' }, erase: setAbout((x) => ({ ...x, story: '' })) });
  return out;
}

const times = (n: number, of: number) => `${n} de ${of} vezes`;
/** Etiqueta do humor: em quantos dias precisa aparecer para virar frase. */
const TAG_MIN = 3;

/** Como a pessoa costuma terminar cada prática. */
function feelFacts(d: AppData, today: string): LearnedFact[] {
  const from = learnFrom(d.profile, today);
  return feelings(d.sessions.filter((s) => s.date >= from)).flatMap((f): LearnedFact[] => {
    const mind = f.type === 'meditacao' || f.type === 'respiracao';
    const base = { id: feelId(f.key), kind: 'sentiu' as const };
    if (calms(f)) return [{ ...base, text: mind ? `${f.title} te deixa mais calmo(a)` : `${f.title}: você costuma terminar bem`, from: times(f.calmo, f.total) }];
    if (f.total >= FEEL_MIN && f.agitado / f.total >= FEEL_SHARE) return [{ ...base, text: mind ? `${f.title} não costuma te acalmar` : `${f.title}: você costuma terminar cansado(a)`, from: times(f.agitado, f.total) }];
    return [];
  });
}

/** A etiqueta que mais aparece nos dias difíceis e nos dias bons. */
function tagFacts(d: AppData, today: string): LearnedFact[] {
  const from = learnFrom(d.profile, today);
  const moods = Object.entries(d.moods).filter(([day]) => day >= from && day <= today).map(([, m]) => m);
  return ([['dificil', moods.filter((m) => m.v <= 2), 'difíceis'], ['bom', moods.filter((m) => m.v >= 4), 'bons']] as const).flatMap(([id, days, where]): LearnedFact[] => {
    const count = new Map<string, number>();
    for (const m of days) for (const t of m.tags) count.set(t, (count.get(t) ?? 0) + 1);
    const [tag, n] = [...count].sort((x, y) => y[1] - x[1])[0] ?? ['', 0];
    if (n < TAG_MIN || n / days.length < 0.5) return [];
    return [{ id: `humor:${id}:${tag}`, kind: 'humor', text: `${tag} aparece nos dias ${where}`, from: `${n} dos ${days.length} dias com humor ${id === 'bom' ? 'bom' : 'baixo'}, ${periodText(from, today)}` }];
  });
}

const LEARN: Record<LearnKind, (d: AppData, today: string) => LearnedFact[]> = {
  horarios: timeFacts,
  mais: mostFacts,
  falta: behindFacts,
  humor: (d, today) => [...moodFacts(d, today), ...tagFacts(d, today)],
  sentiu: feelFacts,
};

/** O que os registros mostram, na ordem dos grupos. `d` já vem sem os módulos trancados com o PIN (o humor não aparece com o Diário trancado). */
export function learnedFacts(d: AppData, today: string = todayISO()): LearnedFact[] {
  return LEARN_KINDS.filter((k) => learnOn(d.profile, k.id)).flatMap((k) => LEARN[k.id](d, today)).filter((f) => !d.profile.notSo.includes(f.id));
}

/** "Não é bem assim": a frase sai e o app deixa de contar com ela. */
export const notSo = (id: string): Change => setProfile((p) => ({ ...p, notSo: p.notSo.includes(id) ? p.notSo : [...p.notSo, id] }));
export const allSo: Change = setProfile((p) => ({ ...p, notSo: [] }));
/** M62a: volta só as frases tiradas de uma tela (as do Seu retrato começam com `retrato:`). */
export const showAgain = (prefix: string): Change => setProfile((p) => ({ ...p, notSo: p.notSo.filter((id) => !id.startsWith(prefix)) }));

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x);
type Keyed = { id: string };
const keyed = (x: unknown): x is Keyed[] => Array.isArray(x) && x.every((i) => isObj(i) && typeof i.id === 'string');
/** Em listas, item por item: sai o que foi criado, volta o que saiu, e o que veio depois fica. */
function mendList(now: Keyed[], before: Keyed[], after: Keyed[]): Keyed[] {
  const [old, made] = [new Map(before.map((x) => [x.id, x])), new Map(after.map((x) => [x.id, x]))];
  const out = now.filter((x) => old.has(x.id) || !made.has(x.id)).map((x) => (old.has(x.id) && made.has(x.id) ? (mend(x, old.get(x.id), made.get(x.id)) as Keyed) : x));
  before.forEach((x, i) => {
    if (!made.has(x.id) && !out.some((o) => o.id === x.id)) out.splice(Math.min(i, out.length), 0, x);
  });
  return out;
}
/** Volta só o que mudou de `before` para `after`, em cima de `now` (o que foi respondido depois continua). */
function mend(now: unknown, before: unknown, after: unknown): unknown {
  if (before === after) return now;
  if (keyed(now) && keyed(before) && keyed(after)) return mendList(now, before, after);
  if (!isObj(now) || !isObj(before) || !isObj(after)) return before;
  return Object.fromEntries([...new Set([...Object.keys(now), ...Object.keys(before)])].map((k) => [k, mend(now[k], before[k], after[k])]).filter(([, v]) => v !== undefined));
}
/** M53.3: o Desfazer entre dois momentos dos dados, em qualquer parte do app. */
export function undoBetween(before: AppData, after: AppData): Change {
  return (x) => mend(x, before, after) as AppData;
}
/** O Desfazer de uma mudança no perfil ou na rotina. O aviso fica um tempo na tela: ele não pode levar embora o que veio depois. */
export function undoOf(d: AppData, change: Change): Change {
  const after = change(d);
  return (x) => ({ ...x, profile: mend(x.profile, d.profile, after.profile) as Profile, rotinas: mend(x.rotinas, d.rotinas, after.rotinas) as Rotinas });
}
