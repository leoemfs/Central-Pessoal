/**
 * N19 Desafios de Economia: uma grade de quadradinhos com valores variados que somam a meta,
 * em cima de uma caixinha. O dinheiro mora só nos movimentos da caixinha (`SavingsBox.moves`);
 * o desafio guarda a grade e quais quadradinhos cada depósito marcou.
 * Detalhe em docs/futuro/desafios-economia.md.
 */
import type { AppData, Desafio, DesafioQuadrado, SavingsBox } from './types.ts';
import { addAdjust, balance, deposit, isSaving, removeMove, signedMove, withdraw } from './boxes.ts';
import { diffDays } from './habits.ts';
import { addDays, sum, todayISO, uid } from './utils.ts';

type Rec = Record<string, unknown>;
const isRec = (x: unknown): x is Rec => typeof x === 'object' && x !== null && !Array.isArray(x);
const num = (x: unknown, d: number) => (typeof x === 'number' && Number.isFinite(x) ? x : d);
const cents = (v: number) => Math.round(v * 100);
const reais = (c: number) => c / 100;

/** Mais quadradinhos que isso deixa a grade ilegível (e a conta pesada). */
export const MAX_QUADRADOS = 400;

// ---------- Geração da grade ----------

const redondo = (v: number) => v <= 50 || (v <= 200 && v % 10 === 0) || (v <= 500 && v % 50 === 0) || v % 100 === 0;

/** Escada de valores "redondos" entre o mínimo e o máximo, nos múltiplos do passo. */
export function escada(min: number, max: number, passo: number): number[] {
  const lo = Math.ceil(min / passo) * passo;
  const hi = Math.floor(max / passo) * passo;
  const out: number[] = [];
  for (let v = lo; v <= hi; v += passo) if (v === lo || v === hi || redondo(v)) out.push(v);
  return out.length ? out : [max];
}

/** Quantos períodos (dias, semanas ou meses) cabem do início ao prazo, contando os dois. */
export function periodos(inicio: string, prazo: string, freq: Desafio['frequencia']): number {
  if (prazo < inicio) return 0;
  const dias = diffDays(inicio, prazo);
  if (freq === 'dia') return dias + 1;
  if (freq === 'semana') return Math.floor(dias / 7) + 1;
  const [y1, m1, d1] = inicio.split('-').map(Number);
  const [y2, m2, d2] = prazo.split('-').map(Number);
  return (y2 - y1) * 12 + (m2 - m1) + (d2 >= d1 ? 1 : 0);
}

/** Com prazo, dá para fechar a meta sem passar do máximo por período? */
export const viavel = (meta: number, max: number, n: number | null) => !n || n * max >= meta;

/**
 * Sorteia os valores da grade. A soma é sempre exatamente a meta.
 * Com `n` (períodos até o prazo), mira em uns `n` quadradinhos de média meta/n.
 */
export function gerarValores(o: { meta: number; min: number; max: number; passo: number; n?: number | null }, rnd: () => number = Math.random): number[] {
  const meta = cents(o.meta);
  const max = cents(Math.max(o.min, o.max));
  const min = cents(Math.min(o.min, o.max));
  const passo = cents(o.passo);
  if (meta <= 0 || max <= 0) return [];
  let lad = escada(o.min, Math.max(o.min, o.max), o.passo).map(cents);
  if (o.n && o.n > 0) {
    const media = meta / o.n;
    const perto = lad.filter((v) => v >= media * 0.5 && v <= media * 1.6);
    if (perto.length) lad = perto;
  }
  const out: number[] = [];
  let resto = meta;
  while (resto > max && out.length < MAX_QUADRADOS) {
    const ok = lad.filter((v) => v <= resto && (resto - v === 0 || resto - v >= min));
    const v = ok.length ? ok[Math.floor(rnd() * ok.length)] : Math.min(max, resto - min);
    out.push(v);
    resto -= v;
  }
  if (resto > 0) {
    if (resto >= min || out.length === 0) out.push(resto);
    else {
      // Sobra menor que o mínimo: soma num anterior que caiba no máximo; senão, divide o último em dois.
      const i = out.findIndex((v) => v + resto <= max);
      if (i >= 0) out[i] += resto;
      else {
        const tot = out.pop()! + resto;
        let a = Math.round(tot / 2 / passo) * passo;
        if (a <= 0 || a >= tot) a = Math.floor(tot / 2);
        out.push(a, tot - a);
      }
    }
  }
  return out.map(reais);
}

const quadrado = (valor: number): DesafioQuadrado => ({ id: uid(), valor, moveId: null, por: null });

// ---------- Contas do desafio ----------

export const movimentos = (d: Desafio, b: SavingsBox) => b.moves.filter((m) => m.desafioId === d.id);

