/**
 * Carreira (N8): regras puras das vagas e candidaturas.
 * Etapas em andamento: interesse → enviei → entrevista → proposta.
 * Encerrar: contratado, não passei ou desisti (a vaga vai para "Encerradas").
 */
import { normalizeFiles } from './attachments.ts';
import type { ResumeItem, ResumeKind } from './types';
import type { AppData, CalendarEvent, CareerChange, CareerGoal, CareerChangeKind, CareerData, JobApp, JobOutcome, JobStage, Meeting, MeetingKind, ProjectStatus, WorkProject } from './types';
import { editIncome } from './incomes.ts';
import { emptyCvHead, normalizeCvHead } from './curriculoPdf.ts';
import { addDays, relativeDay } from './utils.ts';

export const STAGES: { id: JobStage; label: string }[] = [
  { id: 'interesse', label: 'Interesse' },
  { id: 'enviei', label: 'Enviei' },
  { id: 'entrevista', label: 'Entrevista' },
  { id: 'proposta', label: 'Proposta' },
];

export const OUTCOMES: { id: JobOutcome; label: string; tone: 'green' | 'red' | 'gray' }[] = [
  { id: 'contratado', label: 'Contratado', tone: 'green' },
  { id: 'naopassei', label: 'Não passei', tone: 'red' },
  { id: 'desisti', label: 'Desisti', tone: 'gray' },
];

const STAGE_IDS = STAGES.map((s) => s.id);
const OUTCOME_IDS = OUTCOMES.map((o) => o.id);

export const stageLabel = (s: JobStage | JobOutcome) => STAGES.find((x) => x.id === s)?.label ?? OUTCOMES.find((x) => x.id === s)?.label ?? s;
export const stageIndex = (s: JobStage) => STAGE_IDS.indexOf(s);

export function emptyCareer(): CareerData {
  return { jobs: [], changes: [], meetings: [], projects: [], resume: [], cvHead: emptyCvHead(), goals: [] };
}

const isRec = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === 'string' ? v : '');
const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

const CHANGE_KINDS: CareerChangeKind[] = ['entrada', 'promocao', 'aumento', 'novoemprego'];
const MEETING_KINDS: MeetingKind[] = ['reuniao', 'umum', 'apresentacao', 'feedback', 'avaliacao'];

function normalizeChange(c: Record<string, unknown>): CareerChange {
  return {
    id: c.id as string,
    date: c.date as string,
    kind: CHANGE_KINDS.includes(c.kind as CareerChangeKind) ? (c.kind as CareerChangeKind) : 'aumento',
    role: str(c.role),
    company: str(c.company),
    salary: typeof c.salary === 'number' && c.salary > 0 ? c.salary : 0,
    note: str(c.note),
  };
}

function normalizeMeeting(m: Record<string, unknown>): Meeting {
  return {
    id: m.id as string,
    kind: MEETING_KINDS.includes(m.kind as MeetingKind) ? (m.kind as MeetingKind) : 'reuniao',
    title: str(m.title),
    with: str(m.with),
    date: m.date as string,
    time: str(m.time),
    notes: str(m.notes),
    todos: (Array.isArray(m.todos) ? m.todos : []).filter(isRec).filter((t) => typeof t.id === 'string').map((t) => ({ id: t.id as string, text: str(t.text), done: t.done === true })),
    link: str(m.link),
    files: normalizeFiles(m.files),
    repeatDays: typeof m.repeatDays === 'number' && m.repeatDays > 0 ? Math.round(m.repeatDays) : 0,
    projectIds: Array.isArray(m.projectIds) ? m.projectIds.filter((x): x is string => typeof x === 'string') : [],
    nextCreated: m.nextCreated === true,
    originalDate: isDate(m.originalDate) && m.originalDate !== m.date ? m.originalDate : null,
    eventId: typeof m.eventId === 'string' ? m.eventId : null,
    remind: m.remind !== false,
  };
}

