import { Icon } from './ui';
import { MenuList, useMenuList, type MenuRow } from './PageMenu';

/** Uma opção da lista. `group`: título que separa as opções (ex.: a área, nas trilhas de Estudos). */
export interface SelectOption<T extends string | number> {
  value: T;
  label: string;
  group?: string;
  /** Texto do campo fechado, quando só o `label` não basta (ex.: "Idiomas › Inglês"). */
  closed?: string;
}

interface SelectProps<T extends string | number> {
  label: string;
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
}

/**
 * E99 parte 2: escolher um da lista, no lugar do `<select>` do celular: abre no menu do app, colado no campo.
 * Só o campo, sem o nome em cima (ex.: linha da Semana, nas Rotinas); em formulário, use `SelectField`.
 */
export function SelectInput<T extends string | number>({ label, value, options, onChange, disabled }: SelectProps<T>) {
  const pop = useMenuList<'lista'>();
  // Valor que não está mais na lista (ex.: notebook excluído): mostra a primeira opção, como o `<select>` fazia.
  const cur = options.find((o) => o.value === value) ?? options[0];
  const shown = cur?.closed ?? cur?.label ?? '';
  const rows = options.flatMap((o, i): MenuRow[] => [
    ...(o.group && o.group !== options[i - 1]?.group ? [{ title: o.group }] : []),
    { id: String(o.value), label: o.label, on: o === cur, run: () => { pop.close(); onChange(o.value); } },
  ]);
  return (
    <>
      <button type="button" className="select-trigger pick" disabled={disabled} aria-label={`${label}: ${shown}`} aria-haspopup="menu" aria-expanded={!!pop.menu} onClick={(e) => pop.open(e.currentTarget, 'lista')}>
        <span className="grow">{shown}</span>
        <Icon name={pop.menu ? 'up' : 'down'} size={18} />
      </button>
      {pop.menu && <MenuList campo anchor={pop.menu.at} view={pop.menu.view} rows={rows} label={label} onClose={pop.dismiss} />}
    </>
  );
}

/** O campo do formulário, com o nome em cima e a dica embaixo (o mesmo desenho do `Field`). */
export function SelectField<T extends string | number>({ hint, ...p }: SelectProps<T> & { hint?: string }) {
  return (
    <div className="field">
      <span className="field-label">{p.label}</span>
      <SelectInput {...p} />
      {hint && <span className="field-hint">{hint}</span>}
    </div>
  );
}