/** Depositado no desafio: depósitos − retiradas feitos nele (+ o saldo inicial, se escolhido). É o que marca quadradinhos. */
export function depositado(d: Desafio, b: SavingsBox | undefined): number {
  const mov = b ? movimentos(d, b).filter(isSaving).map(signedMove) : [];
  return sum([d.contarSaldoInicial ? d.saldoInicial : 0, ...mov]);
}

/** N19C: rendimento identificado no desafio (pelo "Atualizar saldo"). */
export const rendido = (d: Desafio, b: SavingsBox | undefined) => (b ? sum(movimentos(d, b).filter((m) => m.kind === 'rendimento').map((m) => m.amount)) : 0);

/** Guardado no desafio: depositado + rendimento (o rendimento conta para a meta; ajuste não). */
export const guardado = (d: Desafio, b: SavingsBox | undefined) => sum([depositado(d, b), rendido(d, b)]);

/** Soma dos quadradinhos marcados por depósito. */
export const marcado = (d: Desafio) => sum(d.quadrados.filter((q) => q.por === 'deposito').map((q) => q.valor));
export const abertos = (d: Desafio) => d.quadrados.filter((q) => !q.por);

/** Crédito: guardado que ainda não fecha um quadradinho inteiro (quadradinho "meio cheio"). */
export const credito = (d: Desafio, b: SavingsBox | undefined) => Math.max(0, sum([depositado(d, b), -marcado(d)]));

export const progresso = (d: Desafio, b: SavingsBox | undefined) => (d.meta > 0 ? Math.max(0, Math.min(1, guardado(d, b) / d.meta)) : 0);

/**
 * Escolhe quadradinhos pela soma, com o menor número de quadradinhos possível:
 * `ate`: a maior soma que não passa do alvo (exata quando existe);
 * `pelomenos`: a menor soma que chega ao alvo.
 */
export function escolher(itens: { id: string; valor: number }[], alvo: number, modo: 'ate' | 'pelomenos'): string[] {
  const xs = itens.map((i) => ({ id: i.id, w: cents(i.valor) })).filter((i) => i.w > 0);
  const a = cents(alvo);
  if (!xs.length || a <= 0) return [];
  const total = xs.reduce((s, i) => s + i.w, 0);
  if (modo === 'pelomenos' && a >= total) return xs.map((i) => i.id);
  const mdc = (x: number, y: number): number => (y ? mdc(y, x % y) : x);
  const g = xs.reduce((s, i) => mdc(s, i.w), 0);
  const cap = Math.floor((modo === 'ate' ? Math.min(a, total) : total) / g);
  if (xs.length * (cap + 1) > 3_000_000) {
    // Grade grande demais para a conta exata: vai pelo jeito simples.
    const ord = [...xs].sort((p, q) => (modo === 'ate' ? q.w - p.w : p.w - q.w));
    const ids: string[] = [];
    let s = 0;
    for (const i of ord) {
      if (modo === 'ate' ? s + i.w <= a : s < a) {
        ids.push(i.id);
        s += i.w;
      }
    }
    return ids;
  }
  const best = new Array<number>(cap + 1).fill(Infinity);
  best[0] = 0;
  const keep = xs.map(() => new Uint8Array(cap + 1));
  xs.forEach((it, k) => {
    const w = it.w / g;
    for (let s = cap; s >= w; s--) {
      if (best[s - w] + 1 < best[s]) {
        best[s] = best[s - w] + 1;
        keep[k][s] = 1;
      }
    }
  });
  const unit = a / g;
  let s = -1;
  if (modo === 'ate') {
    for (let t = Math.min(cap, Math.floor(unit)); t >= 0; t--) if (best[t] < Infinity) { s = t; break; }
  } else {
    for (let t = Math.ceil(unit); t <= cap; t++) if (best[t] < Infinity) { s = t; break; }
  }
  if (s <= 0) return [];
  const ids: string[] = [];
  for (let k = xs.length - 1; k >= 0 && s > 0; k--) {
    if (keep[k][s]) {
      ids.push(xs[k].id);
      s -= xs[k].w / g;
    }
  }
  return ids;
}

/** Quadradinhos abertos propostos para marcar com o que está disponível (crédito + depósito). */
export const proporMarcacao = (d: Desafio, disponivel: number) => escolher(abertos(d), disponivel, 'ate');

/** Marca os quadradinhos com o depósito (só os abertos). */
export function marcar(d: Desafio, ids: string[], moveId: string): Desafio {
  const set = new Set(ids);
  return { ...d, quadrados: d.quadrados.map((q) => (set.has(q.id) && !q.por ? { ...q, moveId, por: 'deposito' as const } : q)) };
}

