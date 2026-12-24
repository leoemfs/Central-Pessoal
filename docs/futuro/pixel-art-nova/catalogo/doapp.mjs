// Artes que o app pinta por código (céu, mapa, personagem vestido, carinhas, plataformas…), para o catálogo mostrar igual.
// O catalogo.py roda este arquivo sozinho e lê a saída.
import { PETS } from '../../../../src/jornada/catalog.ts';
import { avatarIcon, homeIcon, jarIcon, petFace, petSleepIcon } from '../../../../src/jornada/imagens.ts';
import { floorSrc, landSrc, potSrc, skySrc, wallSrc } from '../../../../src/jornada/cenario.ts';
import { lakeSrc, mapDecorSrc, mapSrc, stepSrc } from '../../../../src/jornada/arteMapa.ts';
import { floatSrc, pierSrc, platSrc, rodSrc, waterSrc } from '../../../../src/jornada/arteJogos.ts';

const f = (skin, hair) => ({ gender: 'f', skin, hair, name: '' });
const m = (skin, hair) => ({ gender: 'm', skin, hair, name: '' });
const wear = (roupa, botas, arma, elmo) => ({ armadura: roupa, botas, arma, elmo });
const out = {
  herois: {
    'Túnica de aprendiz': avatarIcon(f('media', 'castanho'), wear('aprendiz', 'sapatos', 'madeira')),
    'Gibão de couro': avatarIcon(m('clara', 'loiro'), wear('gibao', 'couro', 'arcoCurto', 'capuz')),
    'Cota de malha': avatarIcon(m('escura', 'preto'), wear('malha', 'ferro', 'espada', 'elmo')),
    'Manto arcano': avatarIcon(f('escura', 'preto'), wear('manto', 'couro', 'cajado', 'chapeu')),
    'Armadura de placas': avatarIcon(f('media', 'castanho'), wear('placas', 'ferro', 'rubi')),
    'Armadura de cristal': avatarIcon(m('media', 'ruivo'), wear('cristal', 'aladas', 'aurora', 'coroa')),
    'Manto da floresta': avatarIcon(f('clara', 'ruivo'), wear('mantoFloresta', 'botasPantano', 'arcoElfico')),
    'Armadura da montanha': avatarIcon(m('escura', 'castanho'), wear('armaduraMontanha', 'ferro', 'laminaOrdem')),
    'Armadura da arena': avatarIcon(f('clara', 'loiro'), wear('armaduraArena', 'ferro', 'cajadoSaber')),
  },
  carinhas: Object.fromEntries(PETS.map((p) => [p.name, petFace(p.id)])),
  dormindo: { Gatinho: petSleepIcon('gato'), Dragãozinho: petSleepIcon('dragao'), Coruja: petSleepIcon('coruja') },
  ceu: Object.fromEntries(['manha', 'tarde', 'noite', 'chuva'].map((p) => [p, [skySrc(p, 100), landSrc(p, 44)]])),
  casas: { 'Casinha à noite': homeIcon('casinha', 'noite'), 'Castelo à noite': homeIcon('castelo', 'noite') },
  pote: { 'Pote vazio': potSrc(0), 'Pote pela metade': potSrc(0.5), 'Pote cheio': potSrc(1), 'Pote do cartão': jarIcon(0.6) },
  mapa: { Gramado: mapSrc(), Lago: lakeSrc(), Árvore: mapDecorSrc('arvore'), Pinheiro: mapDecorSrc('pinheiro'), Pedra: mapDecorSrc('pedra'), 'Passo feito': stepSrc(true), 'Passo por fazer': stepSrc(false) },
  quartos: Object.fromEntries(['cabana', 'casinha', 'pedra', 'torre', 'castelinho', 'castelo'].map((r) => [r, [wallSrc(r), floorSrc(r)]])),
  jogos: { 'Plataforma de galho': platSrc('galho', 36), 'Plataforma de pedra': platSrc('pedra', 36), 'Nuvem firme': platSrc('nuvem', 36), 'Nuvem que some': platSrc('some', 36), 'Lago da Pescaria': waterSrc(), Píer: pierSrc(), 'Vara de pescar': rodSrc(), Boia: floatSrc() },
};
process.stdout.write(JSON.stringify(out));
