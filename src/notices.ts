/**
 * E69 (parte 1): central de avisos (o sino do Início). Regra pura, sem interface.
 * Junta o que pede ação (contas, tarefas, compromissos, hábitos, receitas a confirmar, orçamento, vale,
 * revisão, backup e sincronização) em quatro grupos: Vencidos · Atrasados · Hoje · Próximos dias.
 * Cada aviso tem uma chave que inclui a data do item: dispensado, ele some "até mudar" (mudou a data, volta).
 */
import { isFreeDay } from './diaLivre.ts';
import type { AppData, NoticeState } from './types.ts';
import { openBills } from './finance.ts';
import { payBill } from './finWidgets.ts';
import { keepRoutineLink } from './rotinaAgenda.ts';
import { finishTask } from './agendaWidgets.ts';
import { receiveIncome } from './incomes.ts';
import { habitsOfDay, toggleCheck } from './habits.ts';
import { lateChecks } from './rituais.ts';
import { budgetRows } from './budget.ts';
import { voucherStatus } from './vouchers.ts';
import { noticeKindOn } from './widgets.ts';
import { inviteFor } from './metamorfose.ts';
import { markFor, markText } from './metaAcompanhamento.ts';
import { closingNotice } from './metaEncerramento.ts';
import { birthdayNotices, birthdayNoticeTitle, contactNoticeTitle, everyLabel, lastContact, markMet, metAsks, metAskTitle, metAskYes, overdueContacts, toggleTalked } from './pessoas.ts';
import { eventsInRain, rainDetail, type Rain } from './tempo.ts';
import { CURSOS_DO_APP, partesNovas } from './cursosDoApp.ts';
import { lowStock, restock, stockText } from './remedios.ts';
import { reviewsToday } from './revisar.ts';
import { guardarNoDesafio, lembretes } from './desafios.ts';
import { addDays, formatDMY, formatMoney, fromISO, monthKey, pad } from './utils.ts';

export type NoticeGroup = 'vencidos' | 'atrasados' | 'hoje' | 'proximos';
export type NoticeKind = 'conta' | 'tarefa' | 'compromisso' | 'habito' | 'receita' | 'orcamento' | 'vale' | 'revisao' | 'backup' | 'nuvem' | 'metamorfose' | 'aniversario' | 'contato' | 'encontro' | 'tempo' | 'estudo' | 'desafio' | 'rituais' | 'curso' | 'remedio';

export const GROUPS: { id: NoticeGroup; label: string }[] = [
  { id: 'vencidos', label: 'Vencidos' },
  { id: 'atrasados', label: 'Atrasados' },
  { id: 'hoje', label: 'Hoje' },
  { id: 'proximos', label: 'Próximos dias' },
];

export interface Notice {
  /** Chave estável (com a data do item): é o que fica guardado ao dispensar ou adiar. */
  key: string;
  group: NoticeGroup;
  kind: NoticeKind;
  title: string;
  meta: string;
  /** Id do item no módulo (conta: chave da conta; fatura: "fatura:<cartão>:<mês>"). */
  ref: string;
  /** Rótulo do botão de "feito" (Paguei, Feita, Fiz…). Sem ele, deslizar para a direita só tira o aviso. */
  done?: string;
  /** Confirmação com dois botões (Sim / Ainda não). */
  ask?: { yes: string; no: string };
  /** Contas vencidas: não saem com Limpar nem dispensando; só pagando (ou adiando). */
  sticky?: boolean;
  /** Onde editar o item (endereço sem "#/") e o nome do módulo. */
  edit: { to: string; label: string };
  /** Dá para mudar a data de verdade no item? */
  newDate?: boolean;
}

/** Situação do aparelho que não está nos dados (backup e nuvem), calculada na tela. */
export interface NoticeEnv {
  /** Dias desde o último backup (null = nunca), só quando o backup é necessário. */
  backupDays?: number | null;
  needsBackup?: boolean;
  cloudStuck?: boolean;
  cloudDays?: number | null;
  /** N16: chuva prevista para o que resta de hoje (vem do Tempo, guardado no aparelho). */
  rain?: Rain | null;
}

