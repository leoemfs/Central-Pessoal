/**
 * Saúde › Dieta (N1.2): regras puras.
 * - O app não monta dieta nem dá conselho: a pessoa escreve o plano (o dela ou o da nutricionista).
 * - Um ou mais planos; um fica em uso. "Dias diferentes" é opcional (variações por dia da semana).
 * - No dia a dia: cada refeição é marcada como segui · em parte · fugi. "Fugi" é só registro, sem cor de erro.
 */
import type { AppData, UserList, DietData, DietLog, DietMark, DietMeal, DietPlan, DietSource, DietVariant } from './types.ts';
import { addDays } from './utils.ts';
import { addItemFromText, newList, scaledQty } from './lists.ts';

export const MARKS: { id: DietMark; label: string }[] = [
  { id: 'segui', label: 'Segui' },
  { id: 'parte', label: 'Em parte' },
  { id: 'fugi', label: 'Fugi' },
];

/** Refeições sugeridas ao criar um plano (dá para apagar e renomear). */
export const DEFAULT_MEALS: { name: string; time: string }[] = [
  { name: 'Café da manhã', time: '07:30' },
  { name: 'Lanche da manhã', time: '10:00' },
  { name: 'Almoço', time: '12:30' },
  { name: 'Lanche da tarde', time: '16:00' },
  { name: 'Jantar', time: '19:30' },
  { name: 'Ceia', time: '22:00' },
];

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

export function emptyDiet(): DietData {
  return { plans: [], activeId: null, log: {}, dayVariant: {}, extras: {} };
}

type Rec = Record<string, unknown>;
const isRec = (x: unknown): x is Rec => typeof x === 'object' && x !== null && !Array.isArray(x);
const str = (x: unknown) => (typeof x === 'string' ? x : '');
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const isMark = (x: unknown): x is DietMark => MARKS.some((m) => m.id === x);

function normMeal(raw: Rec): DietMeal {
  return {
    id: str(raw.id),
    name: str(raw.name) || 'Refeição',
    time: HHMM.test(str(raw.time)) ? str(raw.time) : '',
    food: str(raw.food),
    alts: Array.isArray(raw.alts) ? raw.alts.filter((a): a is string => typeof a === 'string' && a.trim() !== '') : [],
    recipes: Array.isArray(raw.recipes) ? [...new Set(raw.recipes.filter((r): r is string => typeof r === 'string' && r !== ''))] : [],
  };
}

function normVariant(raw: Rec): DietVariant {
  const days = Array.isArray(raw.days) ? [...new Set(raw.days.filter((n): n is number => Number.isInteger(n) && n >= 0 && n <= 6))].sort() : [];
  return {
    id: str(raw.id),
    name: str(raw.name) || 'Todos os dias',
    days: days.length ? days : [...ALL_DAYS],
    meals: Array.isArray(raw.meals) ? raw.meals.filter((m): m is Rec => isRec(m) && typeof m.id === 'string' && m.id !== '').map(normMeal) : [],
  };
}

function normPlan(raw: Rec): DietPlan {
  const variants = Array.isArray(raw.variants) ? raw.variants.filter((v): v is Rec => isRec(v) && typeof v.id === 'string' && v.id !== '').map(normVariant) : [];
  return {
    id: str(raw.id),
    name: str(raw.name) || 'Minha dieta',
    source: raw.source === 'nutri' ? 'nutri' : 'eu',
    nutri: str(raw.nutri),
    consultDate: DAY.test(str(raw.consultDate)) ? str(raw.consultDate) : null,
    notes: str(raw.notes),
    split: raw.split === true && variants.length > 1,
    variants: variants.length ? variants : [{ id: `${str(raw.id)}-v`, name: 'Todos os dias', days: [...ALL_DAYS], meals: [] }],
    createdAt: str(raw.createdAt),
  };
}

