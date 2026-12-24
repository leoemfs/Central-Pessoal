/** Pelagens de cada pet. Pelagem com `rare` é prêmio de visitas seguidas (RARE_VARIANTS, em rules.ts). */
export interface PetVariant {
  id: string;
  name: string;
  rare: string | null;
}
const v = (id: string, name: string, rare: string | null = null): PetVariant => ({ id, name, rare });

export const PET_VARIANTS: Record<string, PetVariant[]> = {
  gato: [v('cinza', 'Cinza'), v('laranja', 'Laranja'), v('preto', 'Preto'), v('branco', 'Branco'), v('siames', 'Siamês'), v('galaxia', 'Galáctico', 'visitas100')],
  cao: [v('caramelo', 'Caramelo'), v('preto', 'Preto'), v('chocolate', 'Chocolate'), v('dourado', 'Dourado'), v('malhado', 'Malhado'), v('fogo', 'Brasa', 'visitas30')],
  coelho: [v('branco', 'Branco'), v('cinza', 'Cinza'), v('marrom', 'Marrom')],
  coruja: [v('parda', 'Parda'), v('neve', 'Das neves'), v('noite', 'Da noite')],
  beijaflor: [v('esmeralda', 'Esmeralda'), v('safira', 'Safira'), v('ametista', 'Ametista')],
  esquilo: [v('ruivo', 'Ruivo'), v('cinza', 'Cinza'), v('dourado', 'Dourado')],
  tartaruga: [v('mata', 'Da mata'), v('mar', 'Do mar'), v('areia', 'Da areia')],
  raposa: [v('vermelha', 'Vermelha'), v('artica', 'Do ártico'), v('prateada', 'Prateada')],
  cavalo: [v('alazao', 'Alazão'), v('tordilho', 'Tordilho'), v('preto', 'Preto')],
  lobo: [v('cinza', 'Cinzento'), v('neve', 'Da neve'), v('sombra', 'Sombra')],
  sapinho: [v('verde', 'Verde'), v('azul', 'Azul-veneno'), v('dourado', 'Dourado')],
  golem: [v('pedra', 'Pedra'), v('lava', 'Lava'), v('cristal', 'Cristal')],
  fenix: [v('chama', 'Chama'), v('azul', 'Chama azul')],
  dragao: [v('verde', 'Esmeralda'), v('rubi', 'Rubi'), v('noite', 'Noite'), v('ouro', 'Dourado', 'visitas365')],
  grifo: [v('real', 'Real'), v('tempestade', 'Tempestade')],
  unicornio: [v('perola', 'Pérola'), v('aurora', 'Aurora')],
};