const PROJECT_STATUS: ProjectStatus[] = ['andando', 'parado', 'concluido'];
function normalizeProject(p: Record<string, unknown>): WorkProject {
  return {
    id: p.id as string,
    name: str(p.name),
    area: str(p.area),
    deadline: isDate(p.deadline) ? p.deadline : null,
    status: PROJECT_STATUS.includes(p.status as ProjectStatus) ? (p.status as ProjectStatus) : 'andando',
    deliveries: (Array.isArray(p.deliveries) ? p.deliveries : [])
      .filter(isRec)
      .filter((x) => typeof x.id === 'string')
      .map((x) => ({ id: x.id as string, text: str(x.text), date: isDate(x.date) ? x.date : null, done: x.done === true })),
    notes: str(p.notes),
    link: str(p.link),
    createdAt: typeof p.createdAt === 'string' ? p.createdAt : new Date().toISOString(),
  };
}

const withIdDate = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v : []).filter(isRec).filter((x) => typeof x.id === 'string' && isDate(x.date));

/** N10.1: metas de carreira (moram em Objetivos). */
export function normalizeCareerGoal(r: Record<string, unknown>): CareerGoal {
  const str = (v: unknown) => (typeof v === 'string' ? v : '');
  const date = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
  const steps = (Array.isArray(r.steps) ? r.steps : [])
    .filter((s): s is Record<string, unknown> => typeof s === 'object' && s !== null && typeof (s as Record<string, unknown>).id === 'string')
    .map((s) => ({ id: s.id as string, text: str(s.text), done: s.done === true }));
  return { id: r.id as string, area: r.area === 'voce' ? 'voce' : 'carreira', title: str(r.title), note: str(r.note), deadline: date(r.deadline), steps, doneAt: date(r.doneAt), createdAt: str(r.createdAt) };
}

export function normalizeCareer(raw: unknown): CareerData {
  const r = isRec(raw) ? raw : {};
  const changes = withIdDate(r.changes).map(normalizeChange);
  const meetings = withIdDate(r.meetings).map(normalizeMeeting);
  const projects = (Array.isArray(r.projects) ? r.projects : []).filter(isRec).filter((p) => typeof p.id === 'string').map(normalizeProject);
  const jobs = (Array.isArray(r.jobs) ? r.jobs : []).filter(isRec).filter((j) => typeof j.id === 'string');
  return {
    changes,
    meetings,
    projects,
    goals: (Array.isArray(r.goals) ? r.goals : []).filter(isRec).filter((x) => typeof x.id === 'string').map(normalizeCareerGoal),
    cvHead: normalizeCvHead(r.cvHead),
    resume: (Array.isArray(r.resume) ? r.resume : []).filter(isRec).filter((x) => typeof x.id === 'string').map(normalizeResumeItem),
    jobs: jobs.map((j): JobApp => {
      const stage = STAGE_IDS.includes(j.stage as JobStage) ? (j.stage as JobStage) : 'interesse';
      const outcome = OUTCOME_IDS.includes(j.outcome as JobOutcome) ? (j.outcome as JobOutcome) : null;
      const history = (Array.isArray(j.history) ? j.history : [])
        .filter(isRec)
        .filter((h) => isDate(h.date) && (STAGE_IDS.includes(h.stage as JobStage) || OUTCOME_IDS.includes(h.stage as JobOutcome)))
        .map((h) => ({ stage: h.stage as JobStage | JobOutcome, date: h.date as string }));
      return {
        id: j.id as string,
        company: str(j.company),
        role: str(j.role),
        link: str(j.link),
        salary: str(j.salary),
        notes: str(j.notes),
        stage,
        next: str(j.next),
        nextDate: isDate(j.nextDate) ? j.nextDate : null,
        nextTime: str(j.nextTime),
        eventId: typeof j.eventId === 'string' ? j.eventId : null,
        outcome,
        closedAt: outcome && isDate(j.closedAt) ? j.closedAt : null,
        history,
        files: normalizeFiles(j.files),
        createdAt: typeof j.createdAt === 'string' ? j.createdAt : new Date().toISOString(),
      };
    }),
  };
}

export function newJob(id: string, today: string, nowISO: string): JobApp {
  return {
    id,
    company: '',
    role: '',
    link: '',
    salary: '',
    notes: '',
    stage: 'interesse',
    next: '',
    nextDate: null,
    nextTime: '',
    eventId: null,
    outcome: null,
    closedAt: null,
    history: [{ stage: 'interesse', date: today }],
    createdAt: nowISO,
  };
}

export const isBlankJob = (j: JobApp) => !j.company.trim() && !j.role.trim() && !j.files?.length;
export const isOpen = (j: JobApp) => j.outcome === null;