const desmarcar = (q: DesafioQuadrado): DesafioQuadrado => ({ ...q, moveId: null, por: null });

/** Depois de uma retirada: se o crédito não bastou, desmarca o mínimo de quadradinhos (a sobra vira crédito). */
export function ajustar(d: Desafio, guardadoAgora: number): Desafio {
  const falta = sum([marcado(d), -guardadoAgora]);
  if (falta <= 0) return d;
  const ids = new Set(escolher(d.quadrados.filter((q) => q.por === 'deposito'), falta, 'pelomenos'));
  return { ...d, quadrados: d.quadrados.map((q) => (ids.has(q.id) ? desmarcar(q) : q)) };
}

/**
 * N19C: com o rendimento, o guardado chegou à meta? Os quadradinhos abertos ficam "cobertos pelo rendimento".
 * Se o guardado voltar a ficar abaixo da meta, eles se abrem de novo.
 */
export function cobrir(d: Desafio, b: SavingsBox | undefined): Desafio {
  const chegou = d.meta > 0 && guardado(d, b) >= d.meta - 0.001;
  const temRend = d.quadrados.some((q) => q.por === 'rendimento');
  if (chegou) return abertos(d).length ? { ...d, quadrados: d.quadrados.map((q) => (q.por ? q : { ...q, moveId: null, por: 'rendimento' as const })) } : d;
  return temRend ? { ...d, quadrados: d.quadrados.map((q) => (q.por === 'rendimento' ? desmarcar(q) : q)) } : d;
}

/** "Sortear de novo": só os quadradinhos abertos mudam; os marcados ficam. */
export function sortearDeNovo(d: Desafio, rnd: () => number = Math.random): Desafio {
  const fechados = d.quadrados.filter((q) => q.por);
  const falta = sum([d.meta, -sum(fechados.map((q) => q.valor))]);
  return { ...d, quadrados: [...fechados, ...gerarValores({ meta: falta, min: d.min, max: d.max, passo: d.passo }, rnd).map(quadrado)] };
}

// ---------- Criar e normalizar ----------

export interface NovoDesafio {
  boxId: string;
  nome: string;
  meta: number;
  prazo: string | null;
  frequencia: Desafio['frequencia'];
  min: number;
  max: number;
  passo: 5 | 10;
  contarSaldoInicial: boolean;
  saldoInicial: number;
  inicio?: string;
}

export function novoDesafio(p: NovoDesafio, rnd: () => number = Math.random): Desafio {
  const inicio = p.inicio ?? todayISO();
  const n = p.prazo ? periodos(inicio, p.prazo, p.frequencia) : null;
  const base: Desafio = {
    id: uid(), boxId: p.boxId, nome: p.nome.trim() || 'Desafio', meta: p.meta, prazo: p.prazo, frequencia: p.frequencia,
    min: Math.min(p.min, p.max), max: Math.max(p.min, p.max), passo: p.passo, quadrados: [],
    contarSaldoInicial: p.contarSaldoInicial, saldoInicial: p.contarSaldoInicial ? p.saldoInicial : 0,
    pulados: [], adiadoAte: null, valorSugerido: null, rendimento: { tipo: 'nenhum', isentoIR: false }, saldosInformados: [],
    situacao: 'ativo', criadoEm: new Date().toISOString(), inicio,
  };
  const d = { ...base, quadrados: gerarValores({ meta: p.meta, min: base.min, max: base.max, passo: p.passo, n }, rnd).map(quadrado) };
  // O saldo inicial que conta já marca os quadradinhos que ele cobre.
  return d.saldoInicial > 0 ? marcar(d, proporMarcacao(d, d.saldoInicial), 'inicial') : d;
}

