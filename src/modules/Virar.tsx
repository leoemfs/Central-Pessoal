import { useState, type ReactNode } from 'react';
import type { MenuEntry } from '../menuItems';
import { todayISO } from '../utils';
import { EventForm } from './Agenda';
import { TaskForm } from './Tarefas';

/** I7: as duas opções que entram no ⋮ de nota, ideia, registro do Diário e combinado. */
export const VIRAR_ITEMS: MenuEntry[] = [
  { id: 'virar-tarefa', label: 'Virar tarefa', icon: 'tasks' },
  { id: 'por-agenda', label: 'Pôr na Agenda', icon: 'calendar' },
];

/** Abre a ficha de sempre, já com o título e o caminho de volta. `node` vai no fim da tela. */
export function useVirar(): { virar: (item: string, title: string, from: string) => void; node: ReactNode } {
  const [form, setForm] = useState<{ item: string; title: string; from: string } | null>(null);
  const close = () => setForm(null);
  return {
    virar: (item, title, from) => setForm({ item, title, from }),
    node: !form ? null : form.item === 'virar-tarefa' ? (
      <TaskForm preset={{ title: form.title, due: null, from: form.from }} onClose={close} />
    ) : (
      <EventForm preset={{ title: form.title, date: todayISO(), time: '', location: '', from: form.from }} defaultDate={todayISO()} onClose={close} />
    ),
  };
}
