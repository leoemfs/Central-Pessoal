/**
 * N13 (pacote 1b): entrevista da Metamorfose. Regra pura, sem interface.
 * 1) "O que a Central já sabe de você", tirado dos dados (sem IA, sempre com a origem).
 * 2) Perguntas só do que falta (uma por tela), retrospectiva do ano e organização das pendências.
 * 3) Diagnóstico de contexto (não clínico), que alimenta a proposta (pacote 2).
 * As respostas ficam em `Metamorfose.answers` (id da pergunta → texto; várias escolhas juntas por " · ").
 */
import type { AppData, Metamorfose, Task } from './types.ts';
import { consistency } from './habits.ts';
import { keepRoutineLink } from './rotinaAgenda.ts';
import { fmtDuration, lastDays, nightsAverage, waterOn, waterSetup } from './saude.ts';
import { addDays } from './utils.ts';

export type Area = 'habitos' | 'sono' | 'agua' | 'rotina' | 'tarefas' | 'diario' | 'financas' | 'estudos' | 'voce' | 'metamorfose';

/** Um fato que a Central já sabe, com a área de origem (ícone e atalho). */
export interface Fact {
  area: Area;
  label: string;
  text: string;
  /** Pede atenção (laranja). */
  warn?: boolean;
}


const SEP = ' · ';
export const splitAnswer = (v: string | undefined): string[] => (v ? v.split(SEP).map((s) => s.trim()).filter(Boolean) : []);
export const joinAnswer = (list: string[]): string => list.join(SEP);

type Data = Pick<AppData, 'habits' | 'health' | 'rotinas' | 'tasks' | 'journal' | 'boxes' | 'profile' | 'metamorfoses'> & Partial<Pick<AppData, 'study'>>;

/** Tempo livre por dia só conta como sabido se a pessoa respondeu a entrevista do Você (o padrão é 20 min). */
const knownFree = (d: Pick<AppData, 'profile'>) => (d.profile.onboarding.state === 'feito' && d.profile.free > 0 ? d.profile.free : null);

const activeHabits = (d: Pick<AppData, 'habits'>) => d.habits.filter((h) => !h.archivedAt);

/** Sono médio das últimas 2 semanas (minutos), ou null sem registros. */
export function sleepAvg(d: Pick<AppData, 'health'>, today: string): number | null {
  return nightsAverage(d, lastDays(today, 14));
}

/** Dias das últimas 2 semanas com a meta de água batida (só os dias com algum registro contam). */
export function waterDays(d: Pick<AppData, 'health' | 'habits'>, today: string): { hit: number; logged: number } {
  const goal = waterSetup(d).goal;
  let hit = 0;
  let logged = 0;
  for (const day of lastDays(today, 14)) {
    const v = waterOn(d, day);
    if (v > 0) logged++;
    if (goal > 0 && v >= goal) hit++;
  }
  return { hit, logged };
}

/** Pendências antigas: tarefas abertas atrasadas ou sem prazo há mais de 60 dias. As mais antigas primeiro. */
export function pendencias(d: Pick<AppData, 'tasks'>, today: string): Task[] {
  const old = addDays(today, -60);
  return d.tasks
    .filter((t) => !t.done && (t.due ? t.due < today : t.createdAt.slice(0, 10) < old))
    .sort((a, b) => (a.due ?? a.createdAt).localeCompare(b.due ?? b.createdAt));
}

