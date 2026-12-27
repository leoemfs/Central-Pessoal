/**
 * Jornada (RPG) — por enquanto, só o desbloqueio e a prévia com dados reais.
 * Desbloqueia com 14 dias de uso dentro de 3 semanas. Ao desbloquear, mostra o XP, o nível
 * e o ouro que a pessoa teria ganhado com o que já fez (tudo calculado a partir dos dados,
 * sem guardar nada à parte e sem nunca tirar pontos por faltas).
 */
import type { AppData } from './types.ts';
import { addDays, sum, toISO, todayISO } from './utils.ts';
import { diffDays, lostAt } from './habits.ts';
import { peopleDays, peopleWeekBonus, startWeekBonus, weeklyBonus } from './jornada/missions.ts';
import { REVIEW_WEEK_BONUS, studyWeekBonus, TOPICS_WEEK_BONUS } from './estudosJornada.ts';
import { doneBlocksForXp } from './rotinas.ts';
import { rewardedStarts, START_WEEK_BONUS, START_WEEK_GOAL } from './destravar.ts';
import { marcosDesafios, vezesGuardadas } from './desafios.ts';
import { metaMissionsXp } from './metaMissoes.ts';
import { metaBossXp } from './metaChefe.ts';

export const UNLOCK_DAYS = 14;
export const UNLOCK_WINDOW = 21;

/** Registra que houve uso hoje (guarda só os últimos 120 dias). */
export function markActive(d: AppData, today: string = todayISO()): AppData {
  if (d.settings.activeDays.includes(today)) return d;
  const activeDays = [...d.settings.activeDays, today].sort().slice(-120);
  return { ...d, settings: { ...d.settings, activeDays } };
}

/** Registra que o app foi aberto hoje (guarda só os últimos 400 dias). Não depende de registrar nada. */
export function markVisit(d: AppData, today: string = todayISO()): AppData {
  if (d.settings.visitDays.includes(today)) return d;
  const visitDays = [...d.settings.visitDays, today].sort().slice(-400);
  return { ...d, settings: { ...d.settings, visitDays } };
}

export function unlockProgress(d: AppData, today: string = todayISO()) {
  const set = new Set(d.settings.activeDays);
  const days = Array.from({ length: UNLOCK_WINDOW }, (_, i) => addDays(today, i - (UNLOCK_WINDOW - 1)));
  const active = days.filter((x) => set.has(x)).length;
  return {
    active: Math.min(active, UNLOCK_DAYS),
    needed: UNLOCK_DAYS,
    days: days.map((x) => ({ day: x, active: set.has(x) })),
    unlocked: d.settings.journeyUnlockedAt !== null,
  };
}

/** Desbloqueia (uma vez, para sempre) quando atinge 14 dias de uso na janela de 3 semanas. */
export function checkUnlock(d: AppData, today: string = todayISO()): AppData {
  if (d.settings.journeyUnlockedAt) return d;
  const start = addDays(today, -(UNLOCK_WINDOW - 1));
  const active = d.settings.activeDays.filter((x) => x >= start && x <= today).length;
  return active >= UNLOCK_DAYS ? { ...d, settings: { ...d.settings, journeyUnlockedAt: today } } : d;
}

// ---------- Prévia de XP, nível e ouro ----------

export interface SourceStats {
  id: string;
  label: string;
  count: number;
  xp: number;
  gold: number;
  rule: string;
}

/** Tabela de recompensas (configurável no futuro). Nada é ganho por gastar dinheiro. */
/** N17.5a: bônus da missão da semana "Encontrar uma pessoa da lista". */
export const PEOPLE_WEEK_BONUS = 20;

