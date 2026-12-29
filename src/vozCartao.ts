/**
 * O cartão "O que entendi" em linhas (rótulo e valor): usado ao falar e escrever no + (`VozMais.tsx`)
 * e no treino da voz (M88, `modules/VozTreino.tsx`).
 */
import { ACCOUNT_METHODS } from './accounts.ts';
import type { Entendido } from './falar.ts';
import type { Comando } from './falarMarcar.ts';
import { PAYMENT_LABEL, splitAmount } from './finance.ts';
import { fmtQty } from './habits.ts';
import { doseNames } from './remedios.ts';
import { repeatText } from './repete.ts';
import { blockWhen } from './rotinas.ts';
import type { AppData } from './types.ts';
import type { IconName } from './ui';
import { formatDate, formatMoney, relativeDay } from './utils.ts';

const dia = (iso: string) => {
  const rel = relativeDay(iso);
  const data = formatDate(iso, { weekday: 'short', day: '2-digit', month: '2-digit' });
  return /^(hoje|amanhã|ontem)$/i.test(rel) ? `${rel}, ${data}` : data;
};
const qtd = (n: number) => n.toLocaleString('pt-BR');

/** As linhas do cartão para a frase entendida. */
export function linhas(d: AppData, e: Entendido): [string, string][] {
  switch (e.tipo) {
    case 'despesa': {
      const como = e.method === 'cartao' ? d.cards.find((c) => c.id === e.cardId)?.name : e.method === 'vale' ? d.vouchers.find((v) => v.id === e.voucherId)?.name : ACCOUNT_METHODS.includes(e.method) ? d.accounts.find((a) => a.id === e.accountId)?.name : undefined;
      const valor = e.cents / 100;
      const n = e.parcelas?.count ?? 1;
      const aPagar = !e.paid && e.method !== 'cartao';
      return [
        ['Valor', !e.cents ? '' : !e.parcelas ? formatMoney(valor) : e.parcelas.mode === 'total' ? `${n}x de ${formatMoney(splitAmount(valor, n)[0])} (${formatMoney(valor)})` : `${n}x de ${formatMoney(valor)} (${formatMoney(valor * n)})`],
        // Na compra avulsa a descrição é opcional (E79): sem ela, entra o nome da categoria.
        ...(e.description || e.parcelas ? [['Descrição', e.description] as [string, string]] : []),
        ['Categoria', d.categories.find((c) => c.id === e.categoryId)?.name ?? ''],
        [aPagar ? 'Pagar com' : 'Pago com', [PAYMENT_LABEL[e.method], como].filter(Boolean).join(' · ')],
        [aPagar ? 'Vence' : 'Data', dia(e.date)],
      ];
    }
    case 'receita':
      return [['Valor', e.cents ? formatMoney(e.cents / 100) : ''], ['Descrição', e.description], ['Fonte', d.incomeSources.find((s) => s.id === e.sourceId)?.name ?? ''], ...(e.accountId ? [['Conta', d.accounts.find((a) => a.id === e.accountId)?.name ?? ''] as [string, string]] : []), ['Data', dia(e.date)]];
    case 'tarefa':
      return [['Tarefa', e.title], ['Prazo', e.due ? dia(e.due) : 'Sem prazo'], ...(e.repeat && e.due ? [['Repete', repeatText(e.repeat, e.due)] as [string, string]] : [])];
    case 'compromisso':
      return [['Título', e.title], ['Data', dia(e.date)], ['Horário', e.time || 'Dia todo'], ...(e.repeat ? [['Repete', repeatText(e.repeat, e.date)] as [string, string]] : []), ...(e.location ? [['Local', e.location] as [string, string]] : [])];
    case 'agua':
      return [['Água', `+${qtd(e.qty)} ${e.unit}`]];
    case 'compras':
      return [['Lista', e.listName], [e.items.length === 1 ? 'Item' : 'Itens', e.items.join(' · ')]];
    default:
      return [[e.tipo === 'nota' ? 'Nota' : 'Diário', e.text]];
  }
}
/** M56.3 e M87: as linhas do cartão para os comandos (rotina, água, remédio, hábito, conta, entrada). */
export function linhasComando(d: AppData, c: Comando): [string, string][] {
  switch (c.acao) {
    case 'marcar':
      return [['Bloco', c.block.name], ['Horário', blockWhen(c.block)], ['Marcar como', c.mark === 'feito' ? 'Feito' : 'Pulei']];
    case 'abrir':
      return [['Abrir', c.label]];
    case 'agua':
      return [['Meta de hoje', `${fmtQty(c.goal)} ${c.unit}`], ['Completar com', c.qty ? `+${fmtQty(c.qty)} ${c.unit}` : 'Nada: já bateu']];
    case 'remedio':
      return [['Remédio', doseNames(c.doses)], ['Horário', [...new Set(c.doses.map((x) => x.time))].join(' · ')], ['Tomei às', c.ja ?? c.at]];
    case 'habito':
      return [['Hábito', c.habit.name], ['Marcar como', c.habit.goal ? `Feito (${fmtQty(c.habit.goal)} ${c.habit.unit})` : 'Feito hoje']];
    case 'conta': {
      const conta = d.accounts.find((a) => a.id === (c.accountId ?? c.bill.expense?.accountId))?.name;
      return [
        ['Conta', c.bill.title],
        ['Valor', `${formatMoney(c.amount)}${Math.round(c.amount * 100) !== Math.round(c.bill.amount * 100) ? ` (era ${formatMoney(c.bill.amount)})` : ''}`],
        ['Vence', dia(c.bill.dueDate)],
        ['Paga', dia(c.date)],
        ...(conta ? [['Saiu de', conta] as [string, string]] : []),
      ];
    }
    case 'entrada': {
      const conta = d.accounts.find((a) => a.id === (c.accountId ?? c.income.accountId))?.name;
      return [
        ['Entrada', c.income.description],
        ['Valor', `${formatMoney(c.amount)}${Math.round(c.amount * 100) !== Math.round(c.income.amount * 100) ? ` (era ${formatMoney(c.income.amount)})` : ''}`],
        ['Prevista', dia(c.income.date)],
        ['Recebida', dia(c.date)],
        ...(conta ? [['Caiu em', conta] as [string, string]] : []),
      ];
    }
    case 'atrasar': {
      const mais = c.blocks.length - 5;
      return [
        ['Atrasar', c.minutes ? `${c.minutes} min, só hoje` : ''],
        ...(c.minutes ? c.blocks.slice(0, 5).map((b): [string, string] => [b.name, `${b.de} → ${b.para}`]) : []),
        ...(c.minutes && mais > 0 ? [['E mais', `${mais} ${mais === 1 ? 'bloco' : 'blocos'}`] as [string, string]] : []),
      ];
    }
    default:
      return [];
  }
}
/** O nome do comando no cartão e em "Trocar". */
export const CARA: Record<Comando['acao'], { icon: IconName; label: string }> = {
  abrir: { icon: 'right', label: 'Começar' }, marcar: { icon: 'clock', label: 'Rotina' }, atrasar: { icon: 'clock', label: 'Rotina' }, nada: { icon: 'note', label: 'Nota' },
  agua: { icon: 'drop', label: 'Meta de água' }, remedio: { icon: 'pill', label: 'Remédio' }, habito: { icon: 'checkCircle', label: 'Hábito' }, conta: { icon: 'receipt', label: 'Marcar como paga' }, entrada: { icon: 'coins', label: 'Marcar como recebida' },
};