export function normalizeDiet(raw: unknown): DietData {
  if (!isRec(raw)) return emptyDiet();
  const plans = Array.isArray(raw.plans) ? raw.plans.filter((p): p is Rec => isRec(p) && typeof p.id === 'string' && p.id !== '').map(normPlan) : [];
  const log: DietData['log'] = {};
  if (isRec(raw.log))
    for (const [day, meals] of Object.entries(raw.log)) {
      if (!DAY.test(day) || !isRec(meals)) continue;
      const m: Record<string, DietLog> = {};
      for (const [id, v] of Object.entries(meals)) if (isRec(v) && isMark(v.mark)) m[id] = { mark: v.mark, option: Number.isInteger(v.option) && (v.option as number) >= 0 ? (v.option as number) : 0 };
      if (Object.keys(m).length) log[day] = m;
    }
  const strRec = (x: unknown) => (isRec(x) ? Object.fromEntries(Object.entries(x).filter((e): e is [string, string] => DAY.test(e[0]) && typeof e[1] === 'string' && e[1] !== '')) : {});
  const activeId = typeof raw.activeId === 'string' && plans.some((p) => p.id === raw.activeId) ? raw.activeId : null;
  return { plans, activeId, log, dayVariant: strRec(raw.dayVariant), extras: strRec(raw.extras) };
}

// ---------- Criar e editar ----------

export function newMeal(id: string, name = 'Refeição', time = ''): DietMeal {
  return { id, name, time, food: '', alts: [], recipes: [] };
}

/** Plano novo com as refeições comuns (vazias). `ids` gera ids únicos. */
export function newPlan(ids: () => string, source: DietSource, createdAt: string): DietPlan {
  const id = ids();
  return {
    id,
    name: source === 'nutri' ? 'Dieta da nutricionista' : 'Minha dieta',
    source,
    nutri: '',
    consultDate: null,
    notes: '',
    split: false,
    variants: [{ id: ids(), name: 'Todos os dias', days: [...ALL_DAYS], meals: DEFAULT_MEALS.map((m) => newMeal(ids(), m.name, m.time)) }],
    createdAt,
  };
}

/**
 * Liga "dias diferentes": a variação atual vira "Dia de treino" (seg, qua, sex) e ganha uma cópia "Dia de descanso" (os outros dias).
 * Desligar fica só com a primeira variação, valendo todos os dias.
 */
export function setSplit(p: DietPlan, on: boolean, ids: () => string): DietPlan {
  if (on === p.split) return p;
  if (!on) return { ...p, split: false, variants: [{ ...p.variants[0], name: 'Todos os dias', days: [...ALL_DAYS] }] };
  const base = p.variants[0];
  const second = p.variants[1] ?? { id: ids(), name: 'Dia de descanso', days: [0, 2, 4, 6], meals: base.meals.map((m) => ({ ...m, id: ids() })) };
  return { ...p, split: true, variants: [{ ...base, name: base.name === 'Todos os dias' ? 'Dia de treino' : base.name, days: base.days.length === 7 ? [1, 3, 5] : base.days }, second, ...p.variants.slice(2)] };
}

/** Um dia da semana pertence a uma variação só: marcar num tira das outras. */
export function toggleVariantDay(p: DietPlan, variantId: string, dow: number): DietPlan {
  const v = p.variants.find((x) => x.id === variantId);
  if (!v) return p;
  const on = v.days.includes(dow);
  return {
    ...p,
    variants: p.variants.map((x) =>
      x.id === variantId ? { ...x, days: on ? x.days.filter((d) => d !== dow) : [...x.days, dow].sort() } : on ? x : { ...x, days: x.days.filter((d) => d !== dow) },
    ),
  };
}

export function savePlan(p: DietPlan) {
  return (d: AppData): AppData => {
    const diet = d.health.diet;
    const exists = diet.plans.some((x) => x.id === p.id);
    const plans = exists ? diet.plans.map((x) => (x.id === p.id ? p : x)) : [...diet.plans, p];
    return { ...d, health: { ...d.health, diet: { ...diet, plans, activeId: diet.activeId ?? p.id } } };
  };
}

export function choosePlan(id: string) {
  return (d: AppData): AppData => ({ ...d, health: { ...d.health, diet: { ...d.health.diet, activeId: d.health.diet.plans.some((p) => p.id === id) ? id : d.health.diet.activeId } } });
}

