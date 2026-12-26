/**
 * M53.3: "O que o app percebeu" na Revisão. Regra pura: a semana contra o normal das 8 semanas de antes.
 * Só fala do que saiu do normal, no máximo 5 linhas; sem nada diferente, a lista vem vazia. Na semana em andamento,
 * só entra o que já dá para dizer (o que passou do normal), nunca o que ainda pode ser feito.
 */
import { isAuto, isDone, isScheduled, startOf, weekday } from './habits.ts';
import { learnOn, suggestOn } from './profile.ts';
import { spentBetween } from './review.ts';
import { fromMin, toMin } from './rotinas.ts';
import { isHidden } from './setup.ts';
import { DID, NAME } from './sugestoes.ts';
import { whole } from './sugestoesModulos.ts';
import type { AppData, PracticeType } from './types.ts';
import { addDays, sum, todayISO } from './utils.ts';

export interface WeekFact {
  id: string;
  icon: string;
  text: string;
  /** O normal, para comparar. */
  sub: string;
}

const WEEKS = 8;
/** Semanas de registro para existir um "normal". */
const KNOWN_WEEKS = 3;
export const WEEK_FACTS = 5;
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const times = (n: number) => (Math.round(n) < 1 ? 'menos de 1' : String(Math.round(n)));
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const daysOf = (start: string) => Array.from({ length: 7 }, (_, i) => addDays(start, i));