const PROX_BILLS = 7;
const PROX_OTHERS = 3;

const when = (day: string, today: string) => {
  const diff = Math.round((fromISO(day).getTime() - fromISO(today).getTime()) / 864e5);
  if (diff === 0) return 'hoje';
  if (diff === 1) return 'amanhã';
  if (diff === -1) return 'ontem';
  if (diff < 0) return `há ${-diff} dias`;
  return `em ${diff} dias (${formatDMY(day).slice(0, 5)})`;
};

/** Todos os avisos de agora, sem olhar o que foi dispensado ou adiado. */
export function allNotices(d: AppData, today: string, now: Date, env: NoticeEnv = {}): Notice[] {
  if (isFreeDay(d, today)) return [];
  const out: Notice[] = [];
  const hidden = new Set(d.settings.hiddenModules);
  const fin = !hidden.has('financas');

  // Contas (despesas fora do cartão e faturas).
  if (fin) {
    for (const b of openBills(d, addDays(today, PROX_BILLS), today)) {
      const group: NoticeGroup = b.dueDate < today ? 'vencidos' : b.dueDate === today ? 'hoje' : 'proximos';
      out.push({
        key: `conta:${b.key}:${b.dueDate}`,
        group,
        kind: 'conta',
        title: b.title,
        meta: `${formatMoney(b.amount)} · ${group === 'vencidos' ? `venceu ${when(b.dueDate, today)}` : `vence ${when(b.dueDate, today)}`}`,
        ref: b.key,
        done: 'Paguei',
        sticky: group === 'vencidos',
        edit: { to: `financas/editar/${encodeURIComponent(b.key)}`, label: 'Finanças' },
        newDate: b.type === 'despesa',
      });
    }
    // Receitas previstas até hoje e ainda não confirmadas (ex.: salário).
    for (const i of d.incomes) {
      if (i.receivedAt || i.date > today || i.date < addDays(today, -31)) continue;
      out.push({
        key: `receita:${i.id}:${i.date}`,
        group: i.date < today ? 'atrasados' : 'hoje',
        kind: 'receita',
        title: `${i.description} caiu?`,
        meta: `${formatMoney(i.amount)} · previsto ${when(i.date, today)}`,
        ref: i.id,
        ask: { yes: 'Sim', no: 'Ainda não' },
        edit: { to: 'financas/receitas', label: 'Finanças' },
        newDate: true,
      });
    }
    const month = monthKey(today);
    for (const r of budgetRows(d, month, today).filter((x) => x.alert)) {
      const name = d.categories.find((c) => c.id === r.categoryId)?.name ?? 'Categoria';
      const over = r.pct > 1.001;
      out.push({
        key: `orcamento:${r.categoryId}:${month}:${over ? 'passou' : 'perto'}`,
        group: 'hoje',
        kind: 'orcamento',
        title: over ? `Orçamento de ${name} passou` : `Orçamento de ${name} quase no fim`,
        meta: `${Math.round(r.pct * 100)}% usado · ${formatMoney(r.spent)} de ${formatMoney(r.budget)}`,
        ref: r.categoryId,
        edit: { to: 'controle', label: 'Finanças' },
      });
    }
    for (const v of d.vouchers) {
      const s = voucherStatus(d, v, today);
      if (!s.low) continue;
      out.push({
        key: `vale:${v.id}:${s.next ?? month}`,
        group: 'hoje',
        kind: 'vale',
        title: `${v.name} com saldo baixo`,
        meta: `${formatMoney(s.balance)}${s.next ? ` · recarga em ${formatDMY(s.next).slice(0, 5)}` : ''}`,
        ref: v.id,
        edit: { to: 'contas/cartoes', label: 'Finanças' },
      });
    }

    // N19B: "Dia de guardar" dos desafios de economia (um por período; sem dívida, não acumula).
    for (const l of lembretes(d, today)) {
      out.push({
        key: `desafio:${l.desafioId}:${l.periodo}`,
        group: 'hoje',
        kind: 'desafio',
        title: `Dia de guardar ${formatMoney(l.valor)} em ${l.nome}`,
        meta: `Desafio de economia · ${l.ate > today ? `até ${formatDMY(l.ate).slice(0, 5)}` : 'hoje'}`,
        ref: l.desafioId,
        done: 'Guardei',
        edit: { to: `financas/desafio/${l.desafioId}`, label: 'Desafio' },
      });
    }
  }

  // Tarefas: atrasadas, de hoje e dos próximos 3 dias.
  if (!hidden.has('agenda')) {
    for (const t of d.tasks) {
      if (t.done || !t.due || t.due > addDays(today, PROX_OTHERS)) continue;
      const group: NoticeGroup = t.due < today ? 'atrasados' : t.due === today ? 'hoje' : 'proximos';
      out.push({
        key: `tarefa:${t.id}:${t.due}`,
        group,
        kind: 'tarefa',
        title: t.title,
        meta: `Tarefa · ${group === 'atrasados' ? `era para ${when(t.due, today)}` : when(t.due, today)}`,
        ref: t.id,
        done: 'Feita',
        edit: { to: `tarefas/editar/${t.id}`, label: 'Tarefas' },
        newDate: true,
      });
    }
    // Compromissos de hoje (que ainda não passaram) e dos próximos 3 dias.
    const hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    for (const e of d.events) {
      if (e.origin?.startsWith('aniversarios/')) continue; // N17.2: aniversário tem aviso próprio.
      if (e.date < today || e.date > addDays(today, PROX_OTHERS)) continue;
      if (e.date === today && e.time && e.time < hm) continue;
      out.push({
        key: `compromisso:${e.id}:${e.date}:${e.time}`,
        group: e.date === today ? 'hoje' : 'proximos',
        kind: 'compromisso',
        title: e.title,
        meta: `Compromisso · ${when(e.date, today)}${e.time ? ` às ${e.time}` : ''}${e.location ? ` · ${e.location}` : ''}`,
        ref: e.id,
        edit: { to: `agenda/editar/${e.id}`, label: 'Agenda' },
        newDate: true,
      });
    }
  }

  // N17.2: aniversários no dia e nos 3 dias antes (dispensar o "antes" não tira o do dia).
  if (!hidden.has('pessoas')) {
    for (const b of birthdayNotices(d.people, today)) {
      const p = b.person;
      out.push({
        key: `aniversario:${p.id}:${b.date}:${b.days === 0 ? 'dia' : 'antes'}`,
        group: b.days === 0 ? 'hoje' : 'proximos',
        kind: 'aniversario',
        title: birthdayNoticeTitle(b),
        meta: [p.relation ? p.relation.charAt(0).toUpperCase() + p.relation.slice(1) : 'Aniversário', b.age && b.age > 0 ? `faz ${b.age}` : '', b.days === 0 ? 'mande uma mensagem' : formatDMY(b.date).slice(0, 5)].filter(Boolean).join(' · '),
        ref: p.id,
        edit: { to: `aniversarios/abrir-${p.id}`, label: 'Pessoas' },
      });
    }
    // N17.3: contato atrasado (aviso leve). Dispensar vale até o próximo prazo; "Falei hoje" já marca o contato.
    for (const c of overdueContacts(d.people, today, d.events)) {
      const p = c.person;
      const last = lastContact(p);
      out.push({
        key: `contato:${p.id}:${c.due}`,
        group: 'hoje',
        kind: 'contato',
        title: contactNoticeTitle(c),
        meta: [p.relation ? p.relation.charAt(0).toUpperCase() + p.relation.slice(1) : 'Pessoas', `combinado: ${everyLabel(p.every)}`, last ? `${last.how} em ${formatDMY(last.day).slice(0, 5)}` : ''].filter(Boolean).join(' · '),
        ref: p.id,
        done: 'Falei hoje',
        edit: { to: `visitas/abrir-${p.id}`, label: 'Pessoas' },
      });
    }
  }

  // N17.7: depois de um compromisso com pessoas, pergunta leve "Você viu…?" (Vi marca o dia; Não fui tira o aviso).
  if (!hidden.has('pessoas') && !hidden.has('agenda')) {
    for (const a of metAsks(d, today)) {
      const e = a.event;
      out.push({
        key: `encontro:${e.id}:${e.date}`,
        group: 'hoje',
        kind: 'encontro',
        title: metAskTitle(a),
        meta: `${e.title} · ${when(e.date, today)}`,
        ref: e.id,
        ask: { yes: metAskYes(a.people.length), no: 'Não fui' },
        edit: { to: `agenda/editar/${e.id}`, label: 'Agenda' },
      });
    }
  }

  // Hábitos e rituais de hoje ainda por fazer.
  if (!hidden.has('nucleo')) {
    const day = habitsOfDay(d.habits, today);
    for (const h of [...day.rituals, ...day.building]) {
      if (h.checks.includes(today)) continue;
      out.push({
        key: `habito:${h.id}:${today}`,
        group: 'hoje',
        kind: 'habito',
        title: h.name,
        meta: `${h.kind === 'ritual' ? 'Ritual' : 'Hábito'} de hoje${h.time ? ` · ${h.time}` : ''}`,
        ref: h.id,
        done: 'Fiz',
        edit: { to: `nucleo/editar/${h.id}`, label: 'Corpo e mente' },
      });
    }
  }

  // 4B: remédio com estoque anotado que falta em até 7 dias. "Comprei" soma a mesma quantidade da última compra.
  if (!hidden.has('nucleo')) {
    for (const { med, out: day } of lowStock(d, today)) {
      out.push({
        key: `remedio:${med.id}:${day}`,
        group: 'hoje',
        kind: 'remedio',
        title: `${med.name} está acabando`,
        meta: stockText(d, med, today).replace(/^./, (c) => c.toUpperCase()),
        ref: med.id,
        done: 'Comprei',
        edit: { to: `saude/abrir-m-${med.id}`, label: 'Remédios' },
      });
    }
  }

  // M72b: revisões de Estudos para hoje (um aviso por dia, só se houver; a fila tem no máximo 20).
  if (!hidden.has('estudos')) {
    const n = reviewsToday(d.study, today);
    if (n > 0) {
      out.push({
        key: `estudo:${today}`,
        group: 'hoje',
        kind: 'estudo',
        title: `${n} ${n === 1 ? 'revisão' : 'revisões'} para hoje`,
        meta: 'Estudos · lembrar sem olhar',
        ref: 'revisar',
        done: 'Revisar',
        edit: { to: 'revisar', label: 'Revisar' },
      });
    }
  }

  // M80: saiu parte nova de um curso do app que a pessoa já tem. Some ao adicionar; dispensado, só volta na parte seguinte.
  if (!hidden.has('estudos')) {
    for (const c of CURSOS_DO_APP) {
      const novas = partesNovas(d.study, c);
      if (!novas.length) continue;
      const lista = novas.length === 1 ? novas[0] : `${novas.slice(0, -1).join(', ')} e ${novas[novas.length - 1]}`;
      out.push({
        key: `${COURSE_KEY}${c.id}:${novas[novas.length - 1]}`,
        group: 'hoje',
        kind: 'curso',
        title: `${novas.length === 1 ? 'Parte nova' : 'Partes novas'} do ${c.curto}`,
        meta: `${lista} · o que você já fez fica igual`,
        ref: c.id,
        done: 'Ver',
        edit: { to: 'estudos/importar-curso', label: 'Importar curso' },
      });
    }
  }

  // Hora da revisão semanal (domingo e segunda).
  const wd = fromISO(today).getDay();
  if ((wd === 0 || wd === 1) && !hidden.has('diario')) {
    const sunday = wd === 0 ? today : addDays(today, -1);
    out.push({
      key: `revisao:${sunday}`,
      group: 'hoje',
      kind: 'revisao',
      title: 'Hora da revisão semanal',
      meta: 'Veja como foi a semana e anote o que ajustar',
      ref: 'revisao',
      done: 'Abrir',
      edit: { to: 'objetivos/revisoes', label: 'Revisão' },
    });
  }

  // M76: a conferência dos rituais da semana passada ficou sem resposta (de terça a sábado).
  if (!hidden.has('nucleo')) {
    const late = lateChecks(d, today);
    if (late)
      out.push({
        key: `rituais:${late.week}`,
        group: 'hoje',
        kind: 'rituais',
        title: 'Confira seus rituais',
        meta: `Semana passada: ${late.names.slice(0, 2).join(', ')}${late.names.length > 2 ? ` e mais ${late.names.length - 2}` : ''}. Ainda está firme?`,
        ref: late.week,
        done: 'Conferir',
        edit: { to: `objetivos/revisoes/${late.week}`, label: 'Revisão' },
      });
  }

  // N13: convite da Metamorfose (1º/12 a 31/01), com a chave Eventos especiais ligada.
  const meta = inviteFor(d, today);
  if (meta) {
    out.push({
      key: `metamorfose:${meta.year}`,
      group: 'hoje',
      kind: 'metamorfose',
      title: `Pronto para a sua Metamorfose ${meta.year}?`,
      meta: meta.daysLeft > 0 ? `Evento especial · fecha em ${meta.daysLeft} dia${meta.daysLeft === 1 ? '' : 's'}` : 'Evento especial · fecha hoje',
      ref: String(meta.year),
      done: 'Abrir',
      edit: { to: 'eventos', label: 'Metamorfose' },
    });
  }

  // N13 pacote 3: marcos de 3, 6 e 9 meses da Metamorfose ativa (14 dias no sino; abrir tira o aviso).
  const mark = markFor(d, today);
  if (mark) {
    const t = markText(mark);
    out.push({
      key: `metamorfose:${mark.year}:${mark.months}m`,
      group: 'hoje',
      kind: 'metamorfose',
      title: t.title,
      meta: t.meta,
      ref: 'marco',
      done: 'Abrir',
      edit: { to: 'eventos', label: 'Metamorfose' },
    });
  }

  // N13 pacote 7: encerramento anual (1º/12 a 31/01; some ao encerrar a edição).
  const closing = closingNotice(d, today);
  if (closing) {
    out.push({
      key: `metamorfose:${closing.year}:encerramento`,
      group: 'hoje',
      kind: 'metamorfose',
      title: `Metamorfose ${closing.year}: encerramento`,
      meta: 'Veja a retrospectiva do ano e feche a edição',
      ref: 'encerramento',
      done: 'Abrir',
      edit: { to: 'eventos', label: 'Metamorfose' },
    });
  }

  // N16: "Hoje vai chover", uma vez por dia (dispensado, só volta amanhã). 4E: cita o compromisso do mesmo período.
  if (env.rain && !hidden.has('tempo')) {
    out.push({
      key: `tempo:${today}`,
      group: 'hoje',
      kind: 'tempo',
      title: 'Hoje vai chover',
      meta: rainDetail(env.rain, hidden.has('agenda') ? [] : eventsInRain(d.events, env.rain, today, now)),
      ref: 'chuva',
      done: 'Ok, entendi',
      edit: { to: 'tempo', label: 'Tempo' },
    });
  }

  if (env.needsBackup) {
    out.push({
      key: `backup:${monthKey(today)}`,
      group: 'atrasados',
      kind: 'backup',
      title: env.backupDays == null ? 'Você ainda não fez um backup' : `Último backup há ${env.backupDays} dias`,
      meta: 'Seus dados ficam só neste aparelho',
      ref: 'backup',
      edit: { to: 'ajustes', label: 'Configurações' },
    });
  }
  if (env.cloudStuck) {
    out.push({
      key: `nuvem:${today}`,
      group: 'atrasados',
      kind: 'nuvem',
      title: `Sincronização parada${env.cloudDays ? ` há ${env.cloudDays} dia(s)` : ''}`,
      meta: 'Toque para continuar sincronizando',
      ref: 'nuvem',
      edit: { to: 'ajustes', label: 'Configurações' },
    });
  }
  // E69 parte 2: o que foi escolhido como widget ou desligado não vai para o sino.
  const modes = d.settings.notices?.modes;
  return out.filter((n) => noticeKindOn(modes, n.kind));
}