export function normalizeDesafio(r: Rec): Desafio {
  const meta = Math.max(0, num(r.meta, 0));
  const min = Math.max(0.01, num(r.min, 10));
  const max = Math.max(min, num(r.max, 100));
  const rend = isRec(r.rendimento) ? r.rendimento : {};
  const tipos = ['nenhum', 'cdi', 'poupanca', 'fixa', 'outro'] as const;
  const situacoes = ['ativo', 'pausado', 'concluido', 'cancelado', 'arquivado'] as const;
  return {
    id: r.id as string,
    boxId: r.boxId as string,
    nome: typeof r.nome === 'string' && r.nome.trim() ? r.nome : 'Desafio',
    meta,
    prazo: typeof r.prazo === 'string' ? r.prazo : null,
    frequencia: r.frequencia === 'dia' || r.frequencia === 'mes' ? r.frequencia : 'semana',
    min,
    max,
    passo: r.passo === 5 ? 5 : 10,
    quadrados: Array.isArray(r.quadrados)
      ? r.quadrados.filter((q): q is Rec => isRec(q) && num(q.valor, 0) > 0).map((q) => {
          const por = q.por === 'deposito' || q.por === 'rendimento' ? q.por : null;
          return { id: typeof q.id === 'string' ? q.id : uid(), valor: q.valor as number, moveId: por && typeof q.moveId === 'string' ? q.moveId : null, por };
        })
      : [],
    contarSaldoInicial: r.contarSaldoInicial === true,
    saldoInicial: r.contarSaldoInicial === true ? Math.max(0, num(r.saldoInicial, 0)) : 0,
    pulados: Array.isArray(r.pulados) ? r.pulados.filter((x): x is string => typeof x === 'string') : [],
    adiadoAte: typeof r.adiadoAte === 'string' ? r.adiadoAte : null,
    valorSugerido: typeof r.valorSugerido === 'number' ? r.valorSugerido : null,
    rendimento: {
      tipo: tipos.includes(rend.tipo as never) ? (rend.tipo as Desafio['rendimento']['tipo']) : 'nenhum',
      ...(typeof rend.pct === 'number' ? { pct: rend.pct } : {}),
      ...(typeof rend.taxaAno === 'number' ? { taxaAno: rend.taxaAno } : {}),
      ...(typeof rend.taxaMes === 'number' ? { taxaMes: rend.taxaMes } : {}),
      ...(typeof rend.taxaInformadaEm === 'string' ? { taxaInformadaEm: rend.taxaInformadaEm } : {}),
      isentoIR: rend.isentoIR === true,
    },
    saldosInformados: Array.isArray(r.saldosInformados)
      ? r.saldosInformados.filter((s): s is { data: string; valor: number } => isRec(s) && typeof s.data === 'string' && typeof s.valor === 'number')
      : [],
    situacao: situacoes.includes(r.situacao as never) ? (r.situacao as Desafio['situacao']) : 'ativo',
    criadoEm: typeof r.criadoEm === 'string' ? r.criadoEm : new Date().toISOString(),
    inicio: typeof r.inicio === 'string' ? r.inicio : todayISO(),
  };
}

// ---------- Ações nos dados ----------

/** O desafio em andamento de uma caixinha (arquivado ou cancelado não conta). */
export const desafioDaCaixinha = (data: Pick<AppData, 'desafios'>, boxId: string) =>
  data.desafios.find((d) => d.boxId === boxId && d.situacao !== 'arquivado' && d.situacao !== 'cancelado');

function patchDesafio(id: string, fn: (d: Desafio, data: AppData) => Desafio) {
  return (data: AppData): AppData => ({ ...data, desafios: data.desafios.map((d) => (d.id === id ? fn(d, data) : d)) });
}

/**
 * Guardar no desafio: um depósito na caixinha (marcado com o desafio) e os quadradinhos que ele fecha.
 * `ids` = escolha da pessoa; se passar do disponível (crédito + valor), volta para a proposta do app.
 */
export function guardarNoDesafio(id: string, valor: number, date: string, ids?: string[], fora = false) {
  return (data: AppData): AppData => {
    const d = data.desafios.find((x) => x.id === id);
    if (!d) return data;
    const moveId = uid();
    const next = deposit(d.boxId, valor, date, false, { moveId, desafioId: d.id, fora })(data);
    return patchDesafio(id, (dd, all) => {
      const box = all.boxes.find((b) => b.id === dd.boxId);
      const disponivel = sum([credito(dd, box), 0]);
      const abertosIds = new Set(abertos(dd).map((q) => q.id));
      const escolha = ids?.filter((x) => abertosIds.has(x));
      const soma = sum(dd.quadrados.filter((q) => escolha?.includes(q.id)).map((q) => q.valor));
      return cobrir(marcar(dd, escolha && soma <= disponivel + 0.001 ? escolha : proporMarcacao(dd, disponivel), moveId), box);
    })(next);
  };
}

/** Retirar: consome o crédito; se não bastar, desmarca quadradinhos. O histórico da caixinha fica. */
export function retirarDoDesafio(id: string, valor: number, date: string, reason: 'realizei' | 'emergencia' | 'outro' | null, fora = false) {
  return (data: AppData): AppData => {
    const d = data.desafios.find((x) => x.id === id);
    if (!d) return data;
    const next = withdraw(d.boxId, valor, date, reason, d.id, fora)(data);
    return patchDesafio(id, (dd, all) => {
      const box = all.boxes.find((b) => b.id === dd.boxId);
      return cobrir(ajustar(dd, depositado(dd, box)), box);
    })(next);
  };
}

