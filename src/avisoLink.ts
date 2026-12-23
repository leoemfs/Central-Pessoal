/**
 * I5: endereço que cada aviso do Google Agenda leva, para abrir a ficha certa no app.
 * O link é sempre o do app publicado, para o celular e o computador mandarem o mesmo texto.
 */
export const APP_URL = 'https://leoemfs.github.io/Central-Pessoal/';

export const appLink = (to: string): string => `${APP_URL}#/${encodeURI(to)}`;

/** Onde abre: o que veio de outro módulo vai para a origem; o resto, para a própria ficha. */
export function itemLink(kind: 'evento' | 'tarefa' | 'conta', ref: string, origin?: string): string {
  if (kind === 'evento' && origin) return origin;
  return `${kind === 'evento' ? 'agenda' : kind === 'tarefa' ? 'tarefas' : 'financas'}/editar/${ref}`;
}
