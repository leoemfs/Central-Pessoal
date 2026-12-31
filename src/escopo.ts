import { installmentLabel, type Scope } from './finance.ts';
import type { IncomeScope } from './incomes.ts';
import { repeatText, type EventScope } from './repete.ts';
import { longDay } from './repeteTarefa.ts';
import type { Expense, RepeatFreq } from './types.ts';
import { formatDMY, pad } from './utils.ts';

/**
 * E95 parte 3: "vale só para este ou para os próximos também?". As opções do menu pequeno (`EscopoMenu.tsx`),
 * sempre do menor alcance para o maior. `sub` diz o que acontece quando não é óbvio.
 */
export interface Escopo<S extends string> {
  id: S;
  label: string;
  end?: string;
  sub?: string;
}

/** Compromisso que se repete. `soProximos`: a repetição mudou, então só dá para valer daqui para frente. */
export const eventScopes = (day: string, soProximos: boolean): Escopo<EventScope>[] => [
  ...(soProximos ? [] : [{ id: 'one' as const, label: 'Só este dia', end: formatDMY(day).slice(0, 5) }]),
  { id: 'next', label: 'Este e os próximos' },
];

/** Prazo novo de uma tarefa que se repete. `volta`: a data da próxima vez, se só esta mudar (nulo = não tem próxima). */
export const taskDueScopes = (volta: string | null, freq: RepeatFreq, due: string): Escopo<EventScope>[] => [
  { id: 'one', label: 'Só desta vez', sub: volta ? `A próxima volta para ${longDay(volta)}` : 'É a última vez' },
  { id: 'next', label: 'Esta e as próximas', sub: `Passa a ser ${repeatText(freq, due).toLowerCase()}` },
];

/** Excluir uma tarefa que se repete. `proxima`: a data para onde ela pula. */
export const taskDeleteScopes = (proxima: string): Escopo<EventScope>[] => [
  { id: 'one', label: 'Só desta vez', sub: `A próxima fica para ${longDay(proxima)}` },
  { id: 'next', label: 'Esta e as próximas', sub: 'Para de repetir. As concluídas ficam' },
];

/** Entrada mensal. */
export const incomeScopes = (excluir: boolean): Escopo<IncomeScope>[] => [
  { id: 'one', label: 'Só este mês' },
  { id: 'next', label: 'Este e os próximos', sub: excluir ? 'Encerra a entrada mensal' : 'Os que já entraram mantêm o valor' },
];

/** Compra parcelada ou conta fixa. */
export const expenseScopes = (e: Expense, excluir: boolean): Escopo<Scope>[] =>
  e.kind === 'parcelada'
    ? [
        { id: 'one', label: 'Só esta parcela', end: installmentLabel(e) || undefined },
        { id: 'next', label: 'Esta e as próximas', end: e.installments ? `até ${pad(e.installments)}` : undefined },
        { id: 'all', label: 'Todas as parcelas', sub: excluir ? 'A compra inteira, com as anteriores' : 'As já pagas mantêm o valor' },
      ]
    : [
        { id: 'one', label: 'Só este mês' },
        { id: 'next', label: 'Este e os próximos', sub: excluir ? 'Encerra a conta fixa' : undefined },
        { id: 'all', label: 'Todos os meses', sub: excluir ? 'A conta fixa e todo o histórico dela' : 'Os já pagos mantêm o valor' },
      ];
