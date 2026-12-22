/**
 * N13 (pacote 1a): Metamorfose, evento anual. Regra pura, sem interface.
 * O convite abre sozinho de 1º/12 a 31/01 para o ano seguinte (dez/2026 e jan/2027 → Metamorfose 2027).
 */
import type { AppData, EventPause, Metamorfose, MetaBossFight, MetaChoice, MetaClosing, MetaCommitment, MetaIntensity, MetaProposal, MetaRetroLine, MetaStatus } from './types.ts';
import { addDays, fromISO, uid } from './utils.ts';
import { normalizeMonthly } from './metaDesafios.ts';
import { normalizeFirstSteps, normalizeSelf } from './metaVersao.ts';
import { normalizeRestarts, normalizeVotes } from './metaAno.ts';

/** N21A: pausa guardada de um evento (backup e dados antigos; vale também para os eventos próprios). */
export function normalizePause(raw: unknown): EventPause | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.at !== 'string') return null;
  return { at: r.at, habits: Array.isArray(r.habits) ? r.habits.filter((x): x is string => typeof x === 'string') : [] };
}

/** "Agora não" adia o convite por estes dias. */
export const SNOOZE_DAYS = 3;

export const STATUS_LABEL: Record<MetaStatus, string> = {
  adiado: 'Convite adiado',
  recusado: 'Não participou',
  andamento: 'Em preparação',
  ativa: 'Ativa',
  encerrada: 'Encerrada',
};

export const INTENSITIES: { id: MetaIntensity; label: string }[] = [
  { id: 'leve', label: 'Leve' },
  { id: 'equilibrada', label: 'Equilibrada' },
  { id: 'intensa', label: 'Intensa' },
];

/** Janela do convite em que `today` cai: ano planejado e último dia. Fora dela, null. */
export function inviteWindow(today: string): { year: number; closes: string; daysLeft: number } | null {
  const [y, m] = today.split('-').map(Number);
  if (m !== 12 && m !== 1) return null;
  const year = m === 12 ? y + 1 : y;
  const closes = `${year}-01-31`;
  const daysLeft = Math.round((fromISO(closes).getTime() - fromISO(today).getTime()) / 86400000);
  return { year, closes, daysLeft };
}

export function editionOf(d: Pick<AppData, 'metamorfoses'>, year: number): Metamorfose | undefined {
  return d.metamorfoses.find((m) => m.type === 'anual' && m.year === year);
}

/** O convite aparece hoje? Só com Eventos especiais ligado, na janela, sem edição começada ou recusada e fora do adiamento. */
export function inviteFor(d: Pick<AppData, 'metamorfoses' | 'settings'>, today: string): { year: number; daysLeft: number } | null {
  if (!d.settings.specialEvents || d.settings.hiddenModules.includes('eventos')) return null;
  const w = inviteWindow(today);
  if (!w) return null;
  const ed = editionOf(d, w.year);
  if (ed && (ed.status !== 'adiado' || (ed.snoozedUntil && ed.snoozedUntil > today))) return null;
  return { year: w.year, daysLeft: w.daysLeft };
}

/** A Metamorfose em preparação ou ativa (a mais recente), se houver. */
export function currentEdition(d: Pick<AppData, 'metamorfoses'>): Metamorfose | undefined {
  return [...d.metamorfoses].sort((a, b) => b.year - a.year).find((m) => m.status === 'andamento' || m.status === 'ativa');
}

/** Histórico: todas as edições, da mais nova para a mais antiga. */
export function history(d: Pick<AppData, 'metamorfoses'>): Metamorfose[] {
  return [...d.metamorfoses].sort((a, b) => b.year - a.year);
}

function setEdition(d: AppData, year: number, today: string, patch: Partial<Metamorfose>): AppData {
  const stamp = new Date().toISOString();
  const ed = editionOf(d, year);
  if (ed) return { ...d, metamorfoses: d.metamorfoses.map((m) => (m.id === ed.id ? { ...m, ...patch, updatedAt: stamp } : m)) };
  const novo: Metamorfose = {
    id: uid(), type: 'anual', year, status: 'adiado', createdAt: today, startedAt: null, snoozedUntil: null,
    intensity: 'leve', answers: {}, proposal: null, commitment: null, bossFights: [], closing: null, monthly: [], self: null, firstSteps: null, restarts: [], votes: {}, updatedAt: stamp, ...patch,
  };
  return { ...d, metamorfoses: [...d.metamorfoses, novo] };
}