/** "O que a Central já sabe de você": só o que existe nos dados, nada inventado. */
export function knownFacts(d: Data, today: string): Fact[] {
  const out: Fact[] = [];
  const year = today.slice(0, 4);
  const habits = activeHabits(d);
  if (habits.length) {
    const scored = habits.map((h) => ({ h, c: h.kind === 'abandonar' ? null : consistency(h, today) })).filter((x) => x.c !== null) as { h: (typeof habits)[number]; c: number }[];
    const best = scored.sort((a, b) => b.c - a.c)[0];
    out.push({
      area: 'habitos', label: 'Hábitos',
      text: `${habits.length} ativo${habits.length === 1 ? '' : 's'}${best ? `; o mais constante é ${best.h.name} (${Math.round(best.c * 100)}% em 30 dias)` : ''}`,
      warn: habits.length >= 6,
    });
  }
  const archived = d.habits.filter((h) => h.archivedAt?.startsWith(year));
  if (archived.length) out.push({ area: 'habitos', label: 'Deixou de lado', text: archived.map((h) => h.name).slice(0, 4).join(', ') });

  const sl = sleepAvg(d, today);
  if (sl !== null) out.push({ area: 'sono', label: 'Sono', text: `média de ${fmtDuration(sl)} por noite nas últimas 2 semanas`, warn: sl < 7 * 60 });
  const w = waterDays(d, today);
  if (w.logged) out.push({ area: 'agua', label: 'Água', text: `meta batida em ${w.hit} de 14 dias`, warn: w.hit < 7 });
  const models = d.rotinas.models.length;
  out.push(models
    ? { area: 'rotina', label: 'Rotina', text: `${models} modelo${models === 1 ? '' : 's'} de dia em Rotinas` }
    : { area: 'rotina', label: 'Rotina', text: 'ainda sem modelo de dia em Rotinas', warn: true });

  const open = d.tasks.filter((t) => !t.done).length;
  const late = pendencias(d, today).length;
  const doneYear = d.tasks.filter((t) => t.done && t.doneAt?.startsWith(year)).length;
  if (open || doneYear) out.push({ area: 'tarefas', label: 'Tarefas', text: `${doneYear} concluída${doneYear === 1 ? '' : 's'} em ${year}; ${open} aberta${open === 1 ? '' : 's'}${late ? `, ${late} antiga${late === 1 ? '' : 's'}` : ''}`, warn: late >= 5 });
  const entries = d.journal.filter((j) => j.createdAt.startsWith(year)).length;
  if (entries) out.push({ area: 'diario', label: 'Diário', text: `${entries} registro${entries === 1 ? '' : 's'} em ${year}` });
  if (d.boxes.length) out.push({ area: 'financas', label: 'Caixinhas', text: d.boxes.map((b) => b.name).slice(0, 3).join(', ') });

  const p = d.profile;
  if (knownFree(d)) out.push({ area: 'voce', label: 'Tempo livre', text: `cerca de ${freeText(p.free)} por dia` });
  if (p.areas.length) out.push({ area: 'voce', label: 'Quer melhorar', text: p.areas.slice(0, 4).join(', ') });
  if (p.about.wishes.length) out.push({ area: 'voce', label: 'Quer trazer para a vida', text: p.about.wishes.slice(0, 3).join(', ') });
  if (p.about.works.includes('pequenas')) out.push({ area: 'voce', label: 'Funciona com você', text: 'metas pequenas' });

  const past = d.metamorfoses.filter((m) => m.status === 'encerrada').length;
  if (past) out.push({ area: 'metamorfose', label: 'Metamorfoses', text: `${past} anterior${past === 1 ? '' : 'es'}` });
  return out;
}

