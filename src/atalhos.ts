/** E93 parte 2: atalhos de teclado (computador, ou tablet com teclado). Só as regras; quem escuta as teclas é `teclas.ts`. */
export type Atalho = 'novo' | 'busca' | 'ajuda' | 'antes' | 'depois' | 'salvar';

export interface Tecla {
  key: string;
  ctrl?: boolean;
  meta?: boolean;
  alt?: boolean;
  shift?: boolean;
  /** Alt da direita: em teclado brasileiro sem a tecla própria, "/" e "?" saem com ele (AltGr + Q e W). */
  altGr?: boolean;
}

export interface Onde {
  /** O cursor está num campo de texto. */
  digitando: boolean;
  /** Há janela, tela cheia ou menu aberto por cima. */
  janela: boolean;
}

export function atalhoDe(t: Tecla, { digitando, janela }: Onde): Atalho | null {
  // O único que vale enquanto se digita: salvar a janela aberta.
  if (t.key === 'Enter') return (t.ctrl || t.meta) && !t.alt && janela ? 'salvar' : null;
  if (digitando || t.meta || ((t.ctrl || t.alt) && !t.altGr)) return null;
  if (t.key === '/') return 'busca';
  if (janela) return null;
  if (t.key === '?') return 'ajuda';
  if (t.altGr) return null;
  if (t.key === 'n' || t.key === 'N') return 'novo';
  if (t.shift) return null;
  if (t.key === 'ArrowLeft') return 'antes';
  if (t.key === 'ArrowRight') return 'depois';
  return null;
}

/** E110: Alt + 1 a 8 → posição da guia (0 a 7). Só os números de cima: os do teclado numérico com Alt escrevem símbolos no Windows. */
export function guiaDe(code: string, t: Omit<Tecla, 'key'>, { digitando, janela }: Onde): number | null {
  if (!t.alt || t.altGr || t.ctrl || t.meta || t.shift || digitando || janela) return null;
  const m = /^Digit([1-8])$/.exec(code);
  return m ? Number(m[1]) - 1 : null;
}

/**
 * Tab dentro da janela: para qual dos `n` botões e campos ir. `atual` = o que está em foco (-1 = o foco está fora da janela).
 * null = deixa o navegador andar sozinho (meio da lista).
 */
export function proximoFoco(n: number, atual: number, volta: boolean): number | null {
  if (!n) return null;
  if (atual < 0) return volta ? n - 1 : 0;
  if (volta && atual === 0) return n - 1;
  if (!volta && atual === n - 1) return 0;
  return null;
}

/** A lista que o "?" mostra. */
export const ATALHOS: { teclas: string[]; faz: string }[] = [
  { teclas: ['N'], faz: 'Abre o + da tela' },
  { teclas: ['/'], faz: 'Abre a busca' },
  { teclas: ['←', '→'], faz: 'Mês ou semana anterior e próximo' },
  { teclas: ['Alt', '1 a 8'], faz: 'Troca de guia (com as Guias ligadas)' },
  { teclas: ['Ctrl', 'Enter'], faz: 'Salva a janela aberta' },
  { teclas: ['Tab'], faz: 'Anda pelos campos da janela aberta' },
  { teclas: ['Esc'], faz: 'Fecha a janela' },
  { teclas: ['?'], faz: 'Mostra esta lista' },
];
