import type { ComponentType } from 'react';
import { InicioGuideSheet } from './InicioGuia';
import { FinGuideSheet } from './financas/Guia';
import { DiarioGuideSheet } from './DiarioGuia';
import { AgendaGuideSheet } from './AgendaGuia';
import { NotasGuideSheet } from './NotasGuia';
import { ListasGuideSheet } from './ListasGuia';
import { NucleoGuideSheet } from './NucleoGuia';
import { CarreiraGuideSheet } from './CarreiraGuia';
import { EvolucaoGuideSheet } from './EvolucaoGuia';
import { PessoasGuideSheet } from './PessoasGuia';
import { CrescerGuideSheet } from './CrescerGuia';
import { DestravarGuideSheet } from './DestravarGuia';
import { EventosGuideSheet } from './EventosGuia';
import { JornadaGuideSheet } from './JornadaGuia';
import { TempoGuideSheet } from './TempoGuia';
import { TutorialSheet } from './estudos/Tutorial';

/** Todos os guias pelo id do módulo (`GUIDES` em `src/guias.ts`): Como usar o app e o ⋮ de qualquer tela (E103). */
const SHEETS: Record<string, ComponentType<{ onClose: () => void }>> = {
  inicio: InicioGuideSheet,
  financas: FinGuideSheet,
  diario: DiarioGuideSheet,
  agenda: AgendaGuideSheet,
  arquivo: NotasGuideSheet,
  listas: ListasGuideSheet,
  nucleo: NucleoGuideSheet,
  carreira: CarreiraGuideSheet,
  objetivos: EvolucaoGuideSheet,
  pessoas: PessoasGuideSheet,
  crescer: CrescerGuideSheet,
  destravar: DestravarGuideSheet,
  eventos: EventosGuideSheet,
  jornada: JornadaGuideSheet,
  tempo: TempoGuideSheet,
  estudos: TutorialSheet,
};

export function GuiaDoModulo({ id, onClose }: { id: string; onClose: () => void }) {
  const Guia = SHEETS[id];
  return Guia ? <Guia onClose={onClose} /> : null;
}