/** Muda a etapa (para frente ou para trás) e registra no histórico. */
export function setStage(j: JobApp, stage: JobStage, today: string): JobApp {
  if (j.stage === stage && isOpen(j)) return j;
  return { ...j, stage, outcome: null, closedAt: null, history: [...j.history, { stage, date: today }] };
}

/** O próximo passo marcado já aconteceu? Hoje com hora, só depois dela. */
const stepIsPast = (j: JobApp, today: string, now: string) => j.nextDate !== null && (j.nextDate < today || (j.nextDate === today && (!j.nextTime || j.nextTime <= now)));

/** Muda a etapa; indo para frente, o passo que já passou sai (E79), para não ficar como atrasado. */
export function moveStage(j: JobApp, stage: JobStage, today: string, now = '23:59'): JobApp {
  const next = setStage(j, stage, today);
  return stageIndex(stage) > stageIndex(j.stage) && stepIsPast(j, today, now) ? { ...next, next: '', nextDate: null, nextTime: '' } : next;
}

/** Avança uma etapa; na última (proposta) não muda. */
export function advance(j: JobApp, today: string, now?: string): JobApp {
  const i = stageIndex(j.stage);
  return i >= STAGE_IDS.length - 1 ? j : moveStage(j, STAGE_IDS[i + 1], today, now);
}

/** Desfaz a mudança de etapa (e devolve o passo que saiu), sem mexer no resto da ficha. */
export function undoStage(before: JobApp) {
  return (d: AppData): AppData => {
    const j = d.career.jobs.find((x) => x.id === before.id);
    if (!j) return d;
    const { stage, history, outcome, closedAt, next, nextDate, nextTime } = before;
    return saveJob({ ...j, stage, history, outcome, closedAt, next, nextDate, nextTime })(d);
  };
}

/** Salário mensal escrito na vaga ("R$ 8.000", "8,5 mil", "7k"). Faixa, por hora, por ano ou "a combinar": null (melhor digitar). */
export function jobSalary(text: string): number | null {
  const t = text.toLowerCase();
  if (/hora|\/ ?h\b|\bano\b|anual|\bdia\b|di[áa]ria/.test(t)) return null;
  const found = t.match(/\d+(?:[.,]\d+)*(?:\s*(?:k|mil)\b)?/g) ?? [];
  if (found.length !== 1) return null;
  const thousands = /k|mil/.test(found[0]);
  const digits = found[0].replace(/[^\d.,]/g, '');
  // Ponto com 3 casas é milhar ("8.000"); com 1 ou 2, decimal ("8.5 mil").
  const value = Number(digits.replace(/\.(?=\d{3}(?:\D|$))/g, '').replace(',', '.')) * (thousands ? 1000 : 1);
  return Number.isFinite(value) && value >= 300 ? value : null;
}

/** A etapa seguinte; nulo na última (proposta). */
export const nextStage = (j: JobApp): JobStage | null => STAGE_IDS[stageIndex(j.stage) + 1] ?? null;

/** Encerra a vaga. O próximo passo some (não há mais o que fazer). */
export function closeJob(j: JobApp, outcome: JobOutcome, today: string): JobApp {
  return { ...j, outcome, closedAt: today, next: '', nextDate: null, nextTime: '', history: [...j.history, { stage: outcome, date: today }] };
}

/** Traz de volta uma vaga encerrada, na etapa em que estava. */
export function reopenJob(j: JobApp, today: string): JobApp {
  return { ...j, outcome: null, closedAt: null, history: [...j.history, { stage: j.stage, date: today }] };
}

/** Quantas vagas em andamento há em cada etapa. */
export function stageCounts(jobs: JobApp[]): Record<JobStage, number> {
  const out = { interesse: 0, enviei: 0, entrevista: 0, proposta: 0 } as Record<JobStage, number>;
  for (const j of jobs) if (isOpen(j)) out[j.stage]++;
  return out;
}

/** Data em que entrou na etapa atual (último registro dela no histórico). */
export function stageSince(j: JobApp): string | null {
  for (let i = j.history.length - 1; i >= 0; i--) if (j.history[i].stage === j.stage) return j.history[i].date;
  return null;
}