/** Avisos à mostra: tira os dispensados e os adiados (até a hora marcada). */
export function visibleNotices(all: Notice[], st: NoticeState, now: Date): Notice[] {
  const t = now.toISOString();
  return all.filter((n) => !(n.key in st.dismissed && !n.sticky) && !(st.snoozed[n.key] && st.snoozed[n.key] > t));
}

/** Avisos por grupo, na ordem Vencidos · Atrasados · Hoje · Próximos dias (grupos vazios ficam de fora). */
export function groupNotices(list: Notice[]): { id: NoticeGroup; label: string; items: Notice[] }[] {
  return GROUPS.map((g) => ({ ...g, items: list.filter((n) => n.group === g.id) })).filter((g) => g.items.length > 0);
}

/** O detalhe em poucas palavras, para o grupo recolhido: sem o valor, "Tarefa" ou "Compromisso" da frente ("venceu há 2 dias"). */
const META_CURTA: NoticeKind[] = ['conta', 'receita', 'tarefa', 'compromisso', 'desafio', 'metamorfose'];
export function metaCurta(n: Pick<Notice, 'kind' | 'meta'>): string {
  const cut = n.meta.indexOf(' · ');
  return cut > 0 && META_CURTA.includes(n.kind) ? n.meta.slice(cut + 3) : n.meta;
}