/** Apaga o plano; as marcações antigas ficam no histórico (contam pelo que foi marcado). */
export function removePlan(id: string) {
  return (d: AppData): AppData => {
    const plans = d.health.diet.plans.filter((p) => p.id !== id);
    const activeId = d.health.diet.activeId === id ? (plans[0]?.id ?? null) : d.health.diet.activeId;
    return { ...d, health: { ...d.health, diet: { ...d.health.diet, plans, activeId } } };
  };
}

// ---------- O dia ----------

export function activePlan(d: Pick<AppData, 'health'>): DietPlan | null {
  const diet = d.health.diet;
  return diet.plans.find((p) => p.id === diet.activeId) ?? null;
}

const dow = (day: string) => new Date(`${day}T12:00:00`).getDay();

/** Variação do dia: a escolhida à mão, senão a do dia da semana, senão a primeira. */
export function variantFor(p: DietPlan, day: string, picked?: string): DietVariant {
  if (picked) {
    const v = p.variants.find((x) => x.id === picked);
    if (v) return v;
  }
  if (!p.split) return p.variants[0];
  return p.variants.find((v) => v.days.includes(dow(day))) ?? p.variants[0];
}

/** Refeições do dia no plano em uso, em ordem de horário (sem horário vai para o fim, na ordem do plano). */
export function mealsOf(d: Pick<AppData, 'health'>, day: string): { plan: DietPlan; variant: DietVariant; meals: DietMeal[] } | null {
  const p = activePlan(d);
  if (!p) return null;
  const variant = variantFor(p, day, d.health.diet.dayVariant[day]);
  const meals = variant.meals.map((m, i) => ({ m, i })).sort((a, b) => (a.m.time || '99') .localeCompare(b.m.time || '99') || a.i - b.i).map((x) => x.m);
  return { plan: p, variant, meals };
}

/** Marca (ou desmarca, tocando de novo na mesma) uma refeição no dia. */
export function markMeal(day: string, mealId: string, mark: DietMark, option = 0) {
  return (d: AppData): AppData => {
    const diet = d.health.diet;
    const dayLog = { ...(diet.log[day] ?? {}) };
    const cur = dayLog[mealId];
    if (cur && cur.mark === mark && cur.option === option) delete dayLog[mealId];
    else dayLog[mealId] = { mark, option };
    const log = { ...diet.log };
    if (Object.keys(dayLog).length) log[day] = dayLog;
    else delete log[day];
    return { ...d, health: { ...d.health, diet: { ...diet, log } } };
  };
}

/** Refeições do dia ainda sem resposta. */
export function pendingMeals(d: Pick<AppData, 'health'>, day: string): DietMeal[] {
  const log = d.health.diet.log[day] ?? {};
  return (mealsOf(d, day)?.meals ?? []).filter((m) => !log[m.id]);
}

/** 4B: a refeição da vez: a última com horário que já chegou, se ainda sem resposta (as anteriores não são cobradas). */
export function mealDue(d: Pick<AppData, 'health'>, day: string, now: string): DietMeal | null {
  const m = (mealsOf(d, day)?.meals ?? []).filter((x) => x.time && x.time <= now).pop();
  return m && !d.health.diet.log[day]?.[m.id] ? m : null;
}

/** 4B: horários das refeições do plano em uso (todas as variações), em ordem e sem repetir. */
export function mealTimes(d: Pick<AppData, 'health'>): string[] {
  return [...new Set((activePlan(d)?.variants ?? []).flatMap((v) => v.meals.map((m) => m.time)).filter(Boolean))].sort();
}

/** E79: "Segui tudo hoje": marca "segui" só nas refeições sem resposta; o que já foi marcado fica como está. */
export function followRest(day: string) {
  return (d: AppData): AppData => {
    const rest = pendingMeals(d, day);
    if (!rest.length) return d;
    const diet = d.health.diet;
    const dayLog = { ...(diet.log[day] ?? {}), ...Object.fromEntries(rest.map((m) => [m.id, { mark: 'segui', option: 0 } satisfies DietLog])) };
    return { ...d, health: { ...d.health, diet: { ...diet, log: { ...diet.log, [day]: dayLog } } } };
  };
}