export const freeText = (min: number) => (min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}` : `${min} min`);

// ---------- Perguntas ----------

export type QPart = 'voce' | 'retro';
export interface Question {
  id: string;
  part: QPart;
  title: string;
  hint: string;
  /** Fichas de escolha; sem fichas = texto livre. */
  options?: string[];
  /** Escolhe só uma. */
  single?: boolean;
  /** Já sabido pelos dados: a pergunta não aparece. */
  known?: (d: Data) => boolean;
}

export const QUESTIONS: Question[] = [
  { id: 'mudar', part: 'voce', title: 'O que você mais gostaria de mudar no próximo ano?', hint: 'Marque até três. Pouco é melhor que muito.', options: ['Saúde', 'Sono', 'Dinheiro', 'Estudos', 'Trabalho', 'Relações', 'Casa', 'Lazer'], known: (d) => d.profile.areas.length > 0 },
  { id: 'energia', part: 'voce', title: 'O que mais consome a sua energia hoje?', hint: 'Ajuda a proposta a não pesar onde já pesa.', options: ['Trabalho', 'Celular e redes', 'Preocupação com dinheiro', 'Sono ruim', 'Casa e tarefas', 'Pessoas'] },
  { id: 'negligencia', part: 'voce', title: 'O que você está deixando de lado?', hint: 'Sem culpa: é só para saber por onde começar.', options: ['Saúde', 'Exercício', 'Amigos e família', 'Descanso', 'Estudos', 'Dinheiro', 'Lazer'] },
  { id: 'tempo', part: 'voce', title: 'Quanto tempo por dia você tem para você?', hint: 'Define o limite da proposta. Dá para mudar depois.', options: ['15 min', '30 min', '1 h', '2 h ou mais'], single: true, known: (d) => knownFree(d) !== null },
  { id: 'estilo', part: 'voce', title: 'Prefere mudanças pequenas ou projetos estruturados?', hint: 'Os dois funcionam; muda o jeito da proposta.', options: ['Mudanças pequenas', 'Um pouco de cada', 'Projetos estruturados'], single: true, known: (d) => d.profile.about.works.includes('pequenas') },
  { id: 'tentou', part: 'voce', title: 'O que você tentou várias vezes e não manteve?', hint: 'Não é fracasso: mostra o que precisa de outro jeito.', options: ['Acordar cedo', 'Academia', 'Dieta', 'Ler', 'Meditar', 'Guardar dinheiro'] },
  { id: 'conquistas', part: 'retro', title: 'Quais foram as suas conquistas neste ano?', hint: 'Grandes ou pequenas.' },
  { id: 'naoSaiu', part: 'retro', title: 'O que não saiu como planejado?', hint: 'Só para entender, não para cobrar.' },
  { id: 'aprendeu', part: 'retro', title: 'O que você aprendeu?', hint: 'Sobre você, sobre o trabalho, sobre a vida.' },
  { id: 'deixar', part: 'retro', title: 'O que quer deixar para trás?', hint: 'Um hábito, um peso, uma preocupação.' },
];

/** Opções extras de uma pergunta tiradas dos dados (ex.: hábitos arquivados em "tentou"). */
export function dataOptions(d: Pick<AppData, 'habits'>, q: Question): string[] {
  if (q.id !== 'tentou') return [];
  return [...new Set(d.habits.filter((h) => h.archivedAt).map((h) => h.name))].filter((n) => !q.options?.includes(n)).slice(0, 6);
}

/** Perguntas que aparecem: só as que os dados ainda não respondem. */
export function openQuestions(d: Data): Question[] {
  return QUESTIONS.filter((q) => !q.known?.(d));
}

/** Telas da entrevista, na ordem: o que já sabe → perguntas → organização → diagnóstico. */
export type Screen = { kind: 'sabe' } | { kind: 'q'; q: Question } | { kind: 'org' } | { kind: 'diag' };
export function screens(d: Data): Screen[] {
  return [{ kind: 'sabe' }, ...openQuestions(d).map((q) => ({ kind: 'q' as const, q })), { kind: 'org' }, { kind: 'diag' }];
}

/** Entrevista concluída (marca em answers). */
export const DONE_KEY = '_entrevista';
export const interviewDone = (m: Pick<Metamorfose, 'answers'>) => !!m.answers[DONE_KEY];

/** Quantas perguntas abertas já têm resposta. */
export function progress(d: Data, m: Pick<Metamorfose, 'answers'>): { done: number; total: number } {
  const qs = openQuestions(d);
  return { done: qs.filter((q) => (m.answers[q.id] ?? '').trim()).length, total: qs.length };
}

/** Tela para "Continuar": a primeira pergunta sem resposta (ou o diagnóstico, se tudo respondido). */
export function resumeAt(d: Data, m: Pick<Metamorfose, 'answers'>): number {
  const list = screens(d);
  if (!Object.keys(m.answers).length) return 0;
  const i = list.findIndex((s) => s.kind === 'q' && !(m.answers[s.q.id] ?? '').trim());
  return i < 0 ? list.length - 1 : i;
}

/** Grava a resposta de uma pergunta na edição (texto vazio apaga). */
export function setAnswer(d: AppData, id: string, key: string, value: string): AppData {
  const stamp = new Date().toISOString();
  return {
    ...d,
    metamorfoses: d.metamorfoses.map((m) => {
      if (m.id !== id) return m;
      const answers = { ...m.answers };
      if (value.trim()) answers[key] = value.trim();
      else delete answers[key];
      return { ...m, answers, updatedAt: stamp };
    }),
  };
}

// ---------- Organização ----------

export type OrgChoice = 'feito' | 'adiar' | 'deixar';
/** Resolve uma pendência no registro original: concluir, adiar 1 semana ou deixar ir (sai da lista). */
export function settlePending(d: AppData, taskId: string, choice: OrgChoice, today: string): AppData {
  if (choice === 'deixar') return { ...d, tasks: d.tasks.filter((t) => t.id !== taskId) };
  return {
    ...d,
    tasks: d.tasks.map((t) => (t.id !== taskId ? t : choice === 'feito' ? { ...t, done: true, doneAt: today } : keepRoutineLink({ ...t, due: addDays(today, 7) }))),
  };
}

// ---------- Diagnóstico ----------

export interface DiagLine {
  title: string;
  text: string;
  warn?: boolean;
}

/** Minutos livres por dia: do Você, ou da resposta "tempo". */
export function freeMinutes(d: Pick<AppData, 'profile'>, m: Pick<Metamorfose, 'answers'>): number | null {
  const f = knownFree(d);
  if (f) return f;
  const t = m.answers.tempo;
  return t === '15 min' ? 15 : t === '30 min' ? 30 : t === '1 h' ? 60 : t === '2 h ou mais' ? 120 : null;
}

/** Sono pede atenção: média abaixo de 7 h, nota baixa no último check do Você ou "Sono ruim" na entrevista. */
export function sleepNeedsCare(d: Pick<AppData, 'health' | 'profile'>, m: Pick<Metamorfose, 'answers'>, today: string): boolean {
  const sl = sleepAvg(d, today);
  const note = d.profile.about.checks.at(-1)?.scores.sono ?? null;
  return (sl !== null && sl < 7 * 60) || (note !== null && note <= 2) || splitAnswer(m.answers.energia).includes('Sono ruim');
}

/** Diagnóstico de contexto (não clínico): base sono · água · rotina, carga, foco e cuidado. Sempre com o porquê. */
export function diagnosis(d: Data, m: Pick<Metamorfose, 'answers'>, today: string): DiagLine[] {
  const out: DiagLine[] = [];
  const sl = sleepAvg(d, today);
  out.push(sleepNeedsCare(d, m, today)
    ? { title: 'Sono', text: 'Pede atenção: vira prioridade e a proposta acrescenta menos.', warn: true }
    : { title: 'Sono', text: sl !== null ? `Em dia (${fmtDuration(sl)} em média).` : 'Sem registros: a proposta sugere anotar as noites na Saúde.' });
  const w = waterDays(d, today);
  out.push(w.logged
    ? { title: 'Água', text: w.hit >= 7 ? `Meta batida em ${w.hit} de 14 dias.` : `Meta batida em ${w.hit} de 14 dias: entra na base.`, warn: w.hit < 7 }
    : { title: 'Água', text: 'Sem registros: entra na base, com a meta da Saúde.', warn: true });
  out.push(d.rotinas.models.length
    ? { title: 'Rotina', text: 'Já há modelo de dia: a proposta encaixa os hábitos no tempo livre.' }
    : { title: 'Rotina', text: 'Sem modelo de dia: a proposta cria um modelo da Metamorfose em Rotinas.', warn: true });

  const n = activeHabits(d).length;
  const free = freeMinutes(d, m);
  out.push(n >= 6
    ? { title: 'Carga', text: `${n} hábitos ativos: a proposta começa sugerindo pausar ou integrar, antes de criar.`, warn: true }
    : { title: 'Carga', text: `${n} hábito${n === 1 ? '' : 's'} ativo${n === 1 ? '' : 's'}${free ? ` e ${freeText(free)} livres por dia` : ''}: cabe começar com 1 a 3 hábitos pequenos.` });

  const focus = d.profile.areas.length ? d.profile.areas : splitAnswer(m.answers.mudar);
  if (focus.length) out.push({ title: 'Foco', text: focus.slice(0, 3).join(', ') });
  const care = [...new Set([...splitAnswer(m.answers.energia), ...splitAnswer(m.answers.negligencia)])];
  if (care.length) out.push({ title: 'Cuidado', text: `Pesa ou ficou de lado: ${care.slice(0, 4).join(', ')}.` });
  const tried = splitAnswer(m.answers.tentou);
  if (tried.length) out.push({ title: 'Outro jeito', text: `${tried.slice(0, 3).join(', ')}: se voltar, começa menor.` });
  const small = d.profile.about.works.includes('pequenas') || m.answers.estilo === 'Mudanças pequenas';
  if (small || m.answers.estilo) out.push({ title: 'Estilo', text: small ? 'Mudanças pequenas.' : m.answers.estilo! });
  const late = pendencias(d, today).length;
  if (late) out.push({ title: 'Pendências', text: `${late} antiga${late === 1 ? '' : 's'} ainda aberta${late === 1 ? '' : 's'}.`, warn: late >= 5 });
  return out;
}
