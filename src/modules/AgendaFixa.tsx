import { useEffect, useState } from 'react';
import type { ViewProps } from '../App';
import { ABAS, abaDaRota } from '../barraFixa';
import { needsMore, materializeEvents } from '../repete';
import { go } from '../router';
import { useStore } from '../store';
import { Topo, voltaAoAlto } from '../Topo';
import { MonthNav } from '../ui';
import { addMonths, formatMonth, monthKey, mesNoTitulo, todayISO } from '../utils';
import { Agenda } from './Agenda';
import { ProximosPage } from './Proximos';
import { TarefasPage } from './Tarefas';

const abas = ABAS.agenda.map((a) => ({ value: a.id, label: a.label }));

/** E114: a Agenda na barra Fixa: Calendário · Tarefas · Próximos, com um mês só para as três. */
export function AgendaFixa({ route }: ViewProps) {
  const { data, update } = useStore();
  const today = todayISO();
  const [month, setMonth] = useState(monthKey(today));
  const aba = abaDaRota(route.path)?.aba.id ?? 'agenda';
  const troca = (m: string) => {
    if (m === month) return;
    setMonth(m);
    voltaAoAlto();
  };
  // M5: folhear para longe cria os próximos dias das repetições.
  useEffect(() => {
    if (needsMore(data, month, today)) update((d) => materializeEvents(d, today, month));
  }, [data, month, today, update]);

  return (
    <>
      <Topo
        titulo="Agenda"
        abas={abas}
        aba={aba}
        irPara={(a) => go(ABAS.agenda.find((x) => x.id === a)!.to)}
        mes={<MonthNav label={formatMonth(month)} onPrev={() => troca(addMonths(month, -1))} onNext={() => troca(addMonths(month, 1))} pick={{ month, onPick: troca }} />}
        mesCurto={mesNoTitulo(month)}
      />
      {aba === 'tarefas' ? <TarefasPage route={route} mes={month} /> : aba === 'proximos' ? <ProximosPage mes={month} /> : <Agenda route={route} mes={{ month, setMonth: troca }} />}
    </>
  );
}