/** Desfazer de "Segui tudo hoje": tira só as que o botão marcou (`ids`) e que ninguém mudou depois. */
export function unfollow(day: string, ids: string[]) {
  return (d: AppData): AppData => {
    const diet = d.health.diet;
    const kept = Object.entries(diet.log[day] ?? {}).filter(([id, v]) => !(ids.includes(id) && v.mark === 'segui' && v.option === 0));
    const log = { ...diet.log };
    if (kept.length) log[day] = Object.fromEntries(kept);
    else delete log[day];
    return { ...d, health: { ...d.health, diet: { ...diet, log } } };
  };
}

/** Escolhe a opção comida sem mudar a marcação (se ainda não marcou, conta como "segui"). */
export function pickOption(day: string, mealId: string, option: number) {
  return (d: AppData): AppData => {
    const cur = d.health.diet.log[day]?.[mealId];
    const diet = d.health.diet;
    const log = { ...diet.log, [day]: { ...(diet.log[day] ?? {}), [mealId]: { mark: cur?.mark ?? 'segui', option } } };
    return { ...d, health: { ...d.health, diet: { ...diet, log } } };
  };
}

export function setDayVariant(day: string, variantId: string) {
  return (d: AppData): AppData => ({ ...d, health: { ...d.health, diet: { ...d.health.diet, dayVariant: { ...d.health.diet.dayVariant, [day]: variantId } } } });
}

export function setExtra(day: string, text: string) {
  return (d: AppData): AppData => {
    const extras = { ...d.health.diet.extras };
    if (text.trim()) extras[day] = text;
    else delete extras[day];
    return { ...d, health: { ...d.health, diet: { ...d.health.diet, extras } } };
  };
}

// ---------- Resumos ----------

export interface DietCount {
  segui: number;
  parte: number;
  fugi: number;
  /** Refeições previstas no plano (nos dias com plano em uso). */
  planned: number;
}

/** Conta as marcações de um período (do dia `from` ao `to`, inclusive). */
export function dietCount(d: Pick<AppData, 'health'>, from: string, to: string): DietCount {
  const c: DietCount = { segui: 0, parte: 0, fugi: 0, planned: 0 };
  // Só conta refeições previstas a partir do dia em que o primeiro plano foi criado.
  const first = d.health.diet.plans.map((p) => p.createdAt.slice(0, 10)).filter(Boolean).sort()[0] ?? '';
  for (let day = from; day <= to; day = addDays(day, 1)) {
    const today = mealsOf(d, day);
    const marks = d.health.diet.log[day] ?? {};
    for (const v of Object.values(marks)) c[v.mark]++;
    if (today && day >= first) c.planned += Math.max(today.meals.length, Object.keys(marks).length);
    else c.planned += Object.keys(marks).length;
  }
  return c;
}

/** Texto curto do dia: "2 de 5 seguidas". */
export function dayLine(d: Pick<AppData, 'health'>, day: string): string | null {
  const t = mealsOf(d, day);
  if (!t || !t.meals.length) return null;
  const marks = d.health.diet.log[day] ?? {};
  const segui = t.meals.filter((m) => marks[m.id]?.mark === 'segui').length;
  return `${segui} de ${t.meals.length} seguidas`;
}

// ---------- Receitas (N1.2a) ----------
// A receita mora em Listas (lista do tipo "receita"); a refeição só guarda o id.

/** Todas as receitas de Listas, em ordem alfabética. */
export function allRecipes(d: Pick<AppData, 'lists' | 'listCategories'>): UserList[] {
  const cats = new Set(d.listCategories.filter((c) => c.kind === 'receita').map((c) => c.id));
  return d.lists.filter((l) => cats.has(l.categoryId)).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}

/** Receitas ligadas à refeição que ainda existem (apagada em Listas some sozinha). */
export function recipesOf(d: Pick<AppData, 'lists' | 'listCategories'>, m: Pick<DietMeal, 'recipes'>): UserList[] {
  const all = allRecipes(d);
  return m.recipes.map((id) => all.find((r) => r.id === id)).filter((r): r is UserList => !!r);
}

