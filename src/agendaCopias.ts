import { syncCareerEvents } from './carreira.ts';
import { syncHealthEvents } from './consultas.ts';
import { syncStudyEvents } from './cronograma.ts';
import { library } from './estudos.ts';
import type { AppData } from './types.ts';

/**
 * I1: deixa na Agenda as cópias certas de Carreira, Saúde e Estudos.
 * A loja roda isto em toda alteração, venha de onde vier (ex.: entrega marcada em Tarefas).
 * Sem mudança, devolve o mesmo objeto.
 */
export const syncAgendaCopies = (d: AppData, today: string): AppData => syncStudyEvents(syncHealthEvents(syncCareerEvents(d), today), library(d.study));
