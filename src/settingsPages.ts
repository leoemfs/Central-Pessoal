/**
 * E22: Configurações por temas, como nos ajustes do celular.
 * A tela abre com a lista de temas; cada tema é uma página própria (#/ajustes/<id>).
 * E58: "Buscar ajuste" leva direto ao ajuste (#/ajustes/<id>/<ajuste>), que já abre aberto na página.
 * E60: sem os atalhos embaixo de cada tema (ficam o valor à direita e a busca).
 */

export type SettingsPageId = 'aparencia' | 'inicio' | 'barras' | 'modulos' | 'notificacoes' | 'inteligencia' | 'conta' | 'seguranca' | 'backup' | 'armazenamento';

export interface SettingsPage {
  id: SettingsPageId;
  label: string;
  /** Nome do ícone (ui.tsx). */
  icon: string;
}

export const SETTINGS_PAGES: SettingsPage[] = [
  { id: 'conta', label: 'Contas e sincronização', icon: 'cloud' },
  { id: 'aparencia', label: 'Aparência', icon: 'palette' },
  { id: 'inicio', label: 'Início', icon: 'grid' },
  { id: 'barras', label: 'Barras e navegação', icon: 'sliders' },
  { id: 'modulos', label: 'Ajustes dos módulos', icon: 'settings' },
  { id: 'notificacoes', label: 'Notificações', icon: 'bell' },
  { id: 'inteligencia', label: 'Inteligência', icon: 'spark' },
  { id: 'seguranca', label: 'Segurança e privacidade', icon: 'lock' },
  { id: 'backup', label: 'Backup', icon: 'download' },
  { id: 'armazenamento', label: 'Armazenamento', icon: 'shield' },
];

/** Grupos da lista (a conta Google fica sozinha no topo, no grupo "Conta"). */
export const SETTINGS_GROUPS: { title: string; pages: SettingsPageId[] }[] = [
  { title: 'Do seu jeito', pages: ['aparencia', 'inicio', 'barras', 'modulos', 'notificacoes', 'inteligencia'] },
  { title: 'Dados', pages: ['seguranca', 'backup', 'armazenamento'] },
];

/** Página aberta pelo endereço (#/ajustes/<sub>); qualquer outra coisa mostra a lista. */
export function settingsPage(sub: string): SettingsPage | null {
  const id = sub.split('/')[0];
  return SETTINGS_PAGES.find((p) => p.id === id) ?? null;
}

/** Ajuste pedido no endereço (#/ajustes/aparencia/destaque → "destaque"). */
export function settingKey(sub: string): string | null {
  return sub.split('/')[1] || null;
}

/**
 * E98 parte 4: módulos com ajustes próprios. Cada um tem um bloco em Ajustes dos módulos e "Ajustes de X" no ⋮ dele
 * (`moduleSettingsAction`, em PageMenu.tsx). Módulo sem ajuste próprio fica de fora: a opção abriria uma tela vazia.
 */
export const MODULE_SETTINGS = { nucleo: 'Corpo e mente', estudos: 'Estudos', tempo: 'Tempo', jornada: 'Jornada' } as const;
export type SettingsModule = keyof typeof MODULE_SETTINGS;

/** Chave do bloco do módulo no endereço (#/ajustes/modulos/de-estudos). `mod-<id>` é a linha dele em Módulos à vista. */
export const moduleBlock = (m: SettingsModule): string => `de-${m}`;
export const moduleSettingsPath = (m: SettingsModule): string => `ajustes/modulos/${moduleBlock(m)}`;
export const moduleSettingsLabel = (m: SettingsModule): string => `Ajustes ${m === 'jornada' ? 'da' : 'de'} ${MODULE_SETTINGS[m]}`;

/** Um ajuste que dá para achar na busca. */
export interface SettingItem {
  page: SettingsPageId;
  key: string;
  label: string;
  /** Outras palavras que a pessoa pode digitar. */
  words?: string;
  /** Só existe no computador. */
  desk?: boolean;
  /** E111: só existe no celular e no tablet (barra de baixo, caminhada). */
  dedo?: boolean;
  /** Módulo dono do ajuste: guardado, o ajuste não aparece na página nem na busca. */
  module?: SettingsModule;
}