const dayDiff = (a: string, b: string) => Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 86400000);

/** "Enviei" há 7 dias ou mais e sem próximo passo marcado: vale cobrar um retorno. */
export function waitingDays(j: JobApp, today: string): number | null {
  if (!isOpen(j) || j.stage !== 'enviei' || j.nextDate) return null;
  const since = stageSince(j);
  if (!since) return null;
  const d = dayDiff(since, today);
  return d >= 7 ? d : null;
}

/**
 * Vagas em andamento na ordem de atenção: primeiro as com próximo passo datado (mais cedo antes),
 * depois as mais adiantadas no processo.
 */
export function openJobs(jobs: JobApp[]): JobApp[] {
  return jobs
    .filter(isOpen)
    .slice()
    .sort((a, b) => {
      if (a.nextDate && b.nextDate) return (a.nextDate + a.nextTime).localeCompare(b.nextDate + b.nextTime);
      if (a.nextDate) return -1;
      if (b.nextDate) return 1;
      return stageIndex(b.stage) - stageIndex(a.stage) || b.createdAt.localeCompare(a.createdAt);
    });
}

export function closedJobs(jobs: JobApp[]): JobApp[] {
  return jobs.filter((j) => !isOpen(j)).sort((a, b) => (b.closedAt ?? '').localeCompare(a.closedAt ?? ''));
}

export const jobTitle = (j: JobApp) => j.role.trim() || 'Vaga sem cargo';

/** O próximo passo numa linha (ou o aviso de vaga sem resposta). */
export function jobNextText(j: JobApp, today: string): string | null {
  if (j.nextDate) return `${j.next.trim() || 'Próximo passo'} · ${relativeDay(j.nextDate)}${j.nextTime ? `, ${j.nextTime}` : ''}`;
  const w = waitingDays(j, today);
  if (w) return `Sem resposta há ${w} dias: vale mandar uma mensagem?`;
  return j.next.trim() || null;
}

/** Título do compromisso do próximo passo de uma vaga. */
export function jobEventTitle(j: JobApp): string {
  const what = j.next.trim() || stageLabel(j.stage);
  const who = [j.role.trim(), j.company.trim()].filter(Boolean).join(' · ');
  return who ? `${what} (${who})` : what;
}

// ---------- Trabalho atual (N8.2) ----------

export const CHANGE_LABEL: Record<CareerChangeKind, string> = { entrada: 'Entrada', promocao: 'Promoção', aumento: 'Aumento', novoemprego: 'Novo emprego' };

/** Mudanças da mais antiga para a mais recente. */
export const sortedChanges = (cs: CareerChange[]) => cs.slice().sort((a, b) => a.date.localeCompare(b.date));

/** Trabalho atual: cargo e empresa da última mudança que os informou; salário da última com valor; desde quando está na empresa. */
export function currentWork(cs: CareerChange[]): { role: string; company: string; salary: number; since: string | null; roleSince: string | null } | null {
  const list = sortedChanges(cs);
  if (!list.length) return null;
  let role = '';
  let company = '';
  let salary = 0;
  let since: string | null = null;
  let roleSince: string | null = null;
  for (const c of list) {
    if (c.kind === 'entrada' || c.kind === 'novoemprego' || (c.company.trim() && c.company.trim() !== company)) since = c.date;
    if (c.company.trim()) company = c.company.trim();
    if (c.role.trim() && c.role.trim() !== role) {
      role = c.role.trim();
      roleSince = c.date;
    }
    if (c.salary > 0) salary = c.salary;
  }
  return { role, company, salary, since: since ?? list[0].date, roleSince };
}

/** Variação do salário de cada mudança em relação ao salário anterior (em %; null sem base). */
export function salaryChanges(cs: CareerChange[]): { change: CareerChange; pct: number | null }[] {
  let last = 0;
  return sortedChanges(cs).map((c) => {
    const pct = c.salary > 0 && last > 0 ? Math.round(((c.salary - last) / last) * 100) : null;
    if (c.salary > 0) last = c.salary;
    return { change: c, pct };
  });
}