/** Liga ou desliga uma receita numa refeição (usado no editor, sobre o rascunho). */
export function toggleRecipe(m: DietMeal, recipeId: string): DietMeal {
  return { ...m, recipes: m.recipes.includes(recipeId) ? m.recipes.filter((r) => r !== recipeId) : [...m.recipes, recipeId] };
}

// ---------- Lista de compras da semana (N1.2b) ----------

/** Quantas vezes cada receita ligada aparece nas refeições dos próximos `days` dias (a partir de `from`). */
export function weekRecipes(d: Pick<AppData, 'health' | 'lists' | 'listCategories'>, from: string, days = 7): { recipe: UserList; times: number }[] {
  const count = new Map<string, number>();
  for (let i = 0; i < days; i++) {
    const t = mealsOf(d, addDays(from, i));
    if (!t) continue;
    for (const m of t.meals) for (const r of recipesOf(d, m)) count.set(r.id, (count.get(r.id) ?? 0) + 1);
  }
  return allRecipes(d).filter((r) => count.has(r.id)).map((recipe) => ({ recipe, times: count.get(recipe.id)! }));
}

export interface ShopLine {
  /** Chave para juntar iguais: nome sem acento + unidade. */
  key: string;
  text: string;
  qty: number | null;
  unit: string;
  /** De quais receitas veio. */
  from: string[];
}

const plainKey = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Junta os ingredientes: cada receita nas porções dela, vezes quantas vezes aparece; iguais somam. */
export function shoppingLines(picks: { recipe: UserList; times: number }[]): ShopLine[] {
  const out = new Map<string, ShopLine>();
  for (const { recipe, times } of picks) {
    if (times <= 0) continue;
    const f = (recipe.serves / (recipe.baseServes || 1)) * times;
    for (const it of recipe.items) {
      if (!it.text.trim()) continue;
      const key = `${plainKey(it.text)}|${it.unit}`;
      const qty = it.qty ? scaledQty(it.qty, it.unit, f) : null;
      const cur = out.get(key);
      if (cur) {
        cur.qty = cur.qty === null && qty === null ? null : (cur.qty ?? 0) + (qty ?? 0);
        if (!cur.from.includes(recipe.name)) cur.from.push(recipe.name);
      } else out.set(key, { key, text: it.text.trim(), qty, unit: it.unit, from: [recipe.name] });
    }
  }
  return [...out.values()].sort((a, b) => a.text.localeCompare(b.text, 'pt-BR'));
}

/**
 * Manda as linhas para uma lista de mercado (`listId`) ou cria uma nova (`listId` = null, com `newName`).
 * Item igual que já está na lista e ainda não foi comprado soma a quantidade, sem repetir.
 */
export function sendShopping(lines: ShopLine[], listId: string | null, newName = 'Mercado da semana') {
  return (d: AppData): AppData => {
    let next = d;
    let target = listId ? next.lists.find((l) => l.id === listId) : undefined;
    if (!target) {
      const cat = next.listCategories.find((c) => c.kind === 'mercado')?.id;
      if (!cat) return d;
      target = newList(newName, cat);
      next = { ...next, lists: [...next.lists, target] };
    }
    const id = target.id;
    for (const ln of lines) {
      const l = next.lists.find((x) => x.id === id)!;
      const same = l.items.find((i) => !i.done && plainKey(i.text) === plainKey(ln.text) && i.unit === ln.unit);
      if (same) {
        const qty = same.qty === null && ln.qty === null ? null : (same.qty ?? 0) + (ln.qty ?? 0);
        next = { ...next, lists: next.lists.map((x) => (x.id === id ? { ...x, items: x.items.map((i) => (i.id === same.id ? { ...i, qty } : i)) } : x)) };
      } else {
        next = addItemFromText(id, ln.text, { qty: ln.qty, unit: ln.unit })(next);
      }
    }
    return next;
  };
}

/** Listas de mercado com itens a comprar ou vazias (destinos possíveis). */
export function marketLists(d: Pick<AppData, 'lists' | 'listCategories'>): UserList[] {
  const cats = new Set(d.listCategories.filter((c) => c.kind === 'mercado').map((c) => c.id));
  return d.lists.filter((l) => cats.has(l.categoryId));
}