/** Número do sino e a cor: vermelho se há vencido ou atrasado; verde se não. */
export function badge(list: Notice[]): { count: number; urgent: boolean } {
  return { count: list.length, urgent: list.some((n) => n.group === 'vencidos' || n.group === 'atrasados') };
}

// ---------- Guardar dispensados e adiados ----------

const KEEP_DAYS = 90;
/** M80: o aviso de parte nova dispensado não volta (a marca dele não vence em 90 dias). */
const COURSE_KEY = 'curso:';

function withNotices(d: AppData, fn: (st: NoticeState) => NoticeState): AppData {
  return { ...d, settings: { ...d.settings, notices: fn(d.settings.notices) } };
}

/** Dispensa avisos (some até mudar). Contas vencidas não saem. Apaga marcas com mais de 90 dias. */
export function dismissNotices(d: AppData, list: Notice[], today: string): AppData {
  const keys = list.filter((n) => !n.sticky).map((n) => n.key);
  if (!keys.length) return d;
  const limit = addDays(today, -KEEP_DAYS);
  return withNotices(d, (st) => {
    const dismissed: Record<string, string> = {};
    for (const [k, v] of Object.entries(st.dismissed)) if (v >= limit || k.startsWith(COURSE_KEY)) dismissed[k] = v;
    for (const k of keys) dismissed[k] = today;
    return { ...st, dismissed };
  });
}