/** "1 ano e 8 meses", "3 meses", "menos de 1 mês". */
export function tenure(since: string, today: string): string {
  const [y1, m1, d1] = since.split('-').map(Number);
  const [y2, m2, d2] = today.split('-').map(Number);
  let months = (y2 - y1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0);
  if (months < 1) return 'menos de 1 mês';
  const y = Math.floor(months / 12);
  months %= 12;
  const ys = y ? `${y} ano${y > 1 ? 's' : ''}` : '';
  const ms = months ? `${months} ${months > 1 ? 'meses' : 'mês'}` : '';
  return [ys, ms].filter(Boolean).join(' e ');
}

/** Receita mensal de salário em Finanças: a primeira ainda não recebida, de uma série cuja fonte ou descrição é "Salário", a partir da data. */
export function salaryIncomeFrom(d: AppData, from: string) {
  const sal = d.incomeSources.filter((s) => /sal[aá]rio/i.test(s.name)).map((s) => s.id);
  return d.incomes
    .filter((i) => i.seriesId && !i.receivedAt && i.date >= from && (sal.includes(i.sourceId) || /sal[aá]rio/i.test(i.description)))
    .sort((a, b) => a.date.localeCompare(b.date))[0] ?? null;
}

/** Atualiza o valor da receita de salário em Finanças a partir da data (esta e as próximas ainda não recebidas). */
export function applySalaryToFinance(d: AppData, amount: number, from: string): AppData {
  const inc = salaryIncomeFrom(d, from);
  if (!inc || amount <= 0) return d;
  return editIncome(d, inc.id, { description: inc.description, sourceId: inc.sourceId, amount, date: inc.date }, 'next');
}

// ---------- Reuniões ----------

export const MEETING_KINDS_UI: { id: MeetingKind; label: string }[] = [
  { id: 'reuniao', label: 'Reunião' },
  { id: 'umum', label: '1:1' },
  { id: 'apresentacao', label: 'Apresentação' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'avaliacao', label: 'Avaliação' },
];
export const meetingKindLabel = (k: MeetingKind) => MEETING_KINDS_UI.find((x) => x.id === k)?.label ?? 'Reunião';

export const REPEAT_OPTIONS: { days: number; label: string }[] = [
  { days: 0, label: 'Não repete' },
  { days: 7, label: 'Toda semana' },
  { days: 14, label: 'A cada 2 semanas' },
  { days: 28, label: 'A cada 4 semanas' },
];

export function newMeeting(id: string, date: string): Meeting {
  return { id, kind: 'reuniao', title: '', with: '', date, time: '', notes: '', todos: [], link: '', repeatDays: 0, projectIds: [], nextCreated: false, originalDate: null, eventId: null, remind: true };
}

export const meetingTitle = (m: Meeting) => m.title.trim() || meetingKindLabel(m.kind) + (m.with.trim() ? ` com ${m.with.trim()}` : '');
export const isBlankMeeting = (m: Meeting) => !m.title.trim() && !m.with.trim() && !m.notes.trim() && !m.todos.length && !m.link.trim() && !m.files?.length;

/** Próximas (a partir de hoje, mais cedo antes) e anteriores (mais recente antes). */
export function splitMeetings(ms: Meeting[], today: string) {
  const key = (m: Meeting) => m.date + (m.time || '99:99');
  return {
    upcoming: ms.filter((m) => m.date >= today).sort((a, b) => key(a).localeCompare(key(b))),
    past: ms.filter((m) => m.date < today).sort((a, b) => key(b).localeCompare(key(a))),
  };
}

/** Combinados ainda abertos, de todas as reuniões. */
/** O combinado que foi levado para a próxima da série mora na reunião mais nova (E79): aparece uma vez só nas listas. */
export function todoHomes(ms: Meeting[]): Map<string, string> {
  const home = new Map<string, Meeting>();
  for (const m of ms) for (const t of m.todos) if (!home.has(t.id) || m.date > home.get(t.id)!.date) home.set(t.id, m);
  return new Map([...home].map(([id, m]) => [id, m.id]));
}

export const openTodos = (ms: Meeting[]) => {
  const home = todoHomes(ms);
  return ms.flatMap((m) => m.todos.filter((t) => !t.done && home.get(t.id) === m.id).map((t) => ({ meeting: m, todo: t })));
};

/**
 * Próxima reunião da série: mesma pauta-base, N dias depois, sem anotações;
 * combinados não feitos vão junto, para cobrar na próxima. Os arquivos ficam na reunião em que foram usados.
 */