export const SETTING_ITEMS: SettingItem[] = [
  { page: 'conta', key: 'conta', label: 'Conta Google e sincronização', words: 'sincronizar google drive nuvem entrar sair aparelhos agenda' },
  { page: 'aparencia', key: 'tema', label: 'Tema', words: 'escuro claro automático noite dia' },
  { page: 'aparencia', key: 'destaque', label: 'Cor de destaque', words: 'cor verde azul roxo botões' },
  { page: 'aparencia', key: 'estilo', label: 'Estilo dos ícones', words: 'clássico flat desenho' },
  { page: 'aparencia', key: 'cores', label: 'Cor dos ícones', words: 'colorido monocromático' },
  { page: 'aparencia', key: 'tamanho', label: 'Tamanho dos ícones', words: 'pequeno médio grande', desk: true },
  { page: 'aparencia', key: 'vidro', label: 'Texturas avançadas', words: 'vidro fosco efeitos transparente transparência embaçado fundo sólido barras menus pílula' },
  { page: 'modulos', key: 'vista', label: 'Módulos à vista', words: 'ocultar esconder guardar guardados mostrar' },
  { page: 'barras', key: 'barra', label: 'Barra de baixo: Fixa ou Dinâmica', words: 'fixa dinâmica dinamica muda igual abas favoritos', dedo: true },
  { page: 'barras', key: 'modulos', label: 'Módulos da barra de baixo', words: 'favoritos espaços atalhos', dedo: true },
  { page: 'barras', key: 'modulo', label: 'Barra do módulo', words: 'ferramentas esquerda direita trocar atalhos finanças agenda diário barra de baixo', dedo: true },
  { page: 'barras', key: 'montar', label: 'Montar o app do seu jeito', words: 'começar escolher de novo' },
  { page: 'inicio', key: 'cartoes', label: 'Widgets do Início', words: 'cartões mostrar ocultar ligar desligar' },
  { page: 'barras', key: 'forma', label: 'Forma da casa e do +', words: 'redondo quase redondo botões', dedo: true },
  { page: 'barras', key: 'volta', label: 'Volta da barra ao fechar o menu', words: 'animação gaveta', dedo: true },
  { page: 'barras', key: 'nomes', label: 'Esconder o nome embaixo dos ícones', words: 'nomes rótulos texto', dedo: true },
  { page: 'barras', key: 'rolagem', label: 'Esconder as barras ao rolar', words: 'rolagem rolar sumir', dedo: true },
  { page: 'barras', key: 'multijanelas', label: 'Multijanelas', words: 'menu janelas recentes telas abertas cartões', dedo: true },
  { page: 'barras', key: 'guias', label: 'Guias', words: 'abas telas abertas topo navegador caminho fechar', desk: true },
  { page: 'modulos', key: 'som', label: 'Som das práticas', module: 'nucleo', words: 'voz áudio sino silêncio meditação respiração alongamento treino falar guiado' },
  { page: 'modulos', key: 'medidas', label: 'Mostrar peso e medidas', module: 'nucleo', words: 'saúde balança medição cintura esconder ocultar' },
  { page: 'modulos', key: 'gps', label: 'Medir a caminhada com GPS', module: 'nucleo', words: 'corrida trote km ritmo distância localização', dedo: true },
  { page: 'modulos', key: 'caminho', label: 'Guardar o caminho da caminhada', module: 'nucleo', words: 'corrida trote gps mapa desenho trajeto', dedo: true },
  { page: 'modulos', key: 'aquecer', label: 'Aquecer antes da caminhada', module: 'nucleo', words: 'corrida trote aquecimento movimentos leves', dedo: true },
  { page: 'modulos', key: 'pomodoro', label: 'Tempos do Pomodoro', module: 'estudos', words: 'foco pausa longa minutos cronômetro estudar' },
  { page: 'modulos', key: 'tempo', label: 'Cidade do Tempo', module: 'tempo', words: 'clima previsão chuva localização cidade temperatura' },
  { page: 'modulos', key: 'jornada', label: 'Modo Jornada', module: 'jornada', words: 'jogo xp personagem' },
  { page: 'modulos', key: 'mod-eventos', label: 'Eventos especiais (módulo Eventos)', words: 'eventos metamorfose convite ano ligar desligar' },
  { page: 'notificacoes', key: 'avisos', label: 'Avisos dos módulos', words: 'avisos widgets sino contas tarefas hábitos compromissos desligar' },
  { page: 'notificacoes', key: 'toques', label: 'Toques do dia', words: 'lembretes sono água diário jornada frase motivação horário' },
  { page: 'notificacoes', key: 'silencio', label: 'Silêncio e máximo por dia', words: 'noite dormir quieto limite toques' },
  { page: 'inteligencia', key: 'observar', label: 'O que o app pode observar', words: 'inteligência aprender percebeu horários humor hábitos desligar privacidade' },
  { page: 'inteligencia', key: 'sugere-rotina', label: 'Sugestões da rotina', words: 'sugerir sugestão rotina horário bloco dia para você desligar' },
  { page: 'inteligencia', key: 'sugere-notas', label: 'Sugestões das notas', words: 'sugerir sugestão nota data compromisso agenda lista de compras desligar' },
  { page: 'inteligencia', key: 'sugere-financas', label: 'Sugestões das finanças', words: 'sugerir sugestão conta fixa repetido limite orçamento categoria gasto desligar' },
  { page: 'inteligencia', key: 'sugere-habitos', label: 'Sugestões dos hábitos', words: 'sugerir sugestão hábito pausar dia da semana esquecido desligar' },
  { page: 'inteligencia', key: 'gostou', label: 'Perguntar se gostei da prática', words: 'gostou perguntas não perguntar mais' },
  { page: 'inteligencia', key: 'esquecer', label: 'Esquecer o que percebeu', words: 'apagar aprendeu zerar recomeçar' },
  { page: 'inicio', key: 'livre', label: 'Dia livre (Chutar o balde)', words: 'chuto convite folga descanso pausa procrastinar cobrança ligar desligar' },
  { page: 'inicio', key: 'ritmo', label: 'Convite do Diário (ritmo)', words: 'diário convite escrever' },
  { page: 'seguranca', key: 'pin', label: 'Pedir PIN para abrir', words: 'senha bloqueio bloquear trancar cadeado código' },
  { page: 'seguranca', key: 'pin-modulos', label: 'Bloquear só alguns módulos', words: 'pin senha bloqueio trancar cadeado' },
  { page: 'backup', key: 'backup', label: 'Exportar e importar backup', words: 'cópia arquivo importar salvar drive google' },
  { page: 'backup', key: 'senha-backup', label: 'Proteger o backup com senha', words: 'proteger arquivo segurança criptografia codificar' },
  { page: 'armazenamento', key: 'apagar', label: 'Excluir todos os dados', words: 'apagar tudo limpar zerar proteção espaço' },
];

