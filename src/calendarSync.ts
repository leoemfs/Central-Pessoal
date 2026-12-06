/**
 * N9.5: o que a agenda "Central Pessoal" do Google deve ter (regras puras, com testes).
 * Só de ida: o app manda; o que mudar lá no Google não volta.
 */
import type { AppData } from './types.ts';
import { upcoming } from './upcoming.ts';
import { addDays, formatMoney, todayISO } from './utils.ts';
import { timesOn } from './remedios.ts';
import { blocksFor, isAnytime, isExtraPiece, markOf, modelFor, toMin } from './rotinas.ts';

/** Até quantos dias à frente vão para o Google. */
export const CALENDAR_DAYS = 60;
/** Aviso antes de compromisso com hora (minutos). */
export const EVENT_REMINDER = 30;
/** Hora do aviso de contas, tarefas e compromissos sem hora (o evento fica nessa hora, curto). */
export const DAY_REMINDER_TIME = '09:00';
/** Remédios (N1.3): avisos só nos próximos dias, para não encher a agenda. */
export const MED_DAYS = 14;

export interface WantedEvent {
  /** Id do evento no Google (base32hex: letras a-v e números), fixo para o mesmo item. */
  id: string;
  summary: string;
  description: string;
  /** Data e hora local (AAAA-MM-DDTHH:MM:00). */
  start: string;
  end: string;
  /** Minutos antes do início; null = sem aviso (🔔 desligado). */
  reminder: number | null;
  /** Resumo do conteúdo: muda quando algo do evento muda (evita mandar de novo à toa). */
  sig: string;
}

/** Id aceito pelo Google (a-v, 0-9): a letra do tipo + o id do app em hexadecimal. */
export function eventId(kind: 'e' | 't' | 'c' | 'r' | 'b', ref: string): string {
  const hex = [...new TextEncoder().encode(ref)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${kind}${hex}`.slice(0, 1024);
}

const plusMinutes = (day: string, time: string, minutes: number) => {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + minutes;
  const d = addDays(day, Math.floor(total / 1440));
  const t = ((total % 1440) + 1440) % 1440;
  return `${d}T${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}:00`;
};

const FOOTER = 'Criado pelo CP Hub: mude pelo app (o que mudar aqui não volta para o app).';

export function wantedEvents(d: AppData, today: string = todayISO()): WantedEvent[] {
  const g = d.settings.googleCalendar;
  if (!g.on) return [];
  const out: WantedEvent[] = [];
  const { days } = upcoming(d, today, CALENDAR_DAYS);
  for (const { items } of days) {
    for (const it of items) {
      // Tarefas vão para o Google Tarefas (N9.6); só as com 🔔 ganham também um aviso na agenda (N3).
      if ((it.kind === 'evento' && !g.events) || (it.kind === 'tarefa' && !it.remind) || (it.kind === 'conta' && !g.bills)) continue;
      const timed = it.kind === 'evento' && it.time !== '';
      const time = timed ? it.time : DAY_REMINDER_TIME;
      const summary =
        it.kind === 'conta' ? `💸 Pagar: ${it.title}${it.amount !== null ? ` · ${formatMoney(it.amount)}` : ''}` : it.kind === 'tarefa' ? `✅ ${it.title}` : it.title;
      const ev = it.kind === 'evento' ? d.events.find((x) => x.id === it.ref) : undefined;
      const task = it.kind === 'tarefa' ? d.tasks.find((x) => x.id === it.ref) : undefined;
      const description = [ev?.location && `Local: ${ev.location}`, ev?.description, task?.notes, FOOTER].filter(Boolean).join('\n\n');
      const start = plusMinutes(it.day, time, 0);
      // M52: "Lembrar mais tarde" de uma nota avisa na hora certa, num evento curto.
      const noteRemind = !!ev && ev.id.startsWith('nr-');
      const end = plusMinutes(it.day, time, timed && !noteRemind ? 60 : 15);
      const reminder = !it.remind ? null : timed && !noteRemind ? EVENT_REMINDER : 0;
      const kind = it.kind === 'evento' ? 'e' : it.kind === 'tarefa' ? 't' : 'c';
      out.push({ id: eventId(kind, it.ref), summary, description, start, end, reminder, sig: JSON.stringify([summary, description, start, end, reminder]) });
    }
  }
  // Remédios: um aviso na hora de cada dose (só os com lembrete ligado).
  for (let i = 0; i < MED_DAYS; i++) {
    const day = addDays(today, i);
    for (const m of d.health?.meds ?? []) {
      if (!m.remind) continue;
      for (const time of timesOn(m, day)) {
        const summary = `💊 ${m.name}${m.dose ? ` · ${m.dose}` : ''}`;
        const description = [m.notes, FOOTER].filter(Boolean).join('\n\n');
        const start = plusMinutes(day, time, 0);
        const end = plusMinutes(day, time, 5);
        out.push({ id: eventId('r', `${m.id}@${day}@${time}`), summary, description, start, end, reminder: 0, sig: JSON.stringify([summary, description, start, end, 0]) });
      }
    }
  }
  // M54.4: blocos da rotina com 🔔, na hora em que começam (do jeito que o dia está: empurrado, ajustado ou pulado).
  for (let i = 0; i < MED_DAYS; i++) {
    const day = addDays(today, i);
    if (!d.rotinas) break;
    const model = modelFor(d.rotinas, day);
    for (const b of blocksFor(d.rotinas, day)) {
      if (!b.remind || isAnytime(b) || isExtraPiece(b.id) || markOf(d.rotinas, day, b.id)) continue;
      const summary = b.flex === 'janela' ? `🕒 ${b.name} (entre ${b.start} e ${b.end})` : `🕒 ${b.name}`;
      const description = [model && `Rotina: ${model.name}`, FOOTER].filter(Boolean).join('\n\n');
      const start = plusMinutes(day, b.start, 0);
      const len = (toMin(b.end) - toMin(b.start) + 1440) % 1440 || 15;
      const end = plusMinutes(day, b.start, len);
      out.push({ id: eventId('b', `${b.id}@${day}`), summary, description, start, end, reminder: 0, sig: JSON.stringify([summary, description, start, end, 0]) });
    }
  }
  return out;
}

/**
 * C19: conta paga com o acesso ao Google vencido (dura 1 hora): o aviso fica no Google Agenda
 * até alguém tocar para sincronizar. true = mostrar o aviso com o botão "Atualizar".
 */
export function billNeedsTap(g: AppData['settings']['googleCalendar'], connected: boolean, hasToken: boolean): boolean {
  return connected && g.on && g.bills && !hasToken;
}

export interface ExistingEvent {
  id: string;
  /** Excluído no Google (o id não pode ser criado de novo; tem que ser restaurado). */
  cancelled: boolean;
  sig: string;
}

export interface EventPlan {
  /** Criar do zero. */
  insert: WantedEvent[];
  /** Mudar (ou restaurar um excluído). */
  update: WantedEvent[];
  /** Tirar da agenda. */
  remove: string[];
}

export function diffEvents(wanted: WantedEvent[], existing: ExistingEvent[]): EventPlan {
  const have = new Map(existing.map((e) => [e.id, e]));
  const want = new Set(wanted.map((w) => w.id));
  const plan: EventPlan = { insert: [], update: [], remove: [] };
  for (const w of wanted) {
    const e = have.get(w.id);
    if (!e) plan.insert.push(w);
    else if (e.cancelled || e.sig !== w.sig) plan.update.push(w);
  }
  for (const e of existing) if (!e.cancelled && !want.has(e.id)) plan.remove.push(e.id);
  return plan;
}
