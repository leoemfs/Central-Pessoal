/**
 * Catálogo da Jornada: equipamentos, pets e moradas, com raridade e como obter.
 * Tudo aqui é dado fixo; as regras (quem pode ter o quê) ficam em rules.ts e os desenhos, em imagens.ts
 * (separados para o Início não carregar a arte toda).
 */
export type AttrCode = 'FOR' | 'AGI' | 'INT' | 'RES' | 'SAB' | 'DIS';
export const ATTR_CODES: AttrCode[] = ['FOR', 'AGI', 'INT', 'RES', 'SAB', 'DIS'];
export type Attrs = Record<AttrCode, number>;

export type Rarity = 'comum' | 'raro' | 'epico' | 'mistico';
export const RARITY: Record<Rarity, { label: string; color: string }> = {
  comum: { label: 'Comum', color: '#a1a1aa' },
  raro: { label: 'Raro', color: '#60a5fa' },
  epico: { label: 'Épico', color: '#c084fc' },
  mistico: { label: 'Místico', color: '#fde047' },
};

export type Slot = 'elmo' | 'armadura' | 'botas' | 'arma' | 'anel' | 'colar' | 'magico';
export const SLOT_LIST: Slot[] = ['elmo', 'armadura', 'botas', 'arma', 'anel', 'colar', 'magico'];
export const SLOT_NAMES: Record<Slot, string> = { elmo: 'Elmo', armadura: 'Roupa', botas: 'Botas', arma: 'Arma', anel: 'Anel', colar: 'Colar', magico: 'Mágico' };

/** Regiões da campanha (itens que só existem lá). */
export const REGION_NAMES: Record<string, string> = {
  floresta: 'Floresta da Rotina',
  mercado: 'Mercado de Ouro',
  pantano: 'Pântano das Tentações',
  torre: 'Torre do Saber',
  montanha: 'Montanha da Disciplina',
  castelo: 'Castelo do Caos',
  arena: 'Arena de Ferro',
  jardim: 'Jardim da Calma',
};

export interface Item {
  id: string;
  slot: Slot;
  name: string;
  rarity: Rarity;
  /** Arma: espada, cajado ou arco. */
  weapon?: 'espada' | 'cajado' | 'arco';
  /** Já vem com o personagem. */
  starter?: boolean;
  /** Preço na loja, em ouro. */
  price?: number;
  /** Pode sair em baús. */
  chest?: boolean;
  /** Liberado de graça quando o atributo chega ao valor (alternativa ao baú). */
  attrUnlock?: Partial<Attrs>;
  /** Místico: requisitos da forja. */
  req?: Partial<Attrs>;
  /** Místico: requisito extra (Pena da fênix). */
  extra?: { cleanAfterSlip: number };
  /** Místico: custo em cristais. */
  crystals?: number;
  /** Atributo cujo XP ganha +10%. */
  boosts?: AttrCode;
  /** Só existe na campanha (região). */
  campaign?: string;
  effect?: string;
}