export const REWARDS = {
  ritual: { xp: 10, gold: 5, label: 'Rituais cumpridos', rule: '10 XP · 5 ouro por dia' },
  conferencia: { xp: 30, gold: 15, label: 'Rituais no automático conferidos', rule: '30 XP · 15 ouro por ritual, 1 vez por semana, seja qual for a resposta' },
  construir: { xp: 20, gold: 10, label: 'Hábitos em construção', rule: '20 XP · 10 ouro por dia' },
  abandonar: { xp: 30, gold: 15, label: 'Semanas sem um hábito a abandonar', rule: '30 XP · 15 ouro por semana sem recaída' },
  tarefa: { xp: 15, gold: 8, label: 'Tarefas concluídas', rule: '15 XP · 8 ouro' },
  conta: { xp: 20, gold: 10, label: 'Contas pagas no prazo', rule: '20 XP · 10 ouro' },
  diario: { xp: 10, gold: 5, label: 'Registros no diário', rule: '10 XP · 5 ouro' },
  revisao: { xp: 40, gold: 20, label: 'Revisões semanais', rule: '40 XP · 20 ouro' },
  rotina: { xp: 5, gold: 3, label: 'Blocos da rotina feitos', rule: '5 XP · 3 ouro por bloco (livres e de hábito não contam aqui)' },
  caixinha: { xp: 20, gold: 10, label: 'Guardar na caixinha no dia do plano', rule: '20 XP · 10 ouro por vez do plano, seja qual for o valor' },
  viAlguem: { xp: 15, gold: 8, label: 'Dias em que viu alguém querido', rule: '15 XP · 8 ouro por dia (uma vez por dia, seja quantas pessoas for)' },
  faleiAlguem: { xp: 10, gold: 5, label: 'Dias em que falou com alguém', rule: '10 XP · 5 ouro por dia (uma vez por dia)' },
  comecar: { xp: 10, gold: 3, label: 'Começos no Destravar', rule: '10 XP · 3 ouro por começo de 2 minutos, até 3 por dia' },
  continuar: { xp: 5, gold: 2, label: 'Continuou mais 10 minutos', rule: '5 XP · 2 ouro a mais, nos mesmos 3 começos do dia' },
  marcoDesafio: { xp: 30, gold: 15, label: 'Marcos dos desafios de economia', rule: '30 XP · 15 ouro por marco (25, 50, 75 e 100% da meta)' },
  realizar: { xp: 0, gold: 200, label: 'Objetivos realizados com a caixinha', rule: '200 ouro por objetivo realizado' },
} as const;

/** Nível a partir do XP: do nível N para o N+1 são necessários 100 × N XP. */
export function levelFromXp(xp: number) {
  let level = 1;
  let floor = 0;
  while (xp >= floor + 100 * level) {
    floor += 100 * level;
    level++;
  }
  return { level, xpInLevel: xp - floor, xpForNext: 100 * level };
}