/** "Iniciar minha Metamorfose". */
export function startEdition(d: AppData, year: number, today: string): AppData {
  return setEdition(d, year, today, { status: 'andamento', startedAt: today, snoozedUntil: null });
}

/** "Agora não": o convite volta em alguns dias. */
export function postponeInvite(d: AppData, year: number, today: string): AppData {
  return setEdition(d, year, today, { status: 'adiado', snoozedUntil: addDays(today, SNOOZE_DAYS) });
}

/** "Não participar este ano". */
export function declineEdition(d: AppData, year: number, today: string): AppData {
  return setEdition(d, year, today, { status: 'recusado', snoozedUntil: null });
}

/** Ano para começar fora de época (pelo ⋮): o ano corrente, ou o seguinte na janela. */
export function offSeasonYear(today: string): number {
  return inviteWindow(today)?.year ?? Number(today.slice(0, 4));
}

/** Pacote 2b: texto-modelo do compromisso (a pessoa pode mudar antes de assinar). */
export const COMMITMENT_TEXT =
  'Eu reconheço que minha evolução não será linear. Comprometo-me a dedicar atenção ao meu desenvolvimento, respeitar meus limites, rever minhas escolhas e continuar construindo aquilo que considero importante. Não preciso fazer tudo. Preciso reconhecer o que realmente importa.';

/** Dá para assinar (ou rever) o compromisso: a proposta já foi aceita. */
export function canSign(ed: Metamorfose): boolean {
  return !!ed.proposal?.acceptedAt && (ed.status === 'andamento' || ed.status === 'ativa');
}

/**
 * Assina o compromisso (texto e nome não vazios). A edição vira "ativa".
 * N13.2: na primeira assinatura o ovo fica esperando o Primeiro passo (`firstSteps`).
 * Rever: a versão anterior vai para o histórico do compromisso, nada se perde.
 */
export function signCommitment(d: AppData, id: string, text: string, name: string, today: string): AppData {
  const ed = d.metamorfoses.find((m) => m.id === id);
  const t = text.trim();
  const n = name.trim();
  if (!ed || !canSign(ed) || !t || !n) return d;
  const old = ed.commitment;
  const commitment: MetaCommitment = {
    text: t, name: n, signedAt: today,
    past: old ? [...old.past, { text: old.text, name: old.name, signedAt: old.signedAt }] : [],
  };
  const stamp = new Date().toISOString();
  const firstSteps = old ? ed.firstSteps : ed.firstSteps ?? { items: [], hatchedAt: null };
  return { ...d, metamorfoses: d.metamorfoses.map((m) => (m.id === id ? { ...m, commitment, firstSteps, status: 'ativa' as const, updatedAt: stamp } : m)) };
}

/** Edição ativa (compromisso assinado)? PE2: a barra de Eventos aparece sempre; isto fica como regra da edição. */
export function eventBarOn(d: Pick<AppData, 'metamorfoses'>): boolean {
  return currentEdition(d)?.status === 'ativa';
}

/** Backup e dados antigos: só o que tem id e ano; o resto ganha padrão. */
export function normalizeMetamorfoses(raw: unknown): Metamorfose[] {
  if (!Array.isArray(raw)) return [];
  const STATUS: MetaStatus[] = ['adiado', 'recusado', 'andamento', 'ativa', 'encerrada'];
  const str = (v: unknown) => (typeof v === 'string' && v ? v : null);
  return raw
    .filter((x): x is Record<string, unknown> => !!x && typeof x === 'object' && typeof (x as { id?: unknown }).id === 'string' && typeof (x as { year?: unknown }).year === 'number')
    .map((x) => ({
      id: x.id as string,
      type: 'anual' as const,
      year: Math.round(x.year as number),
      status: STATUS.includes(x.status as MetaStatus) ? (x.status as MetaStatus) : 'adiado',
      createdAt: str(x.createdAt) ?? '',
      startedAt: str(x.startedAt),
      snoozedUntil: str(x.snoozedUntil),
      intensity: INTENSITIES.some((i) => i.id === x.intensity) ? (x.intensity as MetaIntensity) : 'leve',
      answers: x.answers && typeof x.answers === 'object' && !Array.isArray(x.answers)
        ? Object.fromEntries(Object.entries(x.answers as Record<string, unknown>).filter((e): e is [string, string] => typeof e[1] === 'string'))
        : {},
      proposal: normalizeProposal(x.proposal),
      commitment: normalizeCommitment(x.commitment),
      bossFights: normalizeBossFights(x.bossFights),
      closing: normalizeClosing(x.closing),
      monthly: normalizeMonthly(x.monthly),
      pause: normalizePause(x.pause),
      self: normalizeSelf(x.self),
      firstSteps: normalizeFirstSteps(x.firstSteps),
      restarts: normalizeRestarts(x.restarts),
      votes: normalizeVotes(x.votes),
      updatedAt: str(x.updatedAt) ?? '',
    }));
}

