/** E93: o que acontece ao clicar fora da janela. No painel da direita, a lista de trás continua valendo. */
export type OutsideClick = {
  /** Painel de detalhe aberto numa tela grande. */
  panel: boolean;
  /** Botão do mouse (0 = principal). */
  button: number;
  /** Item aberto no painel e item da lista que está embaixo do clique. */
  item?: string;
  next?: string | null;
  /** Há algo escrito e não salvo. */
  dirty?: boolean;
};

export function outsideClick({ panel, button, item, next, dirty }: OutsideClick): { act: 'nada' | 'fecha' | 'troca'; ask: boolean } {
  if (!panel) return { act: 'fecha', ask: false };
  // Botão direito, ou o próprio item que já está aberto: fica como está.
  if (button !== 0 || (next && next === item)) return { act: 'nada', ask: false };
  return { act: next ? 'troca' : 'fecha', ask: !!dirty };
}