export function nextMeeting(m: Meeting, id: string): Meeting | null {
  if (!m.repeatDays) return null;
  // Adiada: a série continua no dia fixo (conta da data original).
  const base = m.originalDate ?? m.date;
  return { ...m, id, date: addDays(base, m.repeatDays), notes: '', files: [], todos: m.todos.filter((t) => !t.done), nextCreated: false, originalDate: null, eventId: null };
}

/** Série parada há mais tempo que isto não volta sozinha (duas vezes "A cada 4 semanas", com folga). */
export const SERIES_DAYS = 60;

/**
 * E79: passou o dia de uma reunião que se repete, a próxima nasce sozinha (de hoje em diante, no dia fixo da série).
 * Roda ao abrir o app (`store.tsx`). O id sai da série e da data: dois aparelhos criam a mesma reunião, não duas.
 * Quem já tocou em "Marcar a próxima", ou excluiu a próxima, não recebe outra.
 */
export function rollMeetings(d: AppData, today: string): AppData {
  const add: Meeting[] = [];
  const done = new Set<string>();
  for (const m of d.career.meetings) {
    if (!m.repeatDays || m.nextCreated || m.date >= today || isBlankMeeting(m) || dayDiff(m.date, today) > SERIES_DAYS) continue;
    let date = addDays(m.originalDate ?? m.date, m.repeatDays);
    while (date < today) date = addDays(date, m.repeatDays);
    const id = `${m.id.replace(/-r\d{4}-\d{2}-\d{2}$/, '')}-r${date}`;
    done.add(m.id);
    if (!d.deleted[id] && ![...d.career.meetings, ...add].some((x) => x.id === id)) add.push({ ...nextMeeting(m, id)!, date });
  }
  if (!done.size) return d;
  return { ...d, career: { ...d.career, meetings: [...add, ...d.career.meetings.map((m) => (done.has(m.id) ? { ...m, nextCreated: true } : m))] } };
}

/** Tira o combinado de todas as reuniões da série em que ele está. */
export function removeTodo(id: string) {
  return (d: AppData): AppData => ({ ...d, career: { ...d.career, meetings: d.career.meetings.map((m) => (m.todos.some((t) => t.id === id) ? { ...m, todos: m.todos.filter((t) => t.id !== id) } : m)) } });
}

/** Adia só esta reunião (N8.7): guarda o dia fixo; voltar para ele desfaz o adiamento. */
export function postponeMeeting(m: Meeting, date: string, time?: string): Meeting {
  const original = m.originalDate ?? m.date;
  return { ...m, date, time: time ?? m.time, originalDate: date === original ? null : original };
}

export function restoreMeetingDate(m: Meeting): Meeting {
  return m.originalDate ? { ...m, date: m.originalDate, originalDate: null } : m;
}


// ---------- Projetos do trabalho (N8.6) ----------

export const PROJECT_STATUS_UI: { id: ProjectStatus; label: string; tone: 'green' | 'orange' | 'gray' }[] = [
  { id: 'andando', label: 'Andando', tone: 'green' },
  { id: 'parado', label: 'Parado', tone: 'orange' },
  { id: 'concluido', label: 'Concluído', tone: 'gray' },
];

export function newProject(id: string, nowISO: string): WorkProject {
  return { id, name: '', area: '', deadline: null, status: 'andando', deliveries: [], notes: '', link: '', createdAt: nowISO };
}
export const isBlankProject = (p: WorkProject) => !p.name.trim() && !p.area.trim() && !p.deliveries.length && !p.notes.trim();
export const projectName = (p: WorkProject) => p.name.trim() || 'Projeto sem nome';

/** Entregas feitas/total e a próxima entrega aberta (com data, a mais cedo; senão a primeira sem data). */
export function projectProgress(p: WorkProject) {
  const done = p.deliveries.filter((d) => d.done).length;
  const open = p.deliveries.filter((d) => !d.done);
  const dated = open.filter((d) => d.date).sort((a, b) => a.date!.localeCompare(b.date!));
  return { done, total: p.deliveries.length, next: dated[0] ?? open[0] ?? null };
}

