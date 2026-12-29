import { useStore } from '../store';
import type { BecomeKind, Note } from '../types';
import { BECOME, cleanNames, remindPresets } from '../notas';
import type { MenuEntry } from '../menuItems';
import { type IconName } from '../ui';
import { Pop, PopColors, PopNew, PopRow, PopTitle } from '../PageMenu';
import { VIRAR_ITEMS } from './Virar';

/**
 * E95 parte 1 + M90 + M92: os menus pequenos de Notas, colados no ícone tocado (barra da nota, barra das marcadas ou barra de edição).
 * Um menu só, que troca de página: o ⋮ leva a Lembrar mais tarde, Cor, Transformar em… e Excluir, e o título volta para ele.
 */
export type NotePage = 'menu' | 'etiquetas' | 'lembrar' | 'cor' | 'transformar' | 'excluir';
export interface NoteMenuState {
  page: NotePage;
  at: HTMLElement | null;
  /** Quem muda: a nota aberta ou as marcadas. */
  who: 'nota' | 'marcadas';
  /** Veio do ⋮. */
  inMenu?: boolean;
}

const BECOME_ICON: Record<BecomeKind, IconName> = { tarefa: 'tasks', compromisso: 'calendar', notebook: 'cap', lista: 'cart', meta: 'target' };
const TITLES: Record<Exclude<NotePage, 'menu' | 'excluir'>, string> = { etiquetas: 'Etiquetas', lembrar: 'Lembrar mais tarde', cor: 'Cor', transformar: 'Transformar em' };

interface Props {
  state: NoteMenuState;
  /** A nota aberta ou as marcadas. */
  notes: Note[];
  /** Opções do ⋮. */
  items: MenuEntry[];
  onGo: (page: NotePage) => void;
  onClose: () => void;
  onItem: (id: string) => void;
  onTag: (tag: string, on: boolean) => void;
  onEditTags: () => void;
  onRemind: (at: string | null) => void;
  onPickDate: () => void;
  onColor: (color: string) => void;
  onBecome: (kind: BecomeKind) => void;
  onVirar: (id: string) => void;
  onDelete: () => void;
}

export function NoteMenu({ state, notes, items, onGo, onClose, onItem, onTag, onEditTags, onRemind, onPickDate, onColor, onBecome, onVirar, onDelete }: Props) {
  const { data, update } = useStore();
  const { page } = state;
  const back = state.inMenu ? () => onGo('menu') : undefined;
  const all = (fn: (n: Note) => boolean) => notes.every(fn);
  const names = data.settings.noteCategories;
  const what = notes.length > 1 ? `${notes.length} ${all((n) => n.kind === 'ideia') ? 'ideias' : 'notas'}` : notes[0].kind === 'ideia' ? 'esta ideia' : 'esta nota';
  const title = page === 'menu' ? 'Mais ações' : page === 'excluir' ? `Excluir ${what}?` : TITLES[page];

  function create(name: string) {
    const known = names.find((x) => x.toLowerCase() === name.toLowerCase());
    if (!known) update((d) => ({ ...d, settings: { ...d.settings, noteCategories: cleanNames([...d.settings.noteCategories, name], []) } }));
    onTag(known ?? name, true);
  }

  const rows = page === 'menu' ? items.length : page === 'etiquetas' ? names.length + 3 : page === 'transformar' ? 9 : 5;
  return (
    <Pop anchor={state.at} rows={rows} page={page} onClose={onClose} role="menu" aria-label={title}>
      {page === 'menu' ? items.map((it) => <PopRow key={it.id} icon={it.icon as IconName} label={it.label} danger={it.danger} onClick={() => onItem(it.id)} />) : <PopTitle onBack={page === 'excluir' ? undefined : back}>{title}</PopTitle>}
      {page === 'etiquetas' && (
        <>
          {names.map((t) => {
            const on = all((n) => n.tags.includes(t));
            return <PopRow key={t} icon="tag" label={t} check on={on} onClick={() => onTag(t, !on)} />;
          })}
          <PopNew label="Nova etiqueta" placeholder="Nome" maxLength={30} onCreate={create} />
          <PopRow icon="list" label="Editar etiquetas" onClick={onEditTags} />
        </>
      )}
      {page === 'lembrar' && (
        <>
          {remindPresets(new Date()).map((p) => <PopRow key={p.at} icon="clock" label={p.label} end={p.at.slice(11)} onClick={() => onRemind(p.at)} />)}
          <PopRow icon="calendar" label="Escolher data e hora" onClick={onPickDate} />
          {notes.some((n) => n.remindAt) && <PopRow icon="x" label="Tirar o lembrete" onClick={() => onRemind(null)} />}
        </>
      )}
      {page === 'cor' && <PopColors value={all((n) => n.color === notes[0].color) ? notes[0].color : null} onPick={onColor} />}
      {page === 'transformar' && (
        <>
          {!notes[0].became && (Object.keys(BECOME) as BecomeKind[]).map((k) => <PopRow key={k} icon={BECOME_ICON[k]} label={BECOME[k].label} end={BECOME[k].where} onClick={() => onBecome(k)} />)}
          {/* Abrem a ficha completa e não arquivam nada. */}
          <PopTitle>{notes[0].kind === 'ideia' ? 'A ideia continua aqui' : 'A nota continua aqui'}</PopTitle>
          {VIRAR_ITEMS.map((it) => <PopRow key={it.id} icon={it.icon as IconName} label={it.id === 'virar-tarefa' ? 'Criar tarefa dela' : it.label} onClick={() => onVirar(it.id)} />)}
        </>
      )}
      {page === 'excluir' && (
        <>
          {notes.some((n) => n.audios?.length) && <p className="pop-note">O áudio também é apagado deste aparelho e do seu Google Drive.</p>}
          <PopRow icon="trash" label="Excluir" danger onClick={onDelete} />
          <PopRow icon="x" label="Cancelar" onClick={back ?? onClose} />
        </>
      )}
    </Pop>
  );
}