export type SnoozeOption = 'hora' | 'noite' | 'amanha' | 'semana';

export const SNOOZE_OPTIONS: { id: SnoozeOption; label: string }[] = [
  { id: 'hora', label: '1 hora' },
  { id: 'noite', label: 'Hoje à noite' },
  { id: 'amanha', label: 'Amanhã' },
  { id: 'semana', label: 'Próxima semana' },
];

/** Opções de adiar que fazem sentido agora ("Hoje à noite" some depois das 19h). */
export function snoozeOptions(now: Date) {
  return SNOOZE_OPTIONS.filter((o) => o.id !== 'noite' || now.getHours() < 19);
}

/** Até quando fica adiado: 1 hora; hoje às 20h; amanhã às 8h; daqui a 7 dias às 8h. */
export function snoozeUntil(opt: SnoozeOption | 'amanha0', now: Date): Date {
  const at = (days: number, h: number) => {
    const x = new Date(now);
    x.setDate(x.getDate() + days);
    x.setHours(h, 0, 0, 0);
    return x;
  };
  if (opt === 'hora') return new Date(now.getTime() + 3600e3);
  if (opt === 'noite') return at(0, 20);
  if (opt === 'amanha') return at(1, 8);
  if (opt === 'amanha0') return at(1, 0);
  return at(7, 8);
}

