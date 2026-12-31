import { MenuList, type MenuRow } from './PageMenu';
import type { Escopo } from './escopo';
import type { IconName } from './ui';

const ICONS: IconName[] = ['calendar', 'repeat', 'layers'];

/**
 * E95 parte 3: "vale só para este ou para os próximos também?", no menu pequeno colado no Salvar ou no Excluir
 * (Agenda, Tarefas e Finanças). Vai do menor alcance para o maior; ao excluir, o maior fica em vermelho.
 * `mudar`: o título ao salvar, quando a pergunta é só sobre uma parte (o prazo da tarefa).
 */
export function EscopoMenu<S extends string>({ at, excluir, mudar = 'A mudança vale para', opts, onPick, onClose }: { at: HTMLElement; excluir?: boolean; mudar?: string; opts: Escopo<S>[]; onPick: (s: S) => void; onClose: () => void }) {
  const title = excluir ? 'Excluir' : mudar;
  // Sem o "só este" (a repetição mudou), os ícones continuam os mesmos de sempre.
  const first = opts.length === 1 ? 1 : 0;
  return (
    <MenuList
      anchor={at}
      view="escopo"
      label={title}
      rows={[
        { title },
        ...opts.map((o, i): MenuRow => ({ icon: ICONS[i + first], label: o.label, end: o.end, sub: o.sub, danger: excluir && i === opts.length - 1, run: () => onPick(o.id) })),
      ]}
      onClose={onClose}
    />
  );
}