const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** Só os ajustes que a página mostra: os de módulo guardado ficam de fora, e o da Jornada só entra depois de desbloqueada. */
export function shownSettings(hidden: string[], journeyUnlocked: boolean, items: SettingItem[] = SETTING_ITEMS): SettingItem[] {
  return items.filter((i) => !i.module || (!hidden.includes(i.module) && (i.module !== 'jornada' || journeyUnlocked)));
}

/** E111: só os ajustes que valem neste aparelho. `desk`: tela larga (computador ou tablet deitado); `pc`: grupo Computador. */
export function settingsHere(desk: boolean, pc: boolean, items: SettingItem[] = SETTING_ITEMS): SettingItem[] {
  return items.filter((i) => (desk || !i.desk) && (!pc || !i.dedo));
}

/** Busca de ajustes: sem acento e sem maiúscula; todas as palavras digitadas precisam aparecer. */
export function searchSettings(q: string, items: SettingItem[] = SETTING_ITEMS): SettingItem[] {
  const terms = plain(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return items.filter((i) => {
    const page = SETTINGS_PAGES.find((p) => p.id === i.page)?.label ?? '';
    const hay = plain(`${i.label} ${i.words ?? ''} ${page}`);
    // O nome do módulo só vale inteiro: "corpo" acha os de Corpo e mente, mas "cor" continua sendo só cor.
    const mod = i.module ? plain(MODULE_SETTINGS[i.module]).split(' ') : [];
    return terms.every((t) => hay.includes(t) || mod.includes(t));
  });
}

const THEME_NAMES = { dark: 'Escuro', light: 'Claro', system: 'Automático' } as const;

/** Nome do tema: "Escuro", "Claro" ou "Automático". */
export function themeName(theme: keyof typeof THEME_NAMES): string {
  return THEME_NAMES[theme] ?? 'Escuro';
}

/** Resumo da Aparência: "Escuro · cor padrão". */
export function appearanceSummary(theme: keyof typeof THEME_NAMES, accentName: string | null): string {
  return `${themeName(theme)} · ${accentName ?? 'cor padrão'}`;
}