/** Apagar um registro da caixinha: os quadradinhos que ele marcou voltam a ficar abertos. */
export function apagarMovimento(boxId: string, moveId: string) {
  return (data: AppData): AppData => {
    const next = removeMove(boxId, moveId)(data);
    return {
      ...next,
      desafios: next.desafios.map((d) => {
        if (d.boxId !== boxId) return d;
        const solto = { ...d, quadrados: d.quadrados.map((q) => (q.moveId === moveId ? desmarcar(q) : q)) };
        const box = next.boxes.find((b) => b.id === boxId);
        return cobrir(ajustar(solto, depositado(solto, box)), box);
      }),
    };
  };
}

// ---------- Saldo informado (Parte C) ----------
// A pessoa digita o saldo do banco; o app mostra a diferença e pergunta o que é. Nunca classifica sozinho.

export type TipoDiferenca = 'rendimento' | 'fora' | 'ajuste';

/** Diferença entre o saldo do banco e o da caixinha (positivo = o banco tem mais). */
export const diferencaSaldo = (b: SavingsBox, saldoBanco: number) => Math.round((saldoBanco - balance(b)) * 100) / 100;

/** Que tipos fazem sentido para a diferença: rendimento só quando o banco tem mais. */
export const tiposDiferenca = (dif: number): TipoDiferenca[] => (dif > 0 ? ['rendimento', 'fora', 'ajuste'] : dif < 0 ? ['fora', 'ajuste'] : []);

/**
 * Atualizar saldo: anota o saldo informado e lança a diferença do jeito que a pessoa escolheu.
 * rendimento → conta para a meta (pode cobrir quadradinhos) · fora → depósito ou retirada que não passou pela conta
 * (marca ou desmarca quadradinhos) · ajuste → só acerta o saldo da caixinha.
 */
export function atualizarSaldo(id: string, saldoBanco: number, tipo: TipoDiferenca | null, date: string) {
  return (data: AppData): AppData => {
    const d = data.desafios.find((x) => x.id === id);
    const box = d && data.boxes.find((b) => b.id === d.boxId);
    if (!d || !box) return data;
    const dif = diferencaSaldo(box, saldoBanco);
    let next = patchDesafio(id, (dd) => ({ ...dd, saldosInformados: [...dd.saldosInformados, { data: date, valor: saldoBanco }].slice(-60) }))(data);
    if (!dif || !tipo || !tiposDiferenca(dif).includes(tipo)) return next;
    if (tipo === 'fora') return dif > 0 ? guardarNoDesafio(id, dif, date, undefined, true)(next) : retirarDoDesafio(id, -dif, date, null, true)(next);
    next = addAdjust(box.id, tipo, dif, date, d.id)(next);
    return patchDesafio(id, (dd, all) => cobrir(dd, all.boxes.find((b) => b.id === dd.boxId)))(next);
  };
}

export const mudarSituacao = (id: string, situacao: Desafio['situacao']) => patchDesafio(id, (d) => ({ ...d, situacao }));
export const sortear = (id: string, rnd: () => number = Math.random) => patchDesafio(id, (d) => sortearDeNovo(d, rnd));
export const renomear = (id: string, p: { nome: string; prazo: string | null }) => patchDesafio(id, (d) => ({ ...d, nome: p.nome.trim() || d.nome, prazo: p.prazo }));

// ---------- Lembretes (Parte B) ----------
// Sem dívida: período sem depósito não acumula. O lembrete aparece ao abrir o app (sino, Guardar hoje, Jornada).

/** O período (dia, semana contada do início, ou mês do calendário) que contém `day`; antes do início, nenhum. */
export function periodoDe(d: Pick<Desafio, 'inicio' | 'frequencia'>, day: string): { key: string; start: string; end: string } | null {
  if (day < d.inicio) return null;
  if (d.frequencia === 'dia') return { key: day, start: day, end: day };
  if (d.frequencia === 'semana') {
    const start = addDays(d.inicio, Math.floor(diffDays(d.inicio, day) / 7) * 7);
    return { key: start, start, end: addDays(start, 6) };
  }
  const [y, m] = day.split('-').map(Number);
  const fim = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const ym = day.slice(0, 7);
  return { key: ym, start: `${ym}-01`, end: `${ym}-${String(fim).padStart(2, '0')}` };
}

/** Já guardou no período? (Qualquer depósito no desafio dentro dele.) */
export const guardouNoPeriodo = (d: Desafio, b: SavingsBox | undefined, per: { start: string; end: string }) =>
  !!b && movimentos(d, b).some((m) => isSaving(m) && m.kind !== 'retirada' && m.date >= per.start && m.date <= per.end);

/** Quantas vezes ainda cabem até o prazo, contando a de agora (null = sem prazo). */
export function periodosRestantes(d: Desafio, day: string): number | null {
  if (!d.prazo) return null;
  const per = periodoDe(d, day);
  return Math.max(1, periodos(per?.start ?? d.inicio, d.prazo, d.frequencia));
}