/** `d` já vem sem os módulos trancados com o PIN. */
export function weekFacts(d: AppData, start: string, today: string = todayISO()): WeekFact[] {
  const end = addDays(start, 6);
  if (start > today) return [];
  const over = end < today;
  const last = over ? end : today;
  const before = Array.from({ length: WEEKS }, (_, i) => addDays(start, -7 * (i + 1))).filter((w) => w >= d.profile.learn.since);
  const nucleo = !isHidden(d, 'nucleo');
  const [most, late, hours] = [learnOn(d.profile, 'mais'), learnOn(d.profile, 'falta'), learnOn(d.profile, 'horarios')];
  const up: WeekFact[] = [];
  const down: WeekFact[] = [];

  // ---------- Hábitos (só com a semana quase inteira: faltando muito dia, 3 de 3 ainda não diz nada) ----------
  if (nucleo && last >= addDays(start, 5)) {
    const rows = d.habits
      .filter((h) => h.kind !== 'abandonar')
      .flatMap((h) => {
        const from = startOf(h);
        const week = (w: string, to: string) => {
          const days = daysOf(w).filter((x) => x <= to && x >= from && isScheduled(h, x) && !isAuto(h, x) && x >= (h.daysFrom?.[weekday(x)] ?? ''));
          return { done: days.filter((x) => isDone(h, x)).length, total: days.filter((x) => x < today || isDone(h, x)).length };
        };
        const now = week(start, last);
        const old = before.map((w) => week(w, addDays(w, 6))).filter((x) => x.total >= 3);
        if (now.total < 3 || old.length < KNOWN_WEEKS) return [];
        const rate = now.done / now.total;
        const usual = avg(old.map((x) => x.done / x.total));
        return [{ h, now, old, rate, usual, gap: rate - usual }];
      });
    const best = rows.filter((x) => x.rate >= 0.8 && x.gap >= 0.25).sort((a, b) => b.gap - a.gap)[0];
    const usualText = (x: (typeof rows)[number]) => `O normal é ${times(avg(x.old.map((o) => o.done)))} por semana`;
    if (best && most) {
      const record = best.old.length >= 6 && best.old.every((o) => o.done / o.total < best.rate);
      up.push({ id: `habito:${best.h.id}`, icon: 'flame', text: `${best.h.name}: ${best.now.done} de ${best.now.total} dias`, sub: record ? 'Sua melhor semana em 2 meses' : usualText(best) });
    }
    const worst = over ? rows.filter((x) => x.rate <= 0.35 && x.gap <= -0.35).sort((a, b) => a.gap - b.gap)[0] : undefined;
    if (worst && late) down.push({ id: `habito:${worst.h.id}`, icon: 'sprout', text: `${worst.h.name}: ${worst.now.done} de ${worst.now.total} dias`, sub: usualText(worst) });
  }

  // ---------- Práticas ----------
  if (nucleo) {
    const first = [...d.sessions].map((s) => s.date).sort()[0];
    const weeks = before.filter((w) => first && addDays(w, 6) >= first);
    if (weeks.length >= KNOWN_WEEKS) {
      const count = (type: PracticeType, w: string, to: string) => new Set(d.sessions.filter((s) => s.type === type && s.date >= w && s.date <= to).map((s) => s.date)).size;
      const rows = (Object.keys(NAME) as PracticeType[]).map((type) => ({ type, now: count(type, start, last), usual: avg(weeks.map((w) => count(type, w, addDays(w, 6)))) }));
      const more = rows.filter((x) => x.now >= 2 && x.now >= x.usual * 1.75).sort((a, b) => b.now - b.usual - (a.now - a.usual))[0];
      if (more && most) up.push({ id: `pratica:${more.type}`, icon: ICON[more.type], text: `${cap(DID[more.type])} ${more.now} vezes`, sub: `O normal é ${times(more.usual)} por semana` });
      const less = over ? rows.filter((x) => !x.now && x.usual >= 2).sort((a, b) => b.usual - a.usual)[0] : undefined;
      if (less && late) down.push({ id: `pratica:${less.type}`, icon: ICON[less.type], text: `Semana sem ${NAME[less.type]}`, sub: `O normal é ${times(less.usual)} por semana` });
    }
  }

  // ---------- Gastos (só os do dia a dia: conta fixa cai numa semana e não na outra) ----------
  if (!isHidden(d, 'financas') && suggestOn(d.profile, 'financas')) {
    const daily = { expenses: d.expenses.filter((e) => e.kind === 'avulsa') };
    const by = (from: string, to: string) => {
      const m = new Map<string, number>();
      for (const x of spentBetween(daily, from, to)) m.set(x.categoryId, sum([m.get(x.categoryId) ?? 0, x.amount]));
      return m;
    };
    const first = daily.expenses.map((e) => e.purchaseDate ?? e.dueDate).sort()[0];
    const old = before.filter((w) => first && addDays(w, 6) >= first).map((w) => by(w, addDays(w, 6)));
    const now = by(start, last);
    if (old.length >= KNOWN_WEEKS) {
      const rows = d.categories.flatMap((c) => {
        // Categoria de vez em quando não tem um normal por semana.
        if (old.filter((m) => m.get(c.id)).length < old.length / 2) return [];
        const usual = avg(old.map((m) => m.get(c.id) ?? 0));
        const spent = now.get(c.id) ?? 0;
        return [{ c, spent, usual, gap: spent - usual }];
      });
      const more = rows.filter((x) => x.spent >= x.usual * 1.5 && x.gap >= 50).sort((a, b) => b.gap - a.gap)[0];
      const less = over ? rows.filter((x) => x.spent <= x.usual * 0.5 && x.gap <= -50).sort((a, b) => a.gap - b.gap)[0] : undefined;
      const x = more ?? less;
      if (x) up.push({ id: `gasto:${x.c.id}`, icon: 'bars', text: `${x.c.name}: ${whole(x.spent)}`, sub: `O normal é ${whole(x.usual)} por semana` });
    }
  }

  // ---------- Sono (contado a partir do meio-dia, para a meia-noite não partir a conta) ----------
  if (nucleo && hours) {
    const bed = (from: string, to: string) => Object.entries(d.health.sleep).filter(([day]) => day >= from && day <= to).map(([, e]) => (toMin(e.bed) + 720) % 1440);
    const now = bed(start, last);
    const old = before.length ? bed(before[before.length - 1], addDays(start, -1)) : [];
    const gap = Math.round((avg(now) - avg(old)) / 5) * 5;
    if (now.length >= 3 && old.length >= 8 && Math.abs(gap) >= 30) {
      const at = (xs: number[]) => fromMin((Math.round(avg(xs) / 5) * 5 + 720) % 1440);
      const size = Math.abs(gap) < 60 ? `${Math.abs(gap)} min` : `${Math.floor(Math.abs(gap) / 60)} h${Math.abs(gap) % 60 ? ` ${Math.abs(gap) % 60} min` : ''}`;
      up.push({ id: 'sono', icon: 'moon', text: `Dormiu ${size} mais ${gap > 0 ? 'tarde' : 'cedo'}`, sub: `Média de ${at(now)}; o normal é ${at(old)}` });
    }
  }

  return [...up, ...down].slice(0, WEEK_FACTS);
}

const ICON: Record<PracticeType, string> = { meditacao: 'heart', respiracao: 'heart', alongamento: 'smile', yoga: 'smile', treino: 'dumbbell', caminhada: 'flag' };