/** Adia um aviso até `until`. Tira marcas de adiar que já passaram. */
export function snoozeNotice(d: AppData, key: string, until: Date, now: Date): AppData {
  const t = now.toISOString();
  return withNotices(d, (st) => {
    const snoozed: Record<string, string> = {};
    for (const [k, v] of Object.entries(st.snoozed)) if (v > t) snoozed[k] = v;
    snoozed[key] = until.toISOString();
    return { ...st, snoozed };
  });
}

// ---------- Ações nos itens ----------

/** "Feito": paga a conta, conclui a tarefa, marca o hábito, confirma a receita. Os outros só saem da lista. */
export function noticeDone(d: AppData, n: Notice, today: string): AppData {
  switch (n.kind) {
    case 'conta':
      // E81: a mesma regra do "Paguei" do widget Contas a vencer.
      return payBill(d, n.ref, today);
    case 'tarefa':
      // E81: a mesma regra do ✓ do widget Tarefas.
      return finishTask(d, n.ref);
    case 'habito': {
      const h = d.habits.find((x) => x.id === n.ref);
      return h && !h.checks.includes(today) ? toggleCheck(h.id, today)(d) : d;
    }
    case 'receita': {
      const i = d.incomes.find((x) => x.id === n.ref);
      return i ? receiveIncome(d, i.id, today, i.amount) : d;
    }
    case 'remedio':
      return restock(n.ref)(d);
    case 'encontro':
      return dismissNotices(markMet(d, n.ref), [n], today);
    case 'desafio': {
      // "Guardei" guarda o valor sugerido hoje e marca os quadradinhos que ele fecha.
      const l = lembretes(d, today).find((x) => x.desafioId === n.ref);
      return l ? guardarNoDesafio(l.desafioId, l.valor, today)(d) : dismissNotices(d, [n], today);
    }
    case 'contato': {
      const p = d.people.find((x) => x.id === n.ref);
      return p && !p.talked.includes(today) ? { ...d, people: d.people.map((x) => (x.id === p.id ? toggleTalked(p, today) : x)) } : d;
    }
    default:
      return dismissNotices(d, [n], today);
  }
}