/** Os 49 itens (nomes, raridades, preços e liberações vieram da "Prévia da Jornada"). O desenho de cada um fica em imagens.ts. */
export const ITEMS: Item[] = [
  { id: 'capuz', slot: 'elmo', name: 'Capuz de couro', rarity: 'comum', price: 150 },
  { id: 'elmo', slot: 'elmo', name: 'Elmo de ferro', rarity: 'raro', price: 600 },
  { id: 'chapeu', slot: 'elmo', name: 'Chapéu de mago', rarity: 'epico', attrUnlock: { INT: 50 }, chest: true },
  { id: 'coroa', slot: 'elmo', name: 'Coroa de cristal', rarity: 'mistico', req: { DIS: 100 }, crystals: 3, effect: '+1 cristal por mês com todas as contas pagas no prazo.' },
  { id: 'aprendiz', slot: 'armadura', name: 'Túnica de aprendiz', rarity: 'comum', starter: true },
  { id: 'gibao', slot: 'armadura', name: 'Gibão de couro', rarity: 'comum', price: 200 },
  { id: 'malha', slot: 'armadura', name: 'Cota de malha', rarity: 'raro', price: 700 },
  { id: 'manto', slot: 'armadura', name: 'Manto arcano', rarity: 'raro', attrUnlock: { SAB: 50 }, chest: true },
  { id: 'placas', slot: 'armadura', name: 'Armadura de placas', rarity: 'epico', attrUnlock: { FOR: 80 }, chest: true },
  { id: 'cristal', slot: 'armadura', name: 'Armadura de cristal', rarity: 'mistico', req: { RES: 150 }, crystals: 5, effect: 'Uma vez por semana, um dia perdido não quebra a sequência da Jornada.' },
  { id: 'sapatos', slot: 'botas', name: 'Sapatos simples', rarity: 'comum', starter: true },
  { id: 'couro', slot: 'botas', name: 'Botas de couro', rarity: 'comum', price: 120 },
  { id: 'ferro', slot: 'botas', name: 'Botas de ferro', rarity: 'raro', price: 500 },
  { id: 'aladas', slot: 'botas', name: 'Botas aladas', rarity: 'mistico', req: { AGI: 100 }, crystals: 3, effect: 'O pet acompanha mais rápido e as caminhadas dão +10% de XP.' },
  { id: 'madeira', slot: 'arma', name: 'Espada de madeira', rarity: 'comum', weapon: 'espada', starter: true },
  { id: 'espada', slot: 'arma', name: 'Espada de ferro', rarity: 'raro', weapon: 'espada', price: 650 },
  { id: 'rubi', slot: 'arma', name: 'Lâmina rubi', rarity: 'epico', weapon: 'espada', attrUnlock: { FOR: 100 }, chest: true },
  { id: 'aurora', slot: 'arma', name: 'Espada da aurora', rarity: 'mistico', weapon: 'espada', req: { FOR: 150, DIS: 60 }, crystals: 5, effect: 'Subir de nível dá um baú raro extra.' },
  { id: 'galho', slot: 'arma', name: 'Cajado de galho', rarity: 'comum', weapon: 'cajado', price: 150 },
  { id: 'cajado', slot: 'arma', name: 'Cajado de cristal', rarity: 'raro', weapon: 'cajado', price: 650 },
  { id: 'estelar', slot: 'arma', name: 'Cajado estelar', rarity: 'mistico', weapon: 'cajado', req: { INT: 150, SAB: 60 }, crystals: 5, effect: 'Cada página/estudo registrado dá +1 ouro extra.' },
  { id: 'pena', slot: 'magico', name: 'Pena do vento', rarity: 'raro', attrUnlock: { AGI: 40 }, chest: true, boosts: 'AGI', effect: '+10% XP em hábitos de Agilidade.' },
  { id: 'bracelete', slot: 'anel', name: 'Bracelete do titã', rarity: 'raro', attrUnlock: { FOR: 40 }, chest: true, boosts: 'FOR', effect: '+10% XP em hábitos de Força.' },
  { id: 'grimorio', slot: 'magico', name: 'Grimório', rarity: 'raro', attrUnlock: { INT: 40 }, chest: true, boosts: 'INT', effect: '+10% XP em hábitos de Inteligência.' },
  { id: 'gota', slot: 'colar', name: 'Amuleto da gota', rarity: 'raro', attrUnlock: { RES: 40 }, chest: true, boosts: 'RES', effect: '+10% XP em hábitos de Resistência.' },
  { id: 'lanterna', slot: 'magico', name: 'Lanterna da sabedoria', rarity: 'raro', attrUnlock: { SAB: 40 }, chest: true, boosts: 'SAB', effect: '+10% XP em hábitos de Sabedoria.' },
  { id: 'ampulheta', slot: 'magico', name: 'Ampulheta', rarity: 'raro', attrUnlock: { DIS: 40 }, chest: true, boosts: 'DIS', effect: '+10% XP em hábitos de Disciplina.' },
  { id: 'coracao', slot: 'colar', name: 'Coração de cristal', rarity: 'mistico', req: { RES: 100, DIS: 100 }, crystals: 4, effect: 'Recaída não zera o progresso do baú de cristal.' },
  { id: 'olho', slot: 'magico', name: 'Olho do oráculo', rarity: 'mistico', req: { SAB: 100, INT: 100 }, crystals: 4, effect: 'Cada revisão semanal dá +1 cristal.' },
  { id: 'penaFenix', slot: 'magico', name: 'Pena da fênix', rarity: 'mistico', req: { AGI: 80 }, extra: { cleanAfterSlip: 30 }, crystals: 4, effect: 'Depois de uma recaída, os 7 dias seguintes valem XP em dobro.' },
  { id: 'polar', slot: 'magico', name: 'Estrela polar', rarity: 'mistico', req: { FOR: 60, AGI: 60, INT: 60, RES: 60, SAB: 60, DIS: 60 }, crystals: 6, effect: '+10% de XP e ouro em tudo. O céu ganha uma constelação.' },
  { id: 'mantoFloresta', slot: 'armadura', name: 'Manto da floresta', rarity: 'epico', campaign: 'floresta', effect: 'Só existe na campanha. Quem vestiu enfrentou o Lobo da Preguiça.' },
  { id: 'braceleteMercador', slot: 'anel', name: 'Bracelete do mercador', rarity: 'epico', campaign: 'mercado', effect: '+5% de ouro em tudo.' },
  { id: 'botasPantano', slot: 'botas', name: 'Botas do pântano', rarity: 'epico', campaign: 'pantano', effect: 'Só existe na campanha. Atravessaram o Pântano das Tentações.' },
  { id: 'cajadoSaber', slot: 'arma', name: 'Cajado do saber', rarity: 'epico', weapon: 'cajado', campaign: 'torre', effect: '+10% de XP em leitura e estudo.' },
  { id: 'armaduraMontanha', slot: 'armadura', name: 'Armadura da montanha', rarity: 'epico', campaign: 'montanha', effect: 'Só existe na campanha. Forjada por Tork no topo da montanha.' },
  { id: 'laminaOrdem', slot: 'arma', name: 'Lâmina da ordem', rarity: 'mistico', weapon: 'espada', campaign: 'castelo', effect: 'Venceu o Senhor do Caos. +10% de XP e ouro em tudo.' },
  { id: 'armaduraArena', slot: 'armadura', name: 'Armadura da arena', rarity: 'epico', campaign: 'arena', effect: 'Só existe na campanha. Ganha quem tira o Ogro do Sofá.' },
  { id: 'lanternaCalma', slot: 'magico', name: 'Lanterna da calma', rarity: 'epico', campaign: 'jardim', effect: '+10% de XP em meditação e diário.' },
  { id: 'perola', slot: 'colar', name: 'Colar de pérola', rarity: 'raro', price: 500, effect: '+10% de ouro nos dias com todas as missões feitas.' },
  { id: 'denteLobo', slot: 'colar', name: 'Colar de dente de lobo', rarity: 'epico', attrUnlock: { FOR: 60 }, chest: true, boosts: 'FOR', effect: '+10% de XP em hábitos de Força.' },
  { id: 'anelFerro', slot: 'anel', name: 'Anel de ferro', rarity: 'comum', price: 120, effect: 'Simples e firme. O primeiro anel de muita gente.' },
  { id: 'anelFoco', slot: 'anel', name: 'Anel do foco', rarity: 'raro', attrUnlock: { INT: 60 }, chest: true, boosts: 'INT', effect: '+10% de XP em hábitos de Inteligência.' },
  { id: 'anelAurora', slot: 'anel', name: 'Anel da aurora', rarity: 'mistico', req: { DIS: 120, INT: 80 }, crystals: 5, effect: 'O primeiro presente do dia vale o dobro.' },
  { id: 'grimorioEstrelas', slot: 'magico', name: 'Grimório das estrelas', rarity: 'mistico', req: { INT: 150, SAB: 100 }, crystals: 6, effect: 'Cada registro no diário acende uma estrela extra no céu.' },
  { id: 'arcoCurto', slot: 'arma', name: 'Arco curto', rarity: 'comum', weapon: 'arco', price: 150 },
  { id: 'arcoLongo', slot: 'arma', name: 'Arco longo de teixo', rarity: 'raro', weapon: 'arco', price: 650 },
  { id: 'arcoElfico', slot: 'arma', name: 'Arco élfico', rarity: 'epico', weapon: 'arco', attrUnlock: { AGI: 80 }, chest: true },
  { id: 'arcoVento', slot: 'arma', name: 'Arco do vento', rarity: 'mistico', weapon: 'arco', req: { AGI: 150, RES: 60 }, crystals: 5, effect: 'As flechas voltam sozinhas: +1 ouro em cada missão de Agilidade.' },
];

