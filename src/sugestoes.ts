/**
 * M53.2: sugestões da rotina, tiradas do uso. Regra pura: no aparelho, sem internet e sem IA; nada muda sem a pessoa aceitar.
 * Aparecem no Início (cartão "Para você", no máximo 2 por dia), em Rotinas › Semana e na lista inteira do Perfil.
 * Responder em um lugar vale para todos. "Agora não": 7 dias sem voltar na 1ª vez, 30 da 2ª em diante (`profile.suggest`).
 * Ordem: horário · troca de dia · bloco pulado · bloco novo. Cada bloco (e cada prática) rende uma sugestão só.
 */
import { isFreeDay } from './diaLivre.ts';
import { activeModels, DOING, isPracticeLink, ON_DAY, DAYS, SKIP_MIN, timedPractices, usualTime, usualTimes } from './perfilUso.ts';
import { dislikes, learnFrom, learnOn, snoozed, suggestOn } from './profile.ts';
import { applyTip, BLOCK_COLORS, blocksFor, daysOf, findBlock, FREE_ID, fromMin, isExtraPiece, isFreeBlock, isOptional, isSkipped, markOf, modelIdFor, NIGHT_AT, routineTips, toMin } from './rotinas.ts';
import { isHidden } from './setup.ts';
import type { AppData, DayModel, PracticeType, RoutineBlock, Rotinas } from './types.ts';
import { addDays, fromISO, todayISO, uid } from './utils.ts';

export type RoutineSugKind = 'horario' | 'dia' | 'pulado' | 'novo';
export interface RoutineSug {
  /** Serve para lembrar do "Agora não": `bloco:<id>` (os dois tipos de horário), `dia:<modelo>:<dia>` ou `novo:<prática>`. */
  id: string;
  kind: RoutineSugKind;
  icon: string;
  title: string;
  /** Texto com **destaques**. */
  why: string;
  /** Como vai ficar: onde, o de antes (vazio = é novo) e o de depois. */
  where: string;
  before: string;
  after: string;
  /** Texto do botão de aceitar. */
  label: string;
  /** Aviso depois de aceitar. */
  done: [string, string];
  apply: (d: AppData) => AppData;
}