/** Em andamento primeiro (prazo mais cedo antes), depois parados; concluídos à parte. */
export function sortProjects(ps: WorkProject[]) {
  const rank = (p: WorkProject) => (p.status === 'andando' ? 0 : 1);
  const active = ps.filter((p) => p.status !== 'concluido').sort((a, b) => rank(a) - rank(b) || (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999'));
  return { active, done: ps.filter((p) => p.status === 'concluido') };
}

// ---------- Agenda automática (N8.5) ----------

/**
 * Compromissos que Carreira mantém na Agenda: reuniões, próximo passo das vagas em andamento,
 * prazo dos projetos não concluídos e entregas abertas com data.
 * `origin` é o endereço que abre a ficha de origem.
 */
export function careerEvents(c: CareerData): CalendarEvent[] {
  const out: CalendarEvent[] = [];
  const ev = (id: string, title: string, date: string, time: string, origin: string, description: string, remind?: boolean) =>
    out.push({ id, title, date, time, location: '', description, ...(remind === undefined ? {} : { remind }), origin: `carreira/${origin}` });
  for (const m of c.meetings) ev(m.eventId ?? `car-m-${m.id}`, meetingTitle(m), m.date, m.time, `abrir-m-${m.id}`, 'Reunião de Carreira', m.remind);
  for (const j of c.jobs) if (isOpen(j) && j.nextDate) ev(j.eventId ?? `car-j-${j.id}`, jobEventTitle(j), j.nextDate, j.nextTime, `abrir-j-${j.id}`, 'Vaga de Carreira');
  for (const p of c.projects) {
    if (p.status === 'concluido') continue;
    if (p.deadline) ev(`car-p-${p.id}`, `Prazo: ${projectName(p)}`, p.deadline, '', `abrir-p-${p.id}`, 'Projeto de Carreira');
    for (const d of p.deliveries) if (!d.done && d.date) ev(`car-e-${d.id}`, `Entrega: ${d.text.trim() || 'sem nome'} (${projectName(p)})`, d.date, '', `abrir-p-${p.id}`, 'Projeto de Carreira');
  }
  return out;
}

/**
 * Deixa a Agenda igual a Carreira: cria e atualiza os compromissos de Carreira e tira os que não existem mais.
 * Compromissos antigos do botão "Pôr na Agenda" (pelo eventId) passam a ser mantidos aqui.
 * O local escrito na Agenda é preservado. Sem mudanças, devolve o mesmo objeto.
 */
export function syncCareerEvents(d: AppData): AppData {
  const want = careerEvents(d.career);
  const byId = new Map(want.map((e) => [e.id, e]));
  let changed = false;
  const kept = d.events.flatMap((e) => {
    const w = byId.get(e.id);
    if (!w) {
      if (e.origin?.startsWith('carreira/')) {
        changed = true;
        return [];
      }
      return [e];
    }
    byId.delete(e.id);
    // 🔔: a reunião manda no sino; nos outros (vagas, projetos) vale o que foi escolhido na Agenda.
    const remind = w.remind ?? e.remind;
    const next = { ...w, location: e.location, ...(remind === undefined ? {} : { remind }) };
    if (e.title === next.title && e.date === next.date && e.time === next.time && e.origin === next.origin && e.description === next.description && e.remind === next.remind) return [e];
    changed = true;
    return [next];
  });
  if (byId.size) changed = true;
  return changed ? { ...d, events: [...kept, ...byId.values()] } : d;
}

/** Guarda a vaga (nova ou mudada) e deixa a Agenda igual. Serve à ficha da vaga e ao widget Vagas. */
export function saveJob(job: JobApp) {
  return (d: AppData): AppData => {
    const jobs = d.career.jobs.some((j) => j.id === job.id) ? d.career.jobs.map((j) => (j.id === job.id ? job : j)) : [job, ...d.career.jobs];
    return syncCareerEvents({ ...d, career: { ...d.career, jobs } });
  };
}

// ---------- Currículo e conquistas (N8.3) ----------

export const RESUME_KINDS: { id: ResumeKind; label: string; plural: string; icon: string; titleHint: string; orgHint: string; noteHint: string }[] = [
  { id: 'experiencia', label: 'Experiência', plural: 'Experiências', icon: 'briefcase', titleHint: 'Cargo', orgHint: 'Empresa', noteHint: 'O que fazia' },
  { id: 'formacao', label: 'Formação', plural: 'Formação', icon: 'book', titleHint: 'Curso (ex.: Administração)', orgHint: 'Instituição', noteHint: 'Detalhes' },
  { id: 'curso', label: 'Curso ou certificado', plural: 'Cursos e certificados', icon: 'cap', titleHint: 'Nome do curso', orgHint: 'Plataforma ou escola', noteHint: 'Carga horária, link do certificado…' },
  { id: 'idioma', label: 'Idioma', plural: 'Idiomas', icon: 'globe', titleHint: 'Idioma', orgHint: '', noteHint: 'Nível (básico, intermediário, avançado, fluente)' },
  { id: 'habilidade', label: 'Habilidade', plural: 'Habilidades', icon: 'bolt', titleHint: 'Habilidade (ex.: Excel avançado)', orgHint: '', noteHint: 'Detalhes' },
  { id: 'conquista', label: 'Conquista', plural: 'Conquistas', icon: 'star', titleHint: 'O que conquistou', orgHint: 'Onde', noteHint: 'Resultado (ex.: reduzi o tempo X em 30%)' },
];
const RESUME_IDS = RESUME_KINDS.map((k) => k.id);
const MONTH_RE = /^\d{4}-\d{2}$/;

export function normalizeResumeItem(x: Record<string, unknown>): ResumeItem {
  const month = (v: unknown) => (typeof v === 'string' && MONTH_RE.test(v) ? v : '');
  return {
    id: x.id as string,
    kind: RESUME_IDS.includes(x.kind as ResumeKind) ? (x.kind as ResumeKind) : 'conquista',
    title: str(x.title),
    org: (str(x.org)).replace('(CP Hub)', '(MyKhaos)'),
    from: month(x.from),
    to: month(x.to),
    note: str(x.note),
    cycleId: typeof x.cycleId === 'string' ? x.cycleId : null,
    createdAt: str(x.createdAt) || new Date().toISOString(),
  };
}

/** Itens de um tipo, do mais recente para o mais antigo (em aberto = atual, primeiro). */
export function resumeOf(items: ResumeItem[], kind: ResumeKind): ResumeItem[] {
  const end = (i: ResumeItem) => i.to || (i.from ? '9999-99' : '');
  return items.filter((i) => i.kind === kind).sort((a, b) => end(b).localeCompare(end(a)) || b.from.localeCompare(a.from) || b.createdAt.localeCompare(a.createdAt));
}

export function upsertResume(item: ResumeItem) {
  return (d: AppData): AppData => {
    const exists = d.career.resume.some((i) => i.id === item.id);
    return { ...d, career: { ...d.career, resume: exists ? d.career.resume.map((i) => (i.id === item.id ? item : i)) : [...d.career.resume, item] } };
  };
}

export function removeResume(id: string) {
  return (d: AppData): AppData => ({ ...d, career: { ...d.career, resume: d.career.resume.filter((i) => i.id !== id) }, deleted: { ...d.deleted, [id]: new Date().toISOString() } });
}

/** Ciclos de Estudos concluídos (todos os tópicos feitos) que ainda não viraram curso no currículo. */
export function cyclesToResume(d: AppData): { id: string; name: string; from: string; to: string }[] {
  const used = new Set(d.career.resume.map((i) => i.cycleId).filter(Boolean));
  return d.study.cycles
    .filter((c) => c.topics.length > 0 && c.topics.every((t) => t.status === 'feito') && !used.has(c.id))
    .map((c) => {
      const last = c.topics.map((t) => t.doneAt ?? '').sort().pop() || c.finishedAt || c.startedAt;
      return { id: c.id, name: c.name, from: c.startedAt.slice(0, 7), to: (c.finishedAt ?? last).slice(0, 7) };
    });
}

/** M72c: projetos de cursos de Estudos concluídos que ainda não entraram no currículo (marca: `cycleId` = "proj-<curso>"). */
export function projectsToResume(d: AppData): { id: string; name: string; course: string; to: string }[] {
  const used = new Set(d.career.resume.map((i) => i.cycleId).filter(Boolean));
  return d.study.packs
    .filter((p) => p.project?.doneAt && !used.has(`proj-${p.id}`))
    .map((p) => ({ id: `proj-${p.id}`, name: p.project!.name, course: p.name, to: p.project!.doneAt!.slice(0, 7) }));
}