/**
 * Valor sugerido para guardar agora: o que a pessoa escolheu (`valorSugerido`) ou
 * com prazo: o que falta ÷ vezes restantes, no quadradinho aberto mais perto;
 * sem prazo: um quadradinho aberto médio. Sem quadradinho aberto ou com a meta batida: null.
 */
export function valorSugerido(d: Desafio, b: SavingsBox | undefined, day: string): number | null {
  const falta = sum([d.meta, -guardado(d, b)]);
  const vals = abertos(d).map((q) => q.valor).sort((x, y) => x - y);
  if (falta <= 0 || !vals.length) return null;
  if (d.valorSugerido && d.valorSugerido > 0) return d.valorSugerido;
  const n = periodosRestantes(d, day);
  if (n === null) return vals[Math.floor((vals.length - 1) / 2)];
  const alvo = falta / n;
  return vals.reduce((best, v) => (Math.abs(v - alvo) < Math.abs(best - alvo) || (Math.abs(v - alvo) === Math.abs(best - alvo) && v > best) ? v : best), vals[0]);
}

export interface Lembrete {
  desafioId: string;
  nome: string;
  valor: number;
  /** Chave do período (para o sino e o Pular). */
  periodo: string;
  ate: string;
}

/** "Dia de guardar": só desafio em andamento (não pausado), com o período sem depósito, sem pular e sem adiar. */
export function lembrete(d: Desafio, b: SavingsBox | undefined, day: string): Lembrete | null {
  if (d.situacao !== 'ativo' || !b || b.realizedAt) return null;
  const per = periodoDe(d, day);
  if (!per || d.pulados.includes(per.key) || (d.adiadoAte && d.adiadoAte > day)) return null;
  if (guardouNoPeriodo(d, b, per)) return null;
  const valor = valorSugerido(d, b, day);
  return valor === null ? null : { desafioId: d.id, nome: d.nome, valor, periodo: per.key, ate: per.end };
}

/** Todos os lembretes de hoje. */
export const lembretes = (data: Pick<AppData, 'desafios' | 'boxes'>, day: string): Lembrete[] =>
  (data.desafios ?? []).flatMap((d) => {
    const l = lembrete(d, data.boxes.find((b) => b.id === d.boxId), day);
    return l ? [l] : [];
  });

/** Adiar: o lembrete volta no dia `ate` (padrão: amanhã). */
export const adiar = (id: string, ate: string) => patchDesafio(id, (d) => ({ ...d, adiadoAte: ate }));

/** Pular este período (sem dívida: nada se acumula). Guarda só os 60 últimos. */
export const pular = (id: string, periodo: string) =>
  patchDesafio(id, (d) => ({ ...d, pulados: d.pulados.includes(periodo) ? d.pulados : [...d.pulados, periodo].slice(-60) }));

/** Trocar o valor sugerido (null = volta para o automático). */
export const trocarValor = (id: string, valor: number | null) => patchDesafio(id, (d) => ({ ...d, valorSugerido: valor && valor > 0 ? valor : null }));

/** Jornada: vezes (períodos) em que guardou em cada desafio, até hoje. Dá a mesma recompensa do plano da caixinha. */
export function vezesGuardadas(data: Pick<AppData, 'desafios' | 'boxes'>, today: string): number {
  return sum((data.desafios ?? []).map((d) => {
    const b = data.boxes.find((x) => x.id === d.boxId);
    if (!b) return 0;
    const keys = new Set(movimentos(d, b).filter((m) => isSaving(m) && m.kind !== 'retirada' && m.date <= today).map((m) => periodoDe(d, m.date)?.key).filter(Boolean));
    return keys.size;
  }));
}

// ---------- Simulação e previsão (Parte D) ----------
// Estimativa, não garantida: usa a taxa que a pessoa informou. Fica separada do rendimento real (Atualizar saldo).

/** IR regressivo pelo tempo de cada depósito: 22,5% até 180 dias, 20% até 360, 17,5% até 720, 15% depois. */
export const aliquotaIR = (dias: number) => (dias <= 180 ? 0.225 : dias <= 360 ? 0.2 : dias <= 720 ? 0.175 : 0.15);

/** O desafio tem taxa informada que permite simular? */
export function temTaxa(d: Pick<Desafio, 'rendimento'>): boolean {
  const r = d.rendimento;
  if (r.tipo === 'nenhum') return false;
  if (r.tipo === 'poupanca') return (r.taxaMes ?? 0) > 0;
  if (r.tipo === 'cdi') return (r.taxaAno ?? 0) > 0 && (r.pct ?? 100) > 0;
  return (r.taxaAno ?? 0) > 0;
}