/** XP e ouro só do que foi feito (sem os bônus dos itens). */
export function baseStats(d: AppData, today: string = todayISO()) {
  const count = (k: keyof typeof REWARDS, n: number): SourceStats => ({ id: k, label: REWARDS[k].label, rule: REWARDS[k].rule, count: n, xp: n * REWARDS[k].xp, gold: n * REWARDS[k].gold });
  // M76: quem "perdeu o ritmo" volta a ser hábito, mas os dias de quando era ritual seguem valendo como ritual.
  const checks = (kind: 'ritual' | 'construir') =>
    sum(
      d.habits
        .filter((h) => h.kind !== 'abandonar')
        .map((h) => {
          const lost = h.kind === 'construir' ? lostAt(h) : null;
          return new Set(h.checks.filter((c) => c <= today && (lost && c < lost ? 'ritual' : h.kind) === kind)).size;
        }),
    );
  const cleanWeeks = sum(
    d.habits
      .filter((h) => h.kind === 'abandonar' && h.startDate <= today)
      .map((h) => {
        const points = [h.startDate, ...h.slips.filter((s) => s >= h.startDate && s <= today).sort(), today];
        let weeks = 0;
        for (let i = 1; i < points.length; i++) weeks += Math.floor(diffDays(points[i - 1], points[i]) / 7);
        return weeks;
      }),
  );
  const tasks = d.tasks.filter((t) => t.done && t.doneAt && toISO(new Date(t.doneAt)) <= today).length;
  const billsOnTime =
    d.expenses.filter((e) => !e.cardId && e.paidAt && e.paidAt <= e.dueDate && e.paidAt <= today).length +
    sum(d.cards.map((c) => Object.entries(c.paidInvoices).filter(([month, paid]) => paid <= `${month}-${String(c.dueDay).padStart(2, '0')}` && paid <= today).length));
  const reviews = d.journal.filter((j) => j.tag === 'Revisão').length;
  const entries = d.journal.length - reviews;
  // N2.17e: caixinhas. Cada vez do plano (guardar na data combinada) e cada objetivo realizado.
  const planSaves = sum((d.boxes ?? []).map((b) => b.moves.filter((m) => m.kind === 'plano' && m.date <= today).length));
  // N19B: cada período em que guardou num desafio de economia vale como uma vez do plano.
  const planSavesTotal = planSaves + vezesGuardadas(d, today);
  const realized = (d.boxes ?? []).filter((b) => b.realizedAt && b.realizedAt <= today).length;

  // N18: começar já vale (2 minutos no Destravar, até 3 por dia).
  const began = rewardedStarts(d, today);

  const sources = [
    count('ritual', checks('ritual')),
    count('conferencia', sum(d.habits.map((h) => (h.autoChecks ?? []).filter((c) => c.at <= today).length))),
    count('construir', checks('construir')),
    count('abandonar', cleanWeeks),
    count('tarefa', tasks),
    count('conta', billsOnTime),
    count('diario', entries),
    count('revisao', reviews),
    count('caixinha', planSavesTotal),
    count('rotina', doneBlocksForXp(d.rotinas, today)),
    count('viAlguem', peopleDays(d, 'seen', today).size),
    count('faleiAlguem', peopleDays(d, 'talked', today).size),
    count('comecar', began.starts),
    count('continuar', began.more),
    count('marcoDesafio', marcosDesafios(d, today)),
    count('realizar', realized),
  ];
  // N2.9: semanas com a meta do Diário cumprida (desde o desbloqueio): 10 XP por vez combinada.
  const wk = weeklyBonus(d, today);
  sources.push({ id: 'semana', label: 'Missões da semana cumpridas', rule: '10 XP por vez combinada no Diário', count: wk.weeks, xp: wk.xp, gold: 0 });
  // N17.5a: semanas em que viu alguém da lista (missão "Encontrar uma pessoa da lista").
  const pw = peopleWeekBonus(d, today);
  sources.push({ id: 'semana-pessoas', label: 'Semanas com alguém querido', rule: `${PEOPLE_WEEK_BONUS} XP por semana em que viu alguém da lista`, count: pw.weeks, xp: pw.xp, gold: 0 });
  // N18: semanas com a missão "Começar 5 coisas com 2 minutos" cumprida.
  const bw = startWeekBonus(d, today);
  sources.push({ id: 'semana-comecar', label: `Semanas com ${START_WEEK_GOAL} começos`, rule: `${START_WEEK_BONUS} XP por semana com ${START_WEEK_GOAL} começos no Destravar`, count: bw.weeks, xp: bw.xp, gold: 0 });
  // M72d: missões de Estudos da semana (revisar em 5 dias; concluir 3 tópicos explicando).
  const sw = d.study ? studyWeekBonus(d.study, d.settings.journeyUnlockedAt, today) : { weeks: 0, xp: 0 };
  sources.push({ id: 'semana-estudos', label: 'Missões de Estudos da semana', rule: `${REVIEW_WEEK_BONUS} XP (revisar em 5 dias) · ${TOPICS_WEEK_BONUS} XP (3 tópicos explicando)`, count: sw.weeks, xp: sw.xp, gold: 0 });
  // N13 pacote 5: missões da Metamorfose cumpridas (20 XP · 10 ouro cada, como as de hoje).
  const mm = metaMissionsXp(d, today);
  sources.push({ id: 'metamorfose', label: 'Missões da Metamorfose', rule: '20 XP · 10 ouro por missão do mês', count: mm.count, xp: mm.xp, gold: mm.gold });
  // N13 pacote 6: confrontos vencidos com "O Excesso" (60/100/150 XP).
  const mb = metaBossXp(d, today);
  sources.push({ id: 'chefe-metamorfose', label: 'O Excesso (Metamorfose)', rule: '3 meses 60 XP · 6 meses 100 XP · final 150 XP', count: mb.count, xp: mb.xp, gold: mb.gold });
  const xp = sum(sources.map((s) => s.xp));
  return {
    xp,
    gold: sum(sources.map((s) => s.gold)),
    missions: sum(sources.map((s) => s.count)),
    sources: sources.filter((s) => s.count > 0),
    ...levelFromXp(xp),
  };
}

