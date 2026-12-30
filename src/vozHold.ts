/** O que se segura para falar: o + da barra, o + da tela (computador) e o do treino (M88). */
export const MAIS = '.tb-plus, .fab, .voz-plus';

/** M88: por que não dá para falar agora; o treino passa a ser escrevendo. */
export type SemVoz = 'microfone' | 'mudo' | 'internet' | 'navegador' | 'iphone';
/** M88: com o treino aberto, a frase vai para ele em vez do cartão que salva. */
export interface Treino {
  ouvi: (frase: string) => void;
  semVoz: (motivo: SemVoz) => void;
}

/** M47: segurando o + para falar. A barra (BarPull) olha aqui para não subir nem tratar o soltar como toque. */
export const vozHold = { active: false, until: 0, treino: null as Treino | null };

/** M88: abrir o treino de qualquer lugar; quem escuta é o `TreinoHost` (App). */
export const TREINAR = 'cp-treinar-voz';
export interface PedidoTreino {
  /** Treinar só esta frase (id em `vozTreino.ts`), tocada na lista. */
  frase?: string;
  /** Veio do tutorial da barra: no fim, volta para ele. */
  seguir?: () => void;
}
export const abrirTreino = (p: PedidoTreino = {}) => window.dispatchEvent(new CustomEvent<PedidoTreino>(TREINAR, { detail: p }));