const FULL = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const WEEK = [1, 2, 3, 4, 5, 6, 0]; // segunda primeiro
const male = (wd: number) => wd === 0 || wd === 6;
const and = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} e ${xs[xs.length - 1]}` : (xs[0] ?? ''));
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** "às 22:00", "à 01:15". */
const atHour = (t: string) => `${[1, 13].includes(Number(t.slice(0, 2))) ? 'à' : 'às'} ${t}`;
const aroundHour = (t: string) => `${[1, 13].includes(Number(t.slice(0, 2))) ? 'da' : 'das'} **${t}**`;
/** "o Dia de estudos", ou "Folga" entre aspas quando o nome não pede artigo. */
const theModel = (name: string) => (/^dia\b/i.test(name) ? `o ${name}` : `"${name}"`);
const span = (b: Pick<RoutineBlock, 'flex'>, start: string, end: string) => (b.flex === 'janela' ? `entre ${start} e ${end}` : `${start} a ${end}`);
const lenOf = (b: Pick<RoutineBlock, 'start' | 'end'>) => (toMin(b.end) - toMin(b.start) + 1440) % 1440 || 1440;
/** De madrugada o bloco cairia no começo do dia na rotina: melhor não sugerir. */
const tooLate = (at: number) => at < 240;

// ---------- Cabe ali? ----------

/** Um bloco com ligação, na hora marcada, ocupa o lugar. Tempo livre e blocos flexíveis não. */
const busy = (blocks: RoutineBlock[], at: number, len: number, skip: string) =>
  blocks.some((b) => {
    if (b.id === skip || b.flex || isFreeBlock(b)) return false;
    const s = toMin(b.start);
    return [-1440, 0, 1440].some((k) => at < s + k + lenOf(b) && s + k < at + len);
  });
/** Os blocos que valem em qualquer dia: "Todos os dias" e os de evento ativo. */
const everyDay = (r: Rotinas) => activeModels(r).filter((m) => m.base || m.evento);
const onWeek = (r: Rotinas) => activeModels(r).filter((m) => !m.base && !m.evento && m.id !== FREE_ID);
/** Cabe no modelo? Com várias noites para escolher, basta caber em uma. */
function fits(m: DayModel, at: number, len: number, skip = ''): boolean {
  return !busy(m.blocks, at, len, skip) && (!m.nights.length || m.nights.some((n) => !busy(n.blocks, at, len, skip)));
}
const fitsAll = (r: Rotinas, home: DayModel | undefined, at: number, len: number, skip = '') =>
  [...everyDay(r), ...(home && !home.base && !home.evento ? [home] : home ? onWeek(r) : [])].every((m) => fits(m, at, len, skip));

// ---------- 1. Horário ----------

const homeOf = (r: Rotinas, id: string): DayModel | undefined => r.models.find((m) => [...m.blocks, ...m.nights.flatMap((n) => n.blocks)].some((b) => b.id === id));
/** O aviso do bloco pulado e o do horário real mudam o bloco do mesmo jeito. */
const moveBlock = (id: string, newStart: string, newEnd: string, today: string) => applyTip({ blockId: id, newStart, newEnd }, today);

function timeSugs(d: AppData, today: string): RoutineSug[] {
  return usualTimes(d, today).flatMap((t): RoutineSug[] => {
    const b = t.far;
    if (!b || tooLate(t.at) || d.profile.notSo.includes(`hora:${t.key}`)) return [];
    const m = homeOf(d.rotinas, b.id);
    const len = lenOf(b);
    if (!m || !fitsAll(d.rotinas, m, t.at, len, b.id)) return [];
    const [start, end] = [fromMin(t.at), fromMin(t.at + len)];
    return [{
      id: `bloco:${b.id}`,
      kind: 'horario',
      icon: 'clock',
      title: `${b.name} ${atHour(start)}`,
      why: `Você costuma ${t.key === 'estudo' ? 'estudar' : DOING[t.key]} por volta ${aroundHour(start)} (${t.hits} de ${t.total} ${t.key === 'estudo' ? 'sessões de Foco' : 'vezes'}). Na rotina está **${b.start}**.`,
      where: m.name,
      before: span(b, b.start, b.end),
      after: span(b, start, end),
      label: `Mudar para ${start}`,
      done: ['Horário mudado', `${b.name} agora é ${span(b, start, end)}.`],
      apply: moveBlock(b.id, start, end, today),
    }];
  });
}

// ---------- 2. Troca de dia ----------

/** Parte dos blocos marcada "Pulei" para dizer que o dia foi quase todo pulado, e a parte dos dias assim. */
const MOST = 2 / 3;
const DAY_SHARE = 0.6;

/** Dias da semana `wd` com o modelo, desde o primeiro com alguma marca: quantos foram e em quantos quase tudo foi pulado. */
function skippedDays(r: Rotinas, m: DayModel, wd: number, from: string, today: string, ignore: (b: RoutineBlock) => boolean): { bad: number; total: number } {
  let [bad, total] = [0, 0];
  for (let day = addDays(from, (wd - fromISO(from).getDay() + 7) % 7); day <= today; day = addDays(day, 7)) {
    if (modelIdFor(r, day) !== m.id) continue;
    const off = isSkipped(r, day);
    const blocks = off ? [] : blocksFor(r, day).filter((b) => b.from === m.id && !isFreeBlock(b) && !isExtraPiece(b.id) && !isOptional(r, day, b) && !ignore(b));
    const skipped = blocks.filter((b) => markOf(r, day, b.id) === 'pulei').length;
    const marked = off || blocks.some((b) => markOf(r, day, b.id));
    // Hoje só conta com o dia já resolvido; antes da primeira marca, a rotina ainda não era usada.
    if (!marked && (!total || day === today)) continue;
    const lost = off || (blocks.length > 0 && skipped / blocks.length >= MOST);
    if (day === today && !lost) continue;
    if (!off && !blocks.length) continue;
    total++;
    if (lost) bad++;
  }
  return { bad, total };
}

function daySugs(d: AppData, today: string): (RoutineSug & { model: string })[] {
  const r = d.rotinas;
  const from = learnFrom(d.profile, today);
  const full = d.profile.about.rhythm.busy;
  const out: { n: number; s: RoutineSug & { model: string } }[] = [];
  for (const m of onWeek(r)) {
    for (const wd of daysOf(r, m.id)) {
      const ignore = (b: RoutineBlock) => d.profile.notSo.includes(`pula:${b.name.trim().toLowerCase()}:${wd}`);
      const { bad, total } = skippedDays(r, m, wd, from, today, ignore);
      if (bad < SKIP_MIN || bad / total < DAY_SHARE) continue;
      // O próximo dia sem rotina, fora dos dias que a pessoa contou que são cheios.
      const to = [1, 2, 3, 4, 5, 6].map((i) => (wd + i) % 7).find((x) => !r.week[x] && !full.includes(x));
      if (to === undefined) continue;
      out.push({ n: bad, s: {
        id: `dia:${m.id}:${wd}`,
        model: m.id,
        kind: 'dia',
        icon: 'calendar',
        title: `Passar ${theModel(m.name)} para ${male(to) ? 'o' : 'a'} ${FULL[to]}`,
        why: `Em **${bad} de ${total} ${DAYS[wd]}** você pulou quase tudo. ${male(to) ? 'O' : 'A'} ${FULL[to]} está sem rotina.`,
        where: m.name,
        before: FULL[wd],
        after: FULL[to],
        label: `Passar para ${FULL[to]}`,
        done: ['Dia trocado', `${m.name} agora é ${ON_DAY[to]}.`],
        apply: (x) => ({ ...x, rotinas: { ...x.rotinas, week: x.rotinas.week.map((id, i) => (i === wd ? '' : i === to ? m.id : id)) } }),
      } });
    }
  }
  return out.sort((a, b) => b.n - a.n).map((x) => x.s);
}

// ---------- 3. Bloco pulado ----------

function skipSugs(d: AppData, today: string): RoutineSug[] {
  const from = [learnFrom(d.profile, today), addDays(today, -6)].sort()[1];
  return routineTips(d.rotinas, from, today, today).flatMap((t): RoutineSug[] => {
    const b = findBlock(d.rotinas, t.blockId)?.b;
    if (!b || d.profile.notSo.includes(`pula:${t.name.trim().toLowerCase()}`)) return [];
    return [{
      id: `bloco:${t.blockId}`,
      kind: 'pulado',
      icon: 'clock',
      title: `${t.name} ${b.flex === 'janela' ? span(b, t.newStart, t.newEnd) : atHour(t.newStart)}`,
      why: `Você pulou ${t.name} **${t.skipped} vezes** ${b.flex === 'janela' ? span(b, t.start, t.end) : `${atHour(t.start).split(' ')[0]} **${t.start}**`} nos últimos 7 dias. Meia hora depois pode caber melhor.`,
      where: homeOf(d.rotinas, t.blockId)?.name ?? '',
      before: span(b, t.start, t.end),
      after: span(b, t.newStart, t.newEnd),
      label: `Mudar para ${t.newStart}`,
      done: ['Horário mudado', `${t.name} agora é ${span(b, t.newStart, t.newEnd)}.`],
      apply: applyTip(t, today),
    }];
  });
}

// ---------- 4. Bloco novo ----------

export const NAME: Record<PracticeType, string> = { meditacao: 'meditação', respiracao: 'respiração', alongamento: 'alongamento', yoga: 'yoga', treino: 'treino', caminhada: 'caminhada' };
export const DID: Record<PracticeType, string> = { meditacao: 'meditou', respiracao: 'fez a respiração', alongamento: 'alongou', yoga: 'fez yoga', treino: 'treinou', caminhada: 'caminhou' };
const SHE: PracticeType[] = ['meditacao', 'respiracao', 'caminhada'];
/** Vezes, a parte dos dias do grupo e a parte de cada dia da semana dele. */
const NEW_MIN = 4;
const NEW_SHARE = 0.6;
const EACH_SHARE = 0.5;

/** A prática já está em algum bloco (direto ou por um hábito ligado a ela)? */
function inRoutine(d: AppData, type: PracticeType): boolean {
  const habits = new Set(d.habits.filter((h) => h.link.split(':')[0] === type).map((h) => `habito:${h.id}`));
  return activeModels(d.rotinas).some((m) => [...m.blocks, ...m.nights.flatMap((n) => n.blocks)].some((b) => isPracticeLink(b.link, type) || habits.has(b.link)));
}
/** Duração do meio, de 5 em 5 minutos. */
const usualLen = (mins: number[]) => Math.min(180, Math.max(5, Math.round([...mins].sort((a, b) => a - b)[Math.floor(mins.length / 2)] / 5) * 5));

function newSugs(d: AppData, today: string): RoutineSug[] {
  const r = d.rotinas;
  const from = learnFrom(d.profile, today);
  const timed = timedPractices(d, from, today);
  // Onde pode entrar: um modelo (vale em todos os dias dele) ou um dia sem rotina, que ganha um modelo novo.
  const homes: { model?: DayModel; days: number[] }[] = [
    ...onWeek(r).map((model) => ({ model, days: WEEK.filter((wd) => r.week[wd] === model.id) })),
    ...WEEK.filter((wd) => !r.week[wd]).map((wd) => ({ days: [wd] })),
  ];
  const out: { n: number; s: RoutineSug }[] = [];
  for (const type of [...new Set(timed.map((s) => s.type))]) {
    if (inRoutine(d, type) || dislikes(d.profile, type) || d.profile.notSo.includes(`hora:${type}`)) continue;
    const mine = timed.filter((s) => s.type === type);
    const on = new Set(mine.map((s) => s.date));
    const first = [...on].sort()[0];
    const best = homes.flatMap((h) => {
      const per = h.days.map((wd) => {
        const [x, days] = [{ done: 0, total: 0 }, addDays(first, (wd - fromISO(first).getDay() + 7) % 7)];
        for (let day = days; day <= today; day = addDays(day, 7)) {
          if (on.has(day)) x.done++;
          if (on.has(day) || day < today) x.total++;
        }
        return x;
      });
      const [done, total] = [per.reduce((s, x) => s + x.done, 0), per.reduce((s, x) => s + x.total, 0)];
      if (done < NEW_MIN || done / total < NEW_SHARE || per.some((x) => !x.total || x.done / x.total < EACH_SHARE)) return [];
      const there = mine.filter((s) => h.days.includes(fromISO(s.date).getDay()));
      const t = usualTime(there.map((s) => s.start));
      const len = usualLen(there.map((s) => s.minutes));
      if (!t || tooLate(t.at) || !(h.model ? fitsAll(r, h.model, t.at, len) : fitsAll(r, undefined, t.at, len))) return [];
      return [{ ...h, done, total, at: t.at, len }];
    }).sort((a, b) => b.done / b.total - a.done / a.total || b.done - a.done)[0];
    if (!best) continue;
    const { model, days, done, total } = best;
    const [start, end] = [fromMin(best.at), fromMin(best.at + best.len)];
    const newName = `Dia de ${NAME[type]}`;
    out.push({ n: done, s: {
      id: `novo:${type}`,
      kind: 'novo',
      icon: 'plus',
      title: `Pôr ${NAME[type]} ${and(days.map((wd) => ON_DAY[wd]))}`,
      why: `Você ${DID[type]} em **${done} de ${total} ${and(days.map((wd) => DAYS[wd]))}**, quase sempre por volta ${aroundHour(start)}, e ${SHE.includes(type) ? 'ela' : 'ele'} não está na rotina.`,
      where: `${model ? model.name : `${newName} (modelo novo)`} · ${and(days.map((wd) => FULL[wd]))}`,
      before: '',
      after: `${cap(NAME[type])}, ${start} a ${end}`,
      label: 'Pôr na rotina',
      done: ['Bloco na rotina', `${cap(NAME[type])} ${and(days.map((wd) => ON_DAY[wd]))}, ${start} a ${end}.`],
      apply: (x) => {
        const block: RoutineBlock = { id: uid(), start, end, name: cap(NAME[type]), link: `pratica:${type}`, color: BLOCK_COLORS[0] };
        const rot = x.rotinas;
        if (model) return { ...x, rotinas: { ...rot, models: rot.models.map((m) => (m.id === model.id ? { ...m, blocks: [...m.blocks, block] } : m)) } };
        const fresh: DayModel = { id: uid(), name: newName, color: BLOCK_COLORS[0], base: false, blocks: [block], hideHabits: [], nights: [], nightAt: NIGHT_AT };
        return { ...x, rotinas: { ...rot, models: [...rot.models, fresh], week: rot.week.map((id, i) => (days.includes(i) ? fresh.id : id)) } };
      },
    } });
  }
  return out.sort((a, b) => b.n - a.n).map((x) => x.s);
}

/** Todas as sugestões da rotina que valem agora. `d` já vem sem os módulos trancados com o PIN. */
export function routineSugs(d: AppData, today: string = todayISO()): RoutineSug[] {
  if (!suggestOn(d.profile, 'rotina') || isHidden(d, 'rotinas') || isFreeDay(d, today)) return [];
  const byTime = learnOn(d.profile, 'horarios');
  const bySkip = learnOn(d.profile, 'falta');
  const time = byTime ? timeSugs(d, today) : [];
  const day = bySkip ? daySugs(d, today).filter((s) => !snoozed(d.profile, s.id, today)) : [];
  // A hora real é outra, ou o dia inteiro vai mal: não pergunta também sobre a meia hora do mesmo bloco.
  const skip = (bySkip ? skipSugs(d, today) : []).filter((s) => {
    const home = homeOf(d.rotinas, s.id.slice(6))?.id;
    return !time.some((t) => t.id === s.id) && !day.some((x) => x.model === home);
  });
  return [...time, ...day, ...skip, ...(byTime ? newSugs(d, today) : [])].filter((s) => !snoozed(d.profile, s.id, today));
}