/** Data atual do item (para abrir o "Nova data" já com ela). */
export function noticeDate(d: AppData, n: Notice): string | null {
  if (n.kind === 'conta') return d.expenses.find((x) => x.id === n.ref)?.dueDate ?? null;
  if (n.kind === 'tarefa') return d.tasks.find((x) => x.id === n.ref)?.due ?? null;
  if (n.kind === 'compromisso') return d.events.find((x) => x.id === n.ref)?.date ?? null;
  if (n.kind === 'receita') return d.incomes.find((x) => x.id === n.ref)?.date ?? null;
  return null;
}

/** "Nova data": muda a data de verdade no item (vencimento, prazo, dia do compromisso, dia previsto). */
export function noticeNewDate(d: AppData, n: Notice, date: string): AppData {
  const stamp = new Date().toISOString();
  if (n.kind === 'conta') return { ...d, expenses: d.expenses.map((e) => (e.id === n.ref && !e.cardId ? { ...e, dueDate: date, updatedAt: stamp } : e)) };
  if (n.kind === 'tarefa') return { ...d, tasks: d.tasks.map((t) => (t.id === n.ref ? keepRoutineLink({ ...t, due: date }) : t)) };
  if (n.kind === 'compromisso') return { ...d, events: d.events.map((e) => (e.id === n.ref ? { ...e, date, ...(e.serie ? { solo: true } : {}) } : e)) };
  if (n.kind === 'receita') return { ...d, incomes: d.incomes.map((i) => (i.id === n.ref ? { ...i, date, updatedAt: stamp } : i)) };
  return d;
}