/** Quanto R$ 1 vira depois de `dias`, juros compostos: (1 + taxa × %CDI)^(dias/365); poupança: (1 + taxa ao mês)^(meses). */
export function fator(d: Pick<Desafio, 'rendimento'>, dias: number): number {
  if (!temTaxa(d) || dias <= 0) return 1;
  const r = d.rendimento;
  if (r.tipo === 'poupanca') return Math.pow(1 + (r.taxaMes ?? 0) / 100, (dias * 12) / 365);
  const ano = r.tipo === 'cdi' ? ((r.taxaAno ?? 0) / 100) * ((r.pct ?? 100) / 100) : (r.taxaAno ?? 0) / 100;
  return Math.pow(1 + ano, dias / 365);
}

/** Paga IR? Poupança e "isento" não. */
export const pagaIR = (d: Pick<Desafio, 'rendimento'>) => d.rendimento.tipo !== 'poupanca' && !d.rendimento.isentoIR;

export interface Lote { data: string; valor: number }

/** Os depósitos que estão rendendo: cada um desde a própria data; a retirada sai dos mais antigos primeiro. */
export function lotes(d: Desafio, b: SavingsBox | undefined): Lote[] {
  const out: Lote[] = d.contarSaldoInicial && d.saldoInicial > 0 ? [{ data: d.inicio, valor: d.saldoInicial }] : [];
  const movs = b ? movimentos(d, b).filter(isSaving).sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0)) : [];
  for (const m of movs) {
    if (m.kind !== 'retirada') {
      out.push({ data: m.date, valor: m.amount });
      continue;
    }
    let falta = m.amount;
    while (falta > 0.001 && out.length) {
      const tira = Math.min(falta, out[0].valor);
      out[0] = { ...out[0], valor: Math.round((out[0].valor - tira) * 100) / 100 };
      falta = Math.round((falta - tira) * 100) / 100;
      if (out[0].valor <= 0.001) out.shift();
    }
  }
  return out;
}

/** Rendimento estimado dos lotes até `ate`: bruto e líquido (IR por depósito, pelo tempo de cada um). */
export function estimar(d: Desafio, ls: Lote[], ate: string): { bruto: number; liquido: number } {
  let bruto = 0;
  let liquido = 0;
  for (const l of ls) {
    const dias = Math.max(0, diffDays(l.data, ate));
    const r = l.valor * (fator(d, dias) - 1);
    bruto += r;
    liquido += pagaIR(d) ? r * (1 - aliquotaIR(dias)) : r;
  }
  return { bruto: Math.round(bruto * 100) / 100, liquido: Math.round(liquido * 100) / 100 };
}

/** Início do período seguinte ao que contém `day`. */
function proximoPeriodo(d: Desafio, day: string): string {
  const per = periodoDe(d, day);
  return per ? addDays(per.end, 1) : d.inicio;
}

/**
 * Quanto a pessoa guarda por vez, para a previsão: com 2 ou mais períodos de história, a média real
 * (depositado ÷ períodos desde o início); antes disso, o valor sugerido.
 */
export function ritmo(d: Desafio, b: SavingsBox | undefined, day: string): { valor: number; real: boolean } | null {
  const n = day >= d.inicio ? periodos(d.inicio, day, d.frequencia) : 0;
  const dep = depositado(d, b) - (d.contarSaldoInicial ? d.saldoInicial : 0);
  if (n >= 2 && dep > 0) return { valor: Math.round((dep / n) * 100) / 100, real: true };
  const s = valorSugerido(d, b, day);
  return s ? { valor: s, real: false } : null;
}

export interface Previsao {
  /** Quando chega à meta (null: não chega em 50 anos nesse ritmo). */
  data: string | null;
  ritmo: { valor: number; real: boolean } | null;
  /** Rendimento estimado de todos os depósitos (os de agora e os previstos) na data da meta, ou no prazo. */
  naMeta: { bruto: number; liquido: number } | null;
  /** Rendimento estimado só do que já está guardado, até hoje. */
  ateHoje: { bruto: number; liquido: number } | null;
}

/**
 * Previsão de conclusão: a partir do guardado de hoje (com o rendimento real), um depósito do ritmo
 * a cada período (o de agora, se ainda não guardou nem pulou), com a taxa informada rendendo sobre tudo.
 */