/** Proposta (pacote 2a): rascunho ou aceita. Formato estranho = sem proposta. */
function normalizeProposal(raw: unknown): MetaProposal | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const p = raw as Record<string, unknown>;
  const strs = (v: unknown) => (Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string' && !!s.trim()) : []);
  const CH: MetaChoice[] = ['manter', 'pausar', 'integrar'];
  const choices = p.choices && typeof p.choices === 'object' && !Array.isArray(p.choices)
    ? Object.fromEntries(Object.entries(p.choices as Record<string, unknown>).filter((e): e is [string, MetaChoice] => CH.includes(e[1] as MetaChoice)))
    : {};
  return {
    newHabits: strs(p.newHabits).slice(0, 3),
    choices,
    quits: strs(p.quits).slice(0, 3),
    once: strs(p.once).slice(0, 5),
    goals: strs(p.goals).slice(0, 3),
    created: strs(p.created),
    acceptedAt: typeof p.acceptedAt === 'string' && p.acceptedAt ? p.acceptedAt : null,
  };
}

/** Encerramento (pacote 7): sem data = edição aberta. Linhas estranhas saem. */
function normalizeClosing(raw: unknown): MetaClosing | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const c = raw as Record<string, unknown>;
  if (typeof c.closedAt !== 'string' || !c.closedAt) return null;
  const lines = (v: unknown): MetaRetroLine[] =>
    Array.isArray(v)
      ? v.filter((l): l is Record<string, unknown> => !!l && typeof l === 'object' && typeof (l as { title?: unknown }).title === 'string' && typeof (l as { text?: unknown }).text === 'string')
        .map((l) => ({ title: l.title as string, text: l.text as string, ok: l.ok === true ? true : l.ok === false ? false : null }))
      : [];
  return { closedAt: c.closedAt, note: typeof c.note === 'string' ? c.note : '', numbers: lines(c.numbers), intent: lines(c.intent), evolution: lines(c.evolution) };
}

/** Compromisso (pacote 2b): sem texto, nome ou data = não assinado. */
/** Confrontos com o chefe (pacote 6): só os de formato certo, um por número. */
function normalizeBossFights(raw: unknown): MetaBossFight[] {
  if (!Array.isArray(raw)) return [];
  const out: MetaBossFight[] = [];
  for (const f of raw) {
    if (!f || typeof f !== 'object') continue;
    const x = f as Record<string, unknown>;
    if ((x.n !== 1 && x.n !== 2 && x.n !== 3) || typeof x.at !== 'string' || out.some((o) => o.n === x.n)) continue;
    const pct = typeof x.pct === 'number' && Number.isFinite(x.pct) ? Math.max(0, Math.min(100, Math.round(x.pct))) : 0;
    out.push({ n: x.n, at: x.at, pct, won: x.won === true });
  }
  return out;
}

function normalizeCommitment(raw: unknown): MetaCommitment | null {
  const one = (v: unknown) => {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
    const c = v as Record<string, unknown>;
    const ok = (k: string) => typeof c[k] === 'string' && !!(c[k] as string).trim();
    return ok('text') && ok('name') && ok('signedAt') ? { text: c.text as string, name: c.name as string, signedAt: c.signedAt as string } : null;
  };
  const cur = one(raw);
  if (!cur) return null;
  const past = Array.isArray((raw as { past?: unknown }).past) ? ((raw as { past: unknown[] }).past.map(one).filter(Boolean) as MetaCommitment['past']) : [];
  return { ...cur, past };
}