/** Espaços que abrem mais tarde: o segundo anel no nível 20. */
export const RING2_LEVEL = 20;

export interface Pet {
  id: string;
  name: string;
  rarity: Rarity;
  level: number;
  attrUnlock?: Partial<Attrs>;
}
export const PETS: Pet[] = [
  // Gato e cão: um vem na chegada; o outro chega no nível 7 (F.3).
  { id: 'gato', name: 'Gatinho', rarity: 'comum', level: 7 },
  { id: 'cao', name: 'Cãozinho', rarity: 'comum', level: 7 },
  // Os outros chegam por conquistas (regras em rules.ts, PET_GOALS).
  { id: 'coelho', name: 'Coelho', rarity: 'raro', level: 1 },
  { id: 'coruja', name: 'Coruja', rarity: 'raro', level: 1 },
  { id: 'beijaflor', name: 'Beija-flor', rarity: 'raro', level: 1 },
  { id: 'esquilo', name: 'Esquilo', rarity: 'raro', level: 1 },
  { id: 'tartaruga', name: 'Tartaruga', rarity: 'raro', level: 1 },
  { id: 'raposa', name: 'Raposa', rarity: 'raro', level: 1 },
  { id: 'cavalo', name: 'Cavalinho', rarity: 'raro', level: 12, attrUnlock: { AGI: 50 } },
  { id: 'lobo', name: 'Lobo filhote', rarity: 'epico', level: 15 },
  { id: 'sapinho', name: 'Sapinho do pântano', rarity: 'epico', level: 1 },
  { id: 'golem', name: 'Golem de pedra', rarity: 'epico', level: 1 },
  { id: 'fenix', name: 'Fênix filhote', rarity: 'epico', level: 1 },
  { id: 'dragao', name: 'Dragãozinho', rarity: 'mistico', level: 50 },
  { id: 'grifo', name: 'Grifo', rarity: 'mistico', level: 1 },
  { id: 'unicornio', name: 'Unicórnio', rarity: 'mistico', level: 1, attrUnlock: { FOR: 100, AGI: 100, INT: 100, RES: 100, SAB: 100, DIS: 100 } },
];