export function previsao(d: Desafio, b: SavingsBox | undefined, day: string): Previsao {
  const taxa = temTaxa(d);
  const ls = lotes(d, b);
  const ateHoje = taxa ? estimar(d, ls, day) : null;
  const rit = ritmo(d, b, day);
  const hoje = guardado(d, b);
  if (hoje >= d.meta) return { data: day, ritmo: rit, naMeta: ateHoje, ateHoje };
  const per = periodoDe(d, day);
  const jaFez = per && (guardouNoPeriodo(d, b, per) || d.pulados.includes(per.key));
  let quando = day < d.inicio ? d.inicio : jaFez ? proximoPeriodo(d, day) : day;
  const futuros: Lote[] = [];
  const limite = addDays(day, 365 * 50);
  const valorEm = (t: string) => hoje * fator(d, diffDays(day, t)) + futuros.reduce((a, l) => a + l.valor * fator(d, diffDays(l.data, t)), 0);
  let data: string | null = null;
  if (rit && rit.valor > 0) {
    for (let i = 0; i < 20000 && quando <= limite; i++) {
      futuros.push({ data: quando, valor: rit.valor });
      if (valorEm(quando) >= d.meta - 0.005) {
        data = quando;
        break;
      }
      quando = proximoPeriodo(d, quando);
    }
  } else if (taxa && hoje > 0) {
    const f = d.meta / hoje;
    const um = fator(d, 365);
    const dias = Math.ceil((Math.log(f) / Math.log(um)) * 365);
    if (dias <= 365 * 50) data = addDays(day, dias);
  }
  const fim = data ?? d.prazo;
  const naMeta = taxa && fim ? estimar(d, [...ls, ...futuros.filter((l) => l.data <= fim)], fim) : null;
  return { data, ritmo: rit, naMeta, ateHoje };
}

/** Pôr a taxa: anota a data em que foi informada (as taxas mudam; o app não busca na internet). */
export const definirRendimento = (id: string, r: Desafio['rendimento'], day: string) =>
  patchDesafio(id, (d) => {
    const mudou = r.tipo !== d.rendimento.tipo || r.taxaAno !== d.rendimento.taxaAno || r.taxaMes !== d.rendimento.taxaMes || r.pct !== d.rendimento.pct;
    const taxaInformadaEm = r.tipo === 'nenhum' ? undefined : mudou ? day : d.rendimento.taxaInformadaEm ?? day;
    return { ...d, rendimento: { ...r, ...(taxaInformadaEm ? { taxaInformadaEm } : {}) } };
  });

// ---------- N19E: ligações (Jornada, Revisão semanal) ----------

/** Marcos do desafio na Jornada: 25, 50, 75 e 100% da meta. */
export const MARCOS = [0.25, 0.5, 0.75, 1];

/**
 * Quantos marcos o desafio já alcançou até `today`, pelo guardado (depósitos + rendimento) dia a dia.
 * Marco alcançado não se perde se a pessoa retirar depois.
 */
export function marcosAlcancados(d: Desafio, b: SavingsBox | undefined, today: string): number {
  if (d.meta <= 0) return 0;
  const porDia = new Map<string, number>();
  if (d.contarSaldoInicial && d.saldoInicial) porDia.set(d.inicio, d.saldoInicial);
  for (const m of b ? movimentos(d, b) : []) {
    if (m.date > today) continue;
    const v = isSaving(m) ? signedMove(m) : m.kind === 'rendimento' ? m.amount : 0;
    if (v) porDia.set(m.date, sum([porDia.get(m.date) ?? 0, v]));
  }
  let total = 0;
  let melhor = 0;
  for (const dia of [...porDia.keys()].sort()) {
    total = sum([total, porDia.get(dia)!]);
    melhor = Math.max(melhor, total);
  }
  return MARCOS.filter((p) => cents(melhor) >= Math.round(cents(d.meta) * p)).length;
}

/** Marcos de todos os desafios (para a recompensa da Jornada). */
export const marcosDesafios = (data: Pick<AppData, 'desafios' | 'boxes'>, today: string) =>
  sum((data.desafios ?? []).map((d) => marcosAlcancados(d, data.boxes.find((b) => b.id === d.boxId), today)));

/** Revisão semanal: guardado (depósitos − retiradas) e rendimento de cada desafio que mexeu na semana. */
export function semanaDesafios(data: Pick<AppData, 'desafios' | 'boxes'>, start: string, end: string) {
  return (data.desafios ?? [])
    .map((d) => {
      const b = data.boxes.find((x) => x.id === d.boxId);
      const mov = b ? movimentos(d, b).filter((m) => m.date >= start && m.date <= end) : [];
      return {
        nome: d.nome,
        guardado: sum(mov.filter(isSaving).map(signedMove)),
        rendimento: sum(mov.filter((m) => m.kind === 'rendimento').map((m) => m.amount)),
        mexeu: mov.some((m) => isSaving(m) || m.kind === 'rendimento'),
      };
    })
    .filter((x) => x.mexeu)
    .map(({ nome, guardado, rendimento }) => ({ nome, guardado, rendimento }));
}