// ---------- N2.8b: bônus de XP dos itens vestidos ----------

/** Itens que dão +10% de XP nos hábitos de um atributo (artefatos, anéis, colares, Cajado do saber, Botas aladas). */
export const XP_ATTR_ITEMS: Record<string, string> = {
  pena: 'AGI', bracelete: 'FOR', grimorio: 'INT', gota: 'RES', lanterna: 'SAB', ampulheta: 'DIS',
  anelFoco: 'INT', denteLobo: 'FOR', cajadoSaber: 'INT', aladas: 'AGI', lanternaCalma: 'SAB',
};

/** Desde quando o item está vestido (só se estiver vestido agora; sem registro, conta a partir de hoje). */
export function itemSince(d: AppData, id: string, today: string = todayISO()): string | null {
  const j = d.journey;
  if (!j || !Object.values(j.equipped ?? {}).includes(id)) return null;
  return j.equippedAt?.[id] ?? today;
}

/** XP ganho entre duas datas (inclusive), só pelo que foi feito. */
export const xpBetween = (d: AppData, from: string, to: string) => baseStats(d, to).xp - baseStats(d, addDays(from, -1)).xp;

/** Bônus de XP dos itens vestidos, desde o dia em que cada um foi vestido. */
export function itemXp(d: AppData, today: string = todayISO()): number {
  let bonus = 0;
  // +10% nos hábitos do atributo do item (e no diário, com a Lanterna da calma).
  for (const [id, attr] of Object.entries(XP_ATTR_ITEMS)) {
    const since = itemSince(d, id, today);
    if (!since) continue;
    for (const h of d.habits) {
      if (h.kind === 'abandonar' || !(h.attrs ?? []).includes(attr)) continue;
      const n = new Set(h.checks.filter((c) => c >= since && c <= today)).size;
      bonus += n * REWARDS[h.kind === 'ritual' ? 'ritual' : 'construir'].xp * 0.1;
      bonus += (h.autoChecks ?? []).filter((c) => c.at >= since && c.at <= today).length * REWARDS.conferencia.xp * 0.1;
    }
    if (id === 'lanternaCalma') bonus += d.journal.filter((j) => j.tag !== 'Revisão' && j.createdAt.slice(0, 10) >= since && j.createdAt.slice(0, 10) <= today).length * REWARDS.diario.xp * 0.1;
  }
  // Estrela polar e Lâmina da ordem: +10% de XP em tudo.
  for (const id of ['polar', 'laminaOrdem']) {
    const since = itemSince(d, id, today);
    if (since) bonus += xpBetween(d, since, today) * 0.1;
  }
  // Pena da fênix: depois de uma recaída, os 7 dias seguintes valem XP em dobro.
  const fenix = itemSince(d, 'penaFenix', today);
  if (fenix) {
    const starts = d.habits.filter((h) => h.kind === 'abandonar').flatMap((h) => h.slips.filter((s) => s >= fenix && s <= today)).sort();
    let end = '';
    for (const st of starts) {
      const from = st > end ? st : addDays(end, 1);
      const to = addDays(st, 6) < today ? addDays(st, 6) : today;
      if (from <= to) bonus += xpBetween(d, from, to);
      if (to > end) end = to;
    }
  }
  return Math.floor(bonus);
}

/** XP, nível e ouro da Jornada: o que foi feito mais o bônus dos itens vestidos. */
export function journeyStats(d: AppData, today: string = todayISO()) {
  const base = baseStats(d, today);
  const extra = itemXp(d, today);
  if (!extra) return base;
  const xp = base.xp + extra;
  const sources = [...base.sources, { id: 'itens', label: 'Itens vestidos', rule: 'Bônus dos itens: +10% no atributo do item, Estrela polar, Pena da fênix…', count: 0, xp: extra, gold: 0 }];
  return { ...base, xp, sources, ...levelFromXp(xp) };
}