export interface Home {
  id: string;
  name: string;
  rarity: Rarity;
  level: number;
  price?: number;
  attrUnlock?: Partial<Attrs>;
}
export const HOMES: Home[] = [
  { id: 'cabana', name: 'Barraca de viajante', rarity: 'comum', level: 1 },
  { id: 'casinha', name: 'Casinha', rarity: 'comum', level: 5 },
  { id: 'pedra', name: 'Casa de pedra', rarity: 'raro', level: 15, price: 600 },
  { id: 'torre', name: 'Torre do mago', rarity: 'epico', level: 25, attrUnlock: { INT: 100 } },
  { id: 'castelinho', name: 'Castelinho', rarity: 'epico', level: 30, price: 2000 },
  { id: 'castelo', name: 'Castelo', rarity: 'mistico', level: 50, attrUnlock: { FOR: 100, AGI: 100, INT: 100, RES: 100, SAB: 100, DIS: 100 } },
];

// ---------- Móveis da sala (N2.23) ----------

/** Os 9 lugares da sala, na ordem do painel. */
export type RoomPlace = 'estante' | 'lareira' | 'parede' | 'prateleira' | 'canto' | 'assento' | 'tapete' | 'mesa' | 'teto';
export const ROOM_PLACES: { id: RoomPlace; label: string }[] = [
  { id: 'estante', label: 'Estante' },
  { id: 'lareira', label: 'Lareira' },
  { id: 'parede', label: 'Parede' },
  { id: 'prateleira', label: 'Prateleira' },
  { id: 'canto', label: 'Canto' },
  { id: 'assento', label: 'Assento' },
  { id: 'tapete', label: 'Tapete' },
  { id: 'mesa', label: 'Mesa' },
  { id: 'teto', label: 'Teto' },
];
/** Móvel: só aparência, sem bônus. Comprado com ouro na Loja, vale para todas as casas. O id não pode repetir o de item, pet ou casa. */
export interface Furniture {
  id: string;
  place: RoomPlace;
  name: string;
  rarity: Rarity;
  price: number;
}
export const FURNITURE: Furniture[] = [
  { id: 'estante', place: 'estante', name: 'Estante de livros', rarity: 'raro', price: 500 },
  { id: 'lareira', place: 'lareira', name: 'Lareira de pedra', rarity: 'epico', price: 1000 },
  { id: 'quadro', place: 'parede', name: 'Quadro da montanha', rarity: 'comum', price: 130 },
  { id: 'trofeus', place: 'prateleira', name: 'Prateleira de troféus', rarity: 'epico', price: 800 },
  { id: 'cavaleiro', place: 'canto', name: 'Armadura de pé', rarity: 'raro', price: 700 },
  { id: 'relogio', place: 'canto', name: 'Relógio de pé', rarity: 'raro', price: 600 },
  { id: 'poltrona', place: 'assento', name: 'Poltrona verde', rarity: 'raro', price: 400 },
  { id: 'planta', place: 'assento', name: 'Planta', rarity: 'comum', price: 150 },
  { id: 'cama', place: 'assento', name: 'Cama estrelada', rarity: 'raro', price: 450 },
  { id: 'tapete', place: 'tapete', name: 'Tapete verde', rarity: 'comum', price: 100 },
  { id: 'mesinha', place: 'mesa', name: 'Mesinha', rarity: 'comum', price: 120 },
  { id: 'lustre', place: 'teto', name: 'Lustre de velas', rarity: 'epico', price: 900 },
];
export const furnitureById = (id: string) => FURNITURE.find((f) => f.id === id);
export const placeLabel = (p: RoomPlace) => ROOM_PLACES.find((x) => x.id === p)!.label;

export const STARTER_ITEMS = ITEMS.filter((i) => i.starter).map((i) => i.id);
export const itemById = (id: string) => ITEMS.find((i) => i.id === id);

// ---------- Cena e personagem ----------

export type SkyPhase = 'manha' | 'tarde' | 'noite' | 'chuva';

export interface AvatarLook {
  gender: 'f' | 'm';
  skin: string;
  hair: string;
}
export interface Outfit {
  elmo?: string | null;
  armadura?: string | null;
  botas?: string | null;
  arma?: string | null;
  colar?: string | null;
}
