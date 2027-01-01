import type { WeatherSettings } from './tempo.ts';
import type { JourneyState } from './jornada/rules.ts';
// ---------- Organização ----------

export type Priority = 'baixa' | 'media' | 'alta';

export interface Task {
  id: string;
  title: string;
  notes: string;
  /** AAAA-MM-DD, ou null sem prazo. */
  due: string | null;
  priority: Priority;
  tag: string;
  done: boolean;
  createdAt: string;
  doneAt: string | null;
  /** 🔔 Me lembrar (N3): aviso no Google Agenda às 9h do prazo. Ausente = desligado. */
  remind?: boolean;
  /** N21B.1: criada por um bloco da rotina ("rotinas/<dia>/<bloco>/<n>"). Feita aqui = bloco feito lá. */
  origin?: string;
  /** N18: menor passo para começar (Destravar). Ausente = não escolhido. */
  step?: string;
  /** I7: de onde veio ("nota/<id>", "diario/<id>", "combinado/<reunião>/<id>"; `veioDe.ts`). Ausente = criada direto. */
  from?: string;
  /** 4C: faz parte deste objetivo grande (id em `bigGoals`). Só liga: não muda o % dele. Ausente = nenhum. */
  goalId?: string;
  /** M77: a repetição (`repeteTarefa.ts`). Ausente = nunca repetiu; null = parou de repetir (para a junção de aparelhos não trazer de volta). */
  repeat?: TaskRepeat | null;
}

/** M77: tarefa que se repete. Cada tarefa leva a regra; concluída, passa para a próxima. */
export interface TaskRepeat {
  /** O mesmo em todas as tarefas desta repetição. */
  serie: string;
  freq: RepeatFreq;
  /** Primeiro dia (AAAA-MM-DD); define o dia da semana, do mês ou do ano. */
  start: string;
  /** Último dia possível; null = nunca termina. */
  until: string | null;
  /** O dia desta tarefa na repetição (continua o mesmo se só o prazo dela mudar). */
  day: string;
  /** Id da próxima, já criada; null = ainda não. */
  next: string | null;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  /** HH:MM ou vazio para "dia todo". */
  time: string;
  location: string;
  description: string;
  /** 🔔 Me lembrar (N3): com aviso no Google Agenda (30 min antes; sem hora, às 9h). Ausente = ligado. */
  remind?: boolean;
  /** Criado por outro módulo e mantido por ele (ex.: "carreira/abrir-m-<id>"): tocar abre a origem. */
  origin?: string;
  /** Pessoas do compromisso (N17.7): ids de `people`. Ausente ou vazio = sem pessoas. */
  people?: string[];
  /** I7: de onde veio (igual ao da tarefa). */
  from?: string;
  /** M5: dia de uma repetição: id em `eventSeries`. Ausente = não repete. */
  serie?: string;
  /** M5: o dia original na repetição (continua o mesmo se só este dia mudar de data). */
  serieDay?: string;
  /** M5: mudado sozinho ("só este dia"): as mudanças nos próximos não mexem nele. */
  solo?: boolean;
}

/** M5: de quanto em quanto tempo o compromisso se repete. */
export type RepeatFreq = 'semana' | 'mes' | 'ano';

/** M5: a regra de um compromisso que se repete; cada dia é um `CalendarEvent` (`repete.ts`). */
export interface EventSeries {
  id: string;
  freq: RepeatFreq;
  /** Primeiro dia (AAAA-MM-DD); define o dia da semana, do mês ou do ano. */
  start: string;
  /** Último dia possível; null = nunca termina. */
  until: string | null;
  /** Dias excluídos sozinhos. */
  skip: string[];
  title: string;
  time: string;
  location: string;
  description: string;
  remind: boolean;
  people: string[];
  /** I7: de onde veio (cada dia leva junto). */
  from?: string;
}

/** ritual = rotina já incorporada · construir = hábito novo · abandonar = hábito a deixar. */
export type HabitKind = 'ritual' | 'construir' | 'abandonar';
export type DayPeriod = 'manha' | 'tarde' | 'noite' | 'livre';

export interface Habit {
  id: string;
  name: string;
  color: string;
  kind: HabitKind;
  /** Dias (AAAA-MM-DD) cumpridos (ritual/construir). */
  checks: string[];
  /** Dias da semana programados: 0 = domingo … 6 = sábado. */
  days: number[];
  period: DayPeriod;
  /** Horário fixo (HH:MM), opcional — ex.: dormir às 23:00. */
  time: string;
  /** Gatilho: "Depois de …" (empilhamento de hábitos). */
  cue: string;
  /** Construir: dias cumpridos para considerar que virou ritual. */
  target: number;
  /** Abandonar: dias em que houve recaída. */
  slips: string[];
  /** Abandonar: desde quando está sem (AAAA-MM-DD). */
  startDate: string;
  /** Meta diária com quantidade (ex.: 2000 ml). null = só marcar feito. */
  goal: number | null;
  /** Unidade da meta (ml, páginas, minutos…). */
  unit: string;
  /** Quanto soma cada toque no "+". */
  step: number;
  /** Quantidade registrada por dia (AAAA-MM-DD → valor). */
  amounts: Record<string, number>;
  /** Atributos que este hábito treina (FOR, AGI, INT, RES, SAB, DIS) — usados pela Jornada. */
  attrs: string[];
  /**
   * Prática do Núcleo ligada a este hábito (ex.: "meditacao", "alongamento:lombar", "treino").
   * Ao concluir a prática, o hábito é marcado sozinho. Vazio = sem ligação.
   */
  link: string;
  createdAt: string;
  /** Períodos pausados (AAAA-MM-DD, de/até inclusive; o último pode estar em aberto: to = null). */
  pauses: { from: string; to: string | null }[];
  /** Data (AAAA-MM-DD) em que foi arquivado; null = ativo. O histórico fica. */
  archivedAt: string | null;
  /** M76: períodos no automático (de/até inclusive; o último pode estar em aberto). Nesses dias o ritual conta como feito, sem marcar. */
  auto: { from: string; to: string | null }[];
  /** M76: conferência semanal ("ainda está firme?"), uma resposta por semana (`week` = segunda-feira; `at` = dia da resposta). */
  autoChecks: { week: string; answer: RitualAnswer; at: string }[];
  /** M53.3: dia da semana acrescentado depois (0 a 6 → AAAA-MM-DD). Antes disso, o app não conta aquele dia como falta. */
  daysFrom?: Record<string, string>;
}

/** M76: resposta da conferência semanal de um ritual no automático. */
export type RitualAnswer = 'firme' | 'falhei' | 'perdi';

export type NoteKind = 'nota' | 'ideia';
export type IdeaStatus = 'nova' | 'pensando' | 'guardada';
/** M17 parte 2: no que a nota ou ideia se transformou. */
export type BecomeKind = 'tarefa' | 'compromisso' | 'notebook' | 'lista' | 'meta';

export interface Note {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  updatedAt: string;
  /** M17: nota comum ou ideia (Banco de ideias). */
  kind: NoteKind;
  /** M92: etiquetas da nota ou ideia (de settings.noteTags). Mude sempre com `withTags`/`putTag` (`noteTags.ts`). */
  tags: string[];
  /** Cópia da primeira etiqueta, só para aparelhos com o app de antes do M92; '' = sem. */
  category: string;
  /** Situação da ideia (nas notas fica 'nova' e não aparece). */
  status: IdeaStatus;
  /** Está em Arquivados. */
  archived: boolean;
  /** No que virou ("Transformar em"); null = nada. */
  became: { kind: BecomeKind; id: string } | null;
  /** M51: cor da nota (id de NOTE_COLORS); '' = sem cor. */
  color: string;
  /** M51: nota com caixinhas (cada linha é um item; marcado começa com "[x] "). */
  checklist: boolean;
  /** M52: lembrar mais tarde ("AAAA-MM-DDTHH:MM"; '' = sem). O aviso é o compromisso `nr-<id>` da Agenda. */
  remindAt: string;
  /** E82: formatação do texto (negrito, listas…); `content` segue como texto simples. null = sem. */
  doc: RichNode | null;
  /** M56.1: áudio da nota (hoje, um por nota). */
  audios?: AudioRef[];
  /** M84: lugar na lista (número maior = mais em cima). Nasce com a hora da criação; arrastar troca os números entre si. */
  order: number;
}

/** Foto guardada à parte (N9.3): o arquivo fica no aparelho e no Drive; aqui só a referência. */
export interface Photo {
  id: string;
  /** Tipo do arquivo (ex.: image/jpeg). */
  type: string;
  /** Largura e altura (px), para reservar o espaço antes de carregar. */
  w: number;
  h: number;
}

/** Anexo (N9.3b): PDF ou imagem guardado como as fotos (aparelho e Drive); aqui só a referência. */
export interface FileRef {
  id: string;
  name: string;
  /** application/pdf ou image/jpeg. */
  type: string;
  /** Tamanho em bytes. */
  size: number;
}

/** M56.1: áudio gravado no app, guardado como as fotos (aparelho e Drive); aqui só a referência. */
export interface AudioRef {
  id: string;
  /** Nome (nas páginas de notebook); nas notas e no Diário fica ''. */
  name: string;
  /** Tipo do arquivo (ex.: audio/webm). */
  type: string;
  /** Tamanho em bytes. */
  size: number;
  /** Duração em segundos. */
  secs: number;
  /** Desenho da voz: até 40 alturas de 0 a 100. */
  wave: number[];
}

export interface JournalEntry {
  id: string;
  /** Data e hora do registro (ISO). Preenchida automaticamente. */
  createdAt: string;
  title: string;
  summary: string;
  content: string;
  /** Etiqueta opcional (ex.: "Pessoal"). */
  tag: string;
  /** Fotos do registro (N9.3). */
  photos: Photo[];
  /** M56.1: áudio do registro (hoje, um por registro). */
  audios?: AudioRef[];
  /** M44: pergunta do dia respondida ('' = escrito livre). */
  prompt?: string;
  /** M51: cor do registro (id de NOTE_COLORS); '' = sem cor. */
  color?: string;
  /** N17.5b: com quem foi o dia (ids de Pessoas). */
  people?: string[];
  /** E82: formatação da descrição; `content` segue como texto simples. null = sem. */
  doc?: RichNode | null;
  updatedAt: string;
}

// ---------- Finanças ----------

export type PaymentMethod = 'pix' | 'debito' | 'dinheiro' | 'boleto' | 'cartao' | 'vale';

/** avulsa = uma vez · fixa = todo mês, sem fim · parcelada = N vezes. */
export type ExpenseKind = 'avulsa' | 'fixa' | 'parcelada';

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface CreditCard {
  id: string;
  name: string;
  closingDay: number;
  dueDay: number;
  limit: number | null;
  color: string;
  /** Faturas pagas: mês da fatura (AAAA-MM) → data do pagamento. */
  paidInvoices: Record<string, string>;
  /** M59 c: mês da fatura (AAAA-MM) → conta que pagou (sai do saldo dela). */
  invoiceAccounts?: Record<string, string>;
  /** C23: mês da fatura (AAAA-MM) → quanto já foi pago. Sem valor (faturas antigas): o que foi comprado até o dia do pagamento. */
  paidAmounts?: Record<string, number>;
  createdAt: string;
}

/** M59: conta com saldo (banco, conta digital ou dinheiro vivo). Saldo = informado + entradas − saídas desde `startDate`. */
export interface BankAccount {
  id: string;
  name: string;
  color: string;
  /** banco = conta corrente ou digital (débito, Pix, boleto) · dinheiro = carteira. */
  kind: 'banco' | 'dinheiro';
  /** Saldo livre (fora das caixinhas) no dia do cadastro, mais os ajustes feitos depois. */
  startBalance: number;
  startDate: string;
  createdAt: string;
}

/** M59: dinheiro que passou de uma conta para outra (não é despesa nem receita). */
export interface AccountTransfer {
  id: string;
  fromId: string;
  toId: string;
  amount: number;
  date: string;
  note: string;
  createdAt: string;
}

/** Cartão de benefício (VR, VA): tem saldo e recarga, sem fatura. */
export interface VoucherCard {
  id: string;
  name: string;
  color: string;
  /** Recarga mensal: valor e dia em que cai. null = sem recarga automática. */
  recharge: { amount: number; day: number } | null;
  /** Saldo no dia do cadastro (ou do último ajuste). */
  startBalance: number;
  startDate: string;
  /** Meses (AAAA-MM) cuja recarga já foi lançada — para não lançar de novo se a receita for apagada. */
  recharged: string[];
  createdAt: string;
}

export interface Expense {
  id: string;
  kind: ExpenseKind;
  seriesId: string | null;
  /** Posição na série (1, 2, 3…). */
  installment: number | null;
  /** Total de parcelas (só parceladas). */
  installments: number | null;
  description: string;
  categoryId: string;
  amount: number;
  method: PaymentMethod;
  cardId: string | null;
  /** Vencimento. No cartão, é o vencimento da fatura. */
  dueDate: string;
  /** Data da compra (só cartão). */
  purchaseDate: string | null;
  /** Fatura (AAAA-MM) em que a compra entra (só cartão). */
  invoiceMonth: string | null;
  /** Data em que foi paga (fora do cartão). */
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** Pago com vale (VR/VA): id do cartão de benefício. */
  voucherId?: string | null;
  /** E6: lista de compras de onde a despesa veio (Listas › Compras). */
  listId?: string | null;
  /** M59: conta de onde o dinheiro sai (débito, Pix, boleto, dinheiro). */
  accountId?: string | null;
}

/** Modelo de uma conta fixa ou compra parcelada; as ocorrências são `Expense`. */
export interface ExpenseSeries {
  id: string;
  kind: 'fixa' | 'parcelada';
  description: string;
  categoryId: string;
  /** Valor previsto de cada ocorrência. */
  amount: number;
  method: PaymentMethod;
  cardId: string | null;
  /** 1º vencimento (ou 1ª data de compra, no cartão). */
  startDate: string;
  /** Parcelada: total. Fixa: null enquanto ativa; ao encerrar, quantas ocorrências existem. */
  count: number | null;
  /** Quantas ocorrências já foram geradas. */
  generated: number;
  /** Cartão: fatura (AAAA-MM) escolhida para a 1ª ocorrência (M8). Sem valor, a calculada pela data. */
  invoiceMonth?: string | null;
  /** M59: conta de onde sai cada ocorrência. */
  accountId?: string | null;
  createdAt: string;
}

export type Theme = 'dark' | 'light' | 'system';

// ---------- Receitas ----------

export interface Income {
  id: string;
  /** Receita recorrente (ex.: salário mensal): id da série. */
  seriesId: string | null;
  /** Posição na série (1, 2, 3…). */
  installment: number | null;
  description: string;
  /** Fonte (ex.: Salário, Freelance) — lista `incomeSources`. */
  sourceId: string;
  amount: number;
  /** Data prevista da entrada (AAAA-MM-DD). */
  date: string;
  /** Data em que o dinheiro entrou; null = ainda previsto. */
  receivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** Recarga de vale (VR/VA): id do cartão de benefício. */
  voucherId?: string | null;
  /** M59: conta em que o dinheiro cai. */
  accountId?: string | null;
}

/** Modelo de uma receita mensal; as ocorrências são `Income`. */
export interface IncomeSeries {
  id: string;
  description: string;
  sourceId: string;
  /** Valor previsto de cada mês. */
  amount: number;
  startDate: string;
  /** null enquanto ativa; ao encerrar, quantas ocorrências existem. */
  count: number | null;
  generated: number;
  /** M59: conta em que cada mês cai. */
  accountId?: string | null;
  createdAt: string;
}

/** E69: o que foi feito na central de avisos. */
export interface NoticeState {
  dismissed: Record<string, string>;
  snoozed: Record<string, string>;
  tipSeen: boolean;
  /** E69 parte 2: Aviso · Widget · Desligado do que pode ser os dois (sem nada = aviso). */
  modes: Record<string, 'aviso' | 'widget' | 'ambos' | 'off'>;
  /** E69 parte 2: o widget Agenda mostra a semana ou o mês. */
  agendaView: 'semana' | 'mes';
  /** N14: Toques do dia (lembretes leves de prática). */
  toques: ToquesSettings;
}

/** `pessoas` (N17.4): convite para mandar mensagem a alguém depois de uma sessão longa no app. */
/** N20A: id do texto → data em que foi salvo ou lido ('' = a pessoa desmarcou). */
export interface CrescerState {
  saved: Record<string, string>;
  read: Record<string, string>;
  /** N20C: dia → id do texto do dia lido naquele dia ('' = desmarcado). Vale SAB na Jornada, uma vez por dia. */
  days: Record<string, string>;
}

export type ToqueId = 'sono' | 'agua' | 'diario' | 'jornada' | 'frase' | 'pessoas' | 'crescer' | 'refeicao' | 'planosono';

/** N14 parte 2: "Tornar lembrete". */
export interface ToqueReminder {
  text: string;
  /** "Só hoje": o dia em que vale; null = repete nos `days`. */
  date: string | null;
  /** Dias da semana em que repete (0 = domingo). */
  days: number[];
  /** Horários (HH:MM), em ordem. */
  times: string[];
  /** Avisa também pelo Google Agenda. */
  google: boolean;
}

export interface ToquesSettings {
  /** Ligado e horário de cada toque ('' = ao abrir o app). */
  /** `more`: outros horários do mesmo dia (só a água usa, 13/12). */
  /** `remind` (N14 parte 2): o toque virou lembrete; enquanto vale, o toque segue o texto, os dias e os horários dele. */
  items: Record<ToqueId, { on: boolean; time: string; more?: string[]; remind?: ToqueReminder }>;
  /** No máximo quantos toques por dia. */
  max: number;
  /** Silêncio: nada aparece entre essas horas. */
  quiet: { on: boolean; from: string; to: string };
  /** O grupo Toques do dia começa recolhido no sino. */
  collapsed: boolean;
}

export interface Settings {
  theme: Theme;
  /** Cor de destaque escolhida (id de ACCENTS em theme.ts); null = padrão do tema (escuro verde, claro azul). */
  accent: string | null;
  /** Os 3 módulos favoritos da barra de baixo no Início (ids de FAVORITABLE em moduleBar.ts). */
  favorites: string[];
  /** Ordem e cartões ocultos de cada tela (lápis ao lado da lupa). */
  cards: Record<string, { order: string[]; hidden: string[] }>;
  /** E81: grade de widgets do Início (nulo = ainda não mexida: sai de `cards.inicio`). */
  homeGrid: { tamanho: 'P' | 'M' | 'G'; semCor: boolean; widgets: string[]; girar: boolean }[] | null;
  /**
   * E111: os mesmos ajustes, no computador (os sem `pc` são os do celular e tablet). Ver `aparelho.ts`.
   * Sem o campo = ainda não separado (backup ou aparelho na versão antiga). As telas não leem daqui: leem o ajuste de sempre.
   */
  pcTheme?: Theme;
  pcFrostedGlass?: boolean;
  pcGlassMode?: Settings['glassMode'];
  pcAsList?: ListScreen[];
  pcAsGrid?: GridScreen[];
  pcNotesView?: Settings['notesView'];
  pcPracticeView?: Settings['practiceView'];
  pcPracticeSound?: Settings['practiceSound'];
  pcHomeGrid?: Settings['homeGrid'];
  pcWidgetHints?: string[];
  /** `cards.inicio` do computador: convites desligados e ordem antiga do Início. */
  pcInicio?: { order: string[]; hidden: string[] };
  /** E81 Saúde: o widget Sono já entrou ao lado da Água (uma vez; tirar depois não o traz de volta). */
  sonoWidget: boolean;
  /** E81 (2D): a Rotina de agora já entrou na grade (uma vez; tirar depois não a traz de volta). */
  rotinaWidget: boolean;
  /** E79: widgets já sugeridos no Início (aceitos ou "Agora não"); não são sugeridos de novo. */
  widgetHints: string[];
  /** Barra de baixo dentro do módulo: 'fixo' = o favorito fica no lugar dele; 'lado' = o módulo vai para o lado do Início; 'centro' = o módulo vai para o centro. */
  barLayout: 'fixo' | 'lado' | 'centro';
  /** Tocar de novo no módulo aberto mostra os favoritos. */
  tapToFavorites: boolean;
  /** E62: ferramentas da barra de cada módulo [esquerda, direita]; sem o módulo aqui, vale o padrão (moduleBar.ts). */
  moduleTools: Record<string, [string, string]>;
  /** E112: barra de baixo Fixa (sempre os favoritos; as telas do módulo viram abas) ou Dinâmica (vira a do módulo). Sem o campo = Dinâmica. */
  barMode: 'fixa' | 'dinamica';
  /** E49: forma da casa e do + na barra de baixo (botões separados): redondo ou quase redondo. */
  barShape: 'redondo' | 'quase';
  /** E57: como a barra de baixo volta ao fechar o menu: desce do meio da tela ou abre do centro da barra. */
  barReturn: 'meio' | 'centro';
  /** As barras de cima e de baixo somem ao rolar a tela para baixo. */
  hideOnScroll: boolean;
  /** E26: esconder o nome pequeno embaixo de cada ícone da barra de baixo (o padrão é mostrar). */
  hideBarLabels: boolean;
  /** E25: jeito do menu na gaveta: Misto (grade em cima, lista por módulo embaixo), Grade ou Lista. */
  drawerView: 'misto' | 'grade' | 'lista';
  /** E63: no celular, com o Menu aberto, subir de novo mostra as telas recentes (Multijanelas). Desligado de início. */
  multiWindows: boolean;
  /** E110: telas abertas em guias no topo, no computador e no tablet deitado. Desligado de início. */
  guias: boolean;
  /** E29/E30: ícones dos módulos na cor de destaque (mono), cada um com a sua cor (cores) ou em quadrado colorido com desenho branco (flat). */
  iconColors: 'mono' | 'cores';
  /** E33: estilo dos ícones do app todo: Clássico (fundo suave) ou Flat (quadrado com degradê, também na barra). */
  iconStyle: 'classico' | 'flat';
  /** E35.2: cartões do Início que ficam na coluna "Sempre à vista" do computador (em ordem). */
  sideCards: string[];
  /** E35.2: atalhos (módulos) no topo da coluna "Sempre à vista". */
  sideShortcuts: string[];
  /** E74: no computador, menu lateral e coluna "Sempre à vista" recolhidos em faixas de ícones. */
  menuCollapsed: boolean;
  sideCollapsed: boolean;
  /** E106: parte recolhida numa linha na coluna da direita: as Notificações, os cartões de Sempre à vista ou nenhuma. */
  sideFold: 'nenhuma' | 'avisos' | 'cartoes';
  /** E87: no tablet deitado (1000 a 1279 px) só cabe uma coluna aberta por vez: as notificações, o menu ou nenhuma. */
  midPanel: 'avisos' | 'menu' | 'nenhum';
  /** M78: índice do Notebook recolhido no computador (vira o botão "Índice"). */
  nbIndexOff: boolean;
  /** E37 + E78: chave "Texturas avançadas" (desligada por padrão: barras e menus sólidos). */
  frostedGlass: boolean;
  /** E78: o tipo de vidro com a chave ligada. Fica guardado ao desligar. */
  glassMode: 'fosco' | 'vidro';
  /** M58: som das práticas (Sino e voz · Só sino · Silêncio). */
  practiceSound: 'voz' | 'sino' | 'silencio';
  /** M35.1: últimas escolhas da tela Preparar da caminhada. */
  walkPrefs: WalkPrefs;
  /** E41: o balão "Mais opções aqui" do menu ⋮ já apareceu uma vez. */
  menuTipSeen: boolean;
  /** PE2 (15/12): Núcleo + Saúde viraram Corpo e mente. 'aviso' = mostrar o aviso único no Início; 'ok' = já visto (ou instalação nova). */
  enxuto2: 'aviso' | 'ok';
  /** PE2 (15/12): Objetivos, Você e Revisão viraram Evolução. 'aviso' = mostrar o aviso único no Início; 'ok' = já visto. */
  evolucao: 'aviso' | 'ok';
  /** PE2 (15/12): Eventos virou módulo e o Tempo virou atalho da gaveta. 'aviso' = mostrar o aviso único no Início; 'ok' = já visto. */
  tempoEventos: 'aviso' | 'ok';
  /** E85 (15/12): Listas passou a morar em Notas. 'aviso' = mostrar o aviso único no Início; 'ok' = já visto. */
  listasNotas: 'aviso' | 'ok';
  /** Novidades (17/12): última versão cujas novidades já foram vistas no Início (cartão some com "Ok, entendi"). */
  newsSeen: string;
  /** E43: guias de módulo já abertos (Como usar o app: "Visto"). */
  guidesSeen: string[];
  /** E43: módulos com o cartão "Como usar" da 1ª vez arquivado. */
  guidesOff: string[];
  /** E31: tamanho dos ícones dos módulos e da barra (o menu sempre um pouco maior que a barra). */
  iconSize: 'p' | 'm' | 'g';
  seededCategories: boolean;
  seededIncomeSources: boolean;
  lastBackupAt: string | null;
  /** Dias (AAAA-MM-DD) em que houve algum registro no app. */
  activeDays: string[];
  /** Dias (AAAA-MM-DD) em que o app foi aberto, mesmo sem registrar nada (sequência de visitas da Jornada). */
  visitDays: string[];
  /** Data em que a Jornada foi desbloqueada. */
  journeyUnlockedAt: string | null;
  /** Resposta depois de desbloquear: quer a Jornada ou não por agora. */
  journeyChoice: 'quero' | 'depois' | null;
  /** N2.2: cartão da Jornada no Início (só com o Modo Jornada ligado). */
  journeyCard: boolean;
  /** N13: eventos especiais (Metamorfose). PE2: o liga/desliga agora é o módulo Eventos (`hiddenModules`); fica sempre ligado depois da migração. */
  specialEvents: boolean;
  /** Módulos desligados (ficam guardados no Mais, sem apagar nada). Ids de MODULES em setup.ts. */
  hiddenModules: string[];
  /** Montagem do app (E14): novo = abre sozinha; convite = quem já usava vê um cartão no Início; feito = já montou ou dispensou. */
  setup: 'novo' | 'convite' | 'feito';
  /** E94: quando o começo leve foi montado (ISO). Nulo = quem já usava antes dele. */
  startedAt: string | null;
  /** O tutorial da barra já foi visto (ou pulado). */
  tutorialSeen: boolean;
  /** O que a pessoa quer organizar (ids de SETUP_AREAS em setup.ts). */
  setupAreas: string[];
  /** Escolha da montagem: quer a Jornada (true), agora não (false) ou não perguntado (null). */
  journeyWanted: boolean | null;
  /** Com que frequência quer escrever no Diário (o Início só convida nesse ritmo). */
  journalRhythm: JournalRhythm;
  /** M44: ordem do feed do Diário (no menu ⋮). */
  journalOrder: 'recentes' | 'antigos';
  /** M96: ordem das Contas por vencimento em Finanças (mais cedo ou mais tarde primeiro). */
  billsOrder: 'cedo' | 'tarde';
  /** M51: Notas em grade de 2 colunas (padrão) ou em lista. */
  notesView: 'grade' | 'lista';
  /** E71: práticas de Mente e Treino (Corpo e mente) em grade de 2 cartões por linha (padrão) ou em lista. */
  practiceView: 'grade' | 'lista';
  /** E71: telas que o usuário trocou para lista (fora daqui, grade de 2 cartões por linha). */
  asList: ListScreen[];
  /** E103: telas que nasceram em lista e o usuário trocou para grade (fora daqui, lista). */
  asGrid: GridScreen[];
  /** M44: dia em que "Neste dia" foi fechado no feed. Sem uso desde o M69 (Neste dia foi para Memórias); fica para backups antigos. */
  journalMemoHiddenOn: string;
  /** Dia livre (Chutar o balde) ligado em Configurações › Início. Desligado: sem convite no Início e sem a opção no ⋮. */
  freeDayOn: boolean;
  /** Dia em que o cartão do Dia livre foi arrastado para fora do Início (volta no dia seguinte). */
  freeCardHiddenOn: string;
  /** Quando o dia livre foi ligado pela última vez (ms): o convite some do Início por 72h. 0 = nunca. */
  freeUsedAt: number;
  /** M92: etiquetas de Notas e Ideias, uma lista só (antes: `noteCategories` e `ideaTags`). */
  noteTags: string[];
  /** M46: opções do humor criadas pela pessoa ("+ Nova"). */
  moodTags: string[];
  /** M46: opções do humor fixadas (★) na fileira do cartão. */
  moodPinned: string[];
  /** N9.5: lembretes pelo Google Agenda (vale para todos os aparelhos). */
  googleCalendar: GoogleCalendarSettings;
  /** E69: central de avisos (sino): avisos dispensados (chave → dia) e adiados (chave → até quando) e a dica "puxe" já vista. */
  notices: NoticeState;
  /** N16: de onde vem a previsão do Tempo (localização do celular ou cidade escolhida). */
  weather: WeatherSettings;
  /** Widget Anotar › Lista: a última lista usada (vem marcada no "Salvar em"). */
  lastQuickList: string | null;
}

export interface GoogleCalendarSettings {
  on: boolean;
  /** O que vai para a agenda "MyKhaos". */
  events: boolean;
  bills: boolean;
  tasks: boolean;
  /** E61: avisos dos remédios com lembrete. */
  meds: boolean;
  /** Id da agenda "MyKhaos" no Google (criada pelo app). */
  calendarId: string | null;
  /** N9.6: id da lista "MyKhaos" no Google Tarefas (`tasks` liga a ida e volta das tarefas). */
  tasksList: string | null;
}

export interface JournalRhythm {
  /** todo-dia · semana (perWeek vezes) · dias (dias certos) · livre (quando der, sem convite). */
  mode: 'todo-dia' | 'semana' | 'dias' | 'livre';
  /** 2 a 5, no modo 'semana'. */
  perWeek: number;
  /** 0 = domingo … 6 = sábado, no modo 'dias'. */
  days: number[];
}

// ---------- Humor do dia ----------

export interface MoodEntry {
  /** 1 = mal … 5 = ótimo */
  v: 1 | 2 | 3 | 4 | 5;
  /** O que pesou ou ajudou (Trabalho, Sono, Exercício…). */
  tags: string[];
  note: string;
  /** Registro do Diário criado pela anotação do humor. */
  journalId: string | null;
  /** E79: fichas (Sono, Exercício) que o app marcou e continuam por conta dele. Ausente = nenhuma. */
  auto?: string[];
  /** E79: fichas que a pessoa desmarcou: o app não marca de novo neste dia. */
  off?: string[];
  /** E79: o dia já foi fechado em "Fechar o dia". */
  closed?: boolean;
}

// ---------- Listas e Preços ----------

/** Como as listas de uma categoria funcionam. */
export type ListKind = 'mercado' | 'compras' | 'receita' | 'checklist' | 'assistir';

/** M34: situação de um filme ou série. */
export type WatchStatus = 'quero' | 'vendo' | 'visto';
/** M34: detalhes de um filme ou série (itens das listas do tipo `assistir`). */
export interface WatchInfo {
  type: 'filme' | 'serie';
  status: WatchStatus;
  /** Netflix, Cinema… (vazio = não informado). */
  where: string;
  /** Série: último episódio visto. */
  season: number | null;
  episode: number | null;
  /** 1 a 5. */
  rating: number | null;
  /** Quem indicou. */
  by: string;
  link: string;
  note: string;
  /** AAAA-MM-DD em que foi visto. */
  seenAt: string | null;
}

/** Uma compra concluída a partir de uma lista. */
export interface Purchase {
  id: string;
  /** AAAA-MM-DD */
  date: string;
  listId: string;
  listName: string;
  /** Loja ou mercado (vazio quando não informado). */
  store: string;
  total: number;
  /** Quantos itens foram comprados. */
  items: number;
  /** M3: itens com o preço pago ("Quanto custou aqui?"). */
  lines: { productId: string | null; text: string; price: number }[];
  /** E6: despesas que a compra criou em Finanças. */
  expenseIds: string[];
}

export interface ListCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  kind: ListKind;
}

export interface ListItem {
  id: string;
  text: string;
  /** Quantidade (mercado e receita). */
  qty: number | null;
  unit: string;
  /** Corredor do mercado (Hortifrúti, Limpeza…). */
  aisle: string;
  /** Produto de Preços (mercado). */
  productId: string | null;
  /** Valor previsto do item (listas de compras). */
  price: number | null;
  store: string;
  /** M3: quanto pagou pelo item nesta compra (mercado). */
  paid: number | null;
  /** M41: embalagem escolhida (arroz 5 kg); null = a que sai mais barata por kg/L/un. */
  pack: { size: number; sizeUnit: 'g' | 'kg' | 'ml' | 'L' | 'un' } | null;
  /** E79: a pessoa já respondeu "Qual é?" (ou desfez a ligação) neste item; o app não pergunta de novo. */
  asked: boolean;
  done: boolean;
  /** Já virou despesa em Finanças. */
  launched: boolean;
  /** M34: detalhes do filme ou série; null nos outros itens. */
  watch: WatchInfo | null;
}

export interface UserList {
  id: string;
  name: string;
  categoryId: string;
  pinned: boolean;
  items: ListItem[];
  /** Receita: porções atuais e da receita original, tempo, etiquetas e passos. */
  serves: number;
  baseServes: number;
  minutes: number | null;
  tags: string[];
  steps: string[];
  createdAt: string;
}

/** Produto genérico (Arroz branco). A comparação é por unidade: R$/kg, R$/L ou R$/un. */
export interface Product {
  id: string;
  name: string;
  aisle: string;
  unit: 'kg' | 'L' | 'un';
  /** M4: categoria de Preços (a mesma das Listas: Mercado, Roupas, Casa, Viagem…). */
  categoryId: string;
}

/** Marca + tamanho (Camil 5 kg). */
export interface ProductVariant {
  id: string;
  productId: string;
  brand: string;
  size: number;
  sizeUnit: 'g' | 'kg' | 'ml' | 'L' | 'un';
}

export interface Store {
  id: string;
  name: string;
  /** M4: categoria de Preços da loja. */
  categoryId: string;
}

export interface PriceEntry {
  id: string;
  variantId: string;
  storeId: string;
  price: number;
  date: string;
  promo: boolean;
}

// ---------- Caixinhas (dinheiro guardado) ----------

export interface BoxMove {
  id: string;
  /** AAAA-MM-DD */
  date: string;
  amount: number;
  /**
   * plano = guardou na data combinada · extra = fora do plano · retirada = tirou.
   * N19C: rendimento = o banco rendeu · ajuste = outro acerto (pode ser negativo). Esses dois mudam
   * só o saldo da caixinha: não tiram da conta e não contam como "guardado no mês".
   */
  kind: 'plano' | 'extra' | 'retirada' | 'rendimento' | 'ajuste';
  /** Só nas retiradas (opcional desde o M59). */
  reason: 'realizei' | 'emergencia' | 'outro' | null;
  note: string;
  /** N19: movimento feito dentro de um desafio de economia (conta no "guardado" dele). */
  desafioId?: string;
  /** N19C: guardou ou tirou com dinheiro de fora (não mexe no saldo da conta nem no balanço do mês). */
  fora?: true;
}

/** Meta de dinheiro guardado. O app não move dinheiro: só registra o que a pessoa guardou no banco. */
export interface SavingsBox {
  id: string;
  name: string;
  color: string;
  /** Meta em R$ (null = sem meta). */
  target: number | null;
  deadline: string | null;
  plan: { amount: number; every: 'semana' | 'mes'; startDate: string } | null;
  moves: BoxMove[];
  /** Marcos já comemorados (25, 50, 75, 100): cada um só uma vez. */
  marks: number[];
  realizedAt: string | null;
  /** M59: conta (banco) onde o dinheiro da caixinha fica. Guardar tira do saldo dela; tirar devolve. */
  accountId: string | null;
  createdAt: string;
}

// ---------- Desafios de Economia (N19) ----------

/** Um quadradinho da grade. `moveId` = depósito que o marcou (null = aberto). */
export interface DesafioQuadrado {
  id: string;
  valor: number;
  moveId: string | null;
  por: 'deposito' | 'rendimento' | null;
}

/** Camada em cima de uma caixinha: o dinheiro mora só nos movimentos dela. */
export interface Desafio {
  id: string;
  boxId: string;
  nome: string;
  meta: number;
  prazo: string | null;
  frequencia: 'dia' | 'semana' | 'mes';
  min: number;
  max: number;
  passo: 5 | 10;
  quadrados: DesafioQuadrado[];
  /** O saldo que a caixinha já tinha ao virar desafio conta como guardado? */
  contarSaldoInicial: boolean;
  saldoInicial: number;
  pulados: string[];
  adiadoAte: string | null;
  valorSugerido: number | null;
  /**
   * N19D: taxa informada pela pessoa (sem busca na internet). CDI: `taxaAno` = CDI ao ano e `pct` = % do CDI;
   * fixa (e outro): `taxaAno` ao ano; poupança: `taxaMes` ao mês. Isento de IR: LCI, LCA etc. (poupança é sempre isenta).
   */
  rendimento: { tipo: 'nenhum' | 'cdi' | 'poupanca' | 'fixa' | 'outro'; pct?: number; taxaAno?: number; taxaMes?: number; taxaInformadaEm?: string; isentoIR: boolean };
  saldosInformados: { data: string; valor: number }[];
  situacao: 'ativo' | 'pausado' | 'concluido' | 'cancelado' | 'arquivado';
  criadoEm: string;
  inicio: string;
}

// ---------- Você (perfil) ----------

export interface Goal {
  id: string;
  text: string;
  /** Prazo em texto livre (ex.: "até março"). */
  when: string;
  doneAt: string | null;
}

export type MoneyChallenge = '' | 'atraso' | 'gasto' | 'naosei' | 'ok';

/** Estado da entrevista da primeira abertura. */
export interface Onboarding {
  /** novo = ainda não viu · pulou = pulou ou parou no meio · feito = respondeu até o fim. */
  state: 'novo' | 'pulou' | 'feito';
  /** Pergunta em que parou (para continuar). */
  step: number;
  /** "Agora não" no cartão do Início: escondido até esta data (AAAA-MM-DD). */
  askHiddenUntil: string | null;
  askDismissals: number;
}

/** O que a pessoa conta sobre si. Base das sugestões (e da entrevista da Jornada). */
export interface Profile {
  name: string;
  /** HH:MM */
  wake: string;
  sleep: string;
  day: string[];
  /** Minutos livres por dia. */
  free: number;
  likes: string[];
  /** Áreas a melhorar, em ordem de prioridade. */
  areas: string[];
  /** E5: só leitura de dados antigos. As metas moram em Objetivos (área Você); `normalize` as move uma vez. */
  shortGoals: Goal[];
  longGoals: Goal[];
  quits: string[];
  /** Respondeu "nenhum" (diferente de não ter respondido). */
  noQuit: boolean;
  limits: string[];
  noLimit: boolean;
  notes: string;
  money: { challenge: MoneyChallenge; saveFor: string; amount: number | null };
  onboarding: Onboarding;
  /** Sugestões dispensadas ("Agora não") e aceitas: não aparecem de novo. */
  dismissed: string[];
  accepted: string[];
  updatedAt: string;
  /** M61: Conte sobre você (biografia e manual do usuário; tudo opcional). */
  about: AboutMe;
  /** M53.0: "Gostou desta prática?" (uma vez por prática, no máximo uma por dia). */
  practiceLikes: PracticeLikes;
  /** M53.0: o que o app percebeu e a pessoa disse "não é bem assim" (ids de `src/sabe.ts`). */
  notSo: string[];
  /** M53.1: o que o app pode observar (Configurações › Inteligência). */
  learn: LearnPrefs;
  /** M53.2: sugestões tiradas do uso (`src/sugestoes.ts`). */
  suggest: SuggestPrefs;
}

/** M53.2: assuntos das sugestões, cada um com a sua chave em Configurações › Inteligência. */
export type SuggestArea = 'rotina' | 'notas' | 'financas' | 'habitos';
export interface SuggestPrefs {
  /** Assuntos desligados. */
  off: SuggestArea[];
  /** "Agora não" por sugestão: quantas vezes e o dia (AAAA-MM-DD) em que ela pode voltar. */
  no: Record<string, { n: number; until: string }>;
  /** Respondidas no cartão "Para você" do Início neste dia (no máximo 2 por dia, somando uso e perfil). */
  answered: { day: string; n: number; /** M53.3: assuntos já respondidos no dia, para o próximo ser de outro. */ areas: string[] };
}

/** M53.1: os grupos de "O app percebeu". */
export type LearnKind = 'horarios' | 'mais' | 'falta' | 'humor' | 'sentiu';
export interface LearnPrefs {
  /** Grupos desligados. */
  off: LearnKind[];
  /** "Esquecer o que percebeu": só conta o que veio deste dia em diante (AAAA-MM-DD; '' = sem corte). */
  since: string;
}

/** Resposta a "Gostou desta prática?". A chave é "tipo:qual" (ex.: "respiracao:478"). */
export interface PracticeLike {
  like: boolean;
  title: string;
  /** AAAA-MM-DD */
  date: string;
}
export interface PracticeLikes {
  items: Record<string, PracticeLike>;
  /** Práticas em que a pergunta já apareceu (respondida ou não) e o dia. */
  asked: Record<string, string>;
  /** "Não perguntar mais". */
  off: boolean;
}

/** M53.0: quando a pessoa rende melhor e como anda o corpo ('' = não respondeu). */
export type BestTime = '' | 'manha' | 'tarde' | 'noite' | 'varia';
export type Fitness = '' | 'parado' | 'asvezes' | 'sempre';

/** M61: notas de 1 a 5 de "Como estou agora" (null = não respondeu). No estresse, 5 = muito estresse. */
export type AboutScore = 'sono' | 'estresse' | 'saude' | 'energia' | 'financas';
export interface AboutCheck {
  /** AAAA-MM-DD: uma por dia (refazer no mesmo dia substitui). */
  date: string;
  scores: Record<AboutScore, number | null>;
}
export interface AboutMe {
  /** Histórico de "Como estou agora", do mais antigo ao mais novo (o último é o atual). */
  checks: AboutCheck[];
  /** Nota opcional de cada item, da última vez. */
  notes: Partial<Record<AboutScore, string>>;
  routine: { manha: string; tarde: string; noite: string };
  /** M53.0, Meu ritmo: quando rende melhor, dias mais cheios (0 = domingo) e a hora em que chega em casa ('' = não respondeu). */
  rhythm: { best: BestTime; busy: number[]; home: string };
  /** M53.0, Corpo e descanso: o que descansa (chaves de Do que eu gosto ou de RESTS) e como anda o corpo. */
  rest: string[];
  fitness: Fitness;
  /** Do que eu gosto (chaves fixas ou texto livre). */
  enjoys: string[];
  /** O que quero trazer para a minha vida (texto). */
  wishes: string[];
  /** O que funciona comigo (chaves fixas). */
  works: string[];
  story: string;
  updatedAt: string;
}

// ---------- Práticas do Núcleo (Mente e Corpo) ----------

export type PracticeType = 'meditacao' | 'respiracao' | 'alongamento' | 'treino' | 'caminhada' | 'yoga';

export interface PracticeSession {
  id: string;
  /** AAAA-MM-DD */
  date: string;
  type: PracticeType;
  /** Qual prática (ex.: "dormir", "478", "lombar", "A"). */
  sub: string;
  title: string;
  /** 0 = não se sabe o tempo. */
  minutes: number;
  km: number | null;
  sets: number | null;
  /** Treino: carga × repetições somadas, em kg. */
  volume: number | null;
  feel: 'calmo' | 'igual' | 'agitado' | null;
  /** Caminhada com trote (M35.1): minutos de cada parte e quantos trechos de trote. */
  intervals?: { walk: number; jog: number; rounds: number } | null;
  /** Caminho do GPS (M35.2), só com "Guardar o caminho" ligado: pedaços de [latitude, longitude]. */
  route?: [number, number][][] | null;
  /** E79: "Já treinei", marcado sem abrir a ficha (sem tempo nem carga; `minutes` = 0). */
  quick?: boolean;
  createdAt: string;
}

/** M35.1: como vai ser a caminhada. */
export type WalkMode = 'caminhada' | 'trote' | 'corrida';
/** Últimas escolhas da tela Preparar (minutos em `walk`, `jog` e `goal`; meta 0 = sem meta). */
export interface WalkPrefs {
  mode: WalkMode;
  walk: number;
  jog: number;
  goal: number;
  warmup: boolean;
  /** M35.2: medir km e ritmo pelo GPS, meta em km (0 = sem; só com GPS) e guardar o desenho do caminho. */
  gps: boolean;
  goalKm: number;
  saveRoute: boolean;
}

// ---------- Estudos e Carreira ----------

/** Situação de um tópico dentro de um ciclo pessoal. */
export type StudyStatus = 'afazer' | 'andando' | 'feito';
export type SourceKind = 'site' | 'video' | 'artigo' | 'livro' | 'pdf' | 'doc' | 'curso' | 'podcast' | 'outro';

export interface StudyCycleTopic {
  /** Id do tópico (do catálogo ou de uma trilha criada pela pessoa). */
  id: string;
  status: StudyStatus;
  doneAt: string | null;
}

/** Ciclo pessoal: seleção de tópicos de uma trilha. Nunca altera a trilha. */
export interface StudyCycle {
  id: string;
  name: string;
  trackId: string;
  topics: StudyCycleTopic[];
  notebookId: string | null;
  startedAt: string;
  finishedAt: string | null;
  /** N13 (2a): ciclo pausado desde (AAAA-MM-DD); null = andando. Pausado sai do cronograma e das sugestões. */
  pausedAt: string | null;
  createdAt: string;
}

export type StudyBlockKind = 'nota' | 'pares' | 'fontes';
/** Formato antigo (até a v0.26): blocos de texto, pares e fontes. Hoje só existe para converter dados antigos. */
export interface StudyBlock {
  id: string;
  kind: StudyBlockKind;
  title: string;
  text: string;
  pairs: [string, string][];
  sourceIds: string[];
}

/** Página de um notebook. Subpágina = página com `parentId` (um nível só). */
export interface StudyPage {
  id: string;
  /** Página-mãe; null = página principal. */
  parentId: string | null;
  name: string;
  /** Tópico da Biblioteca que deu origem (se houver). Só referência: a Biblioteca nunca muda. */
  topicId: string | null;
  /** Conteúdo da página: documento de texto rico (formato JSON do editor, igual no computador e no celular). */
  doc: RichNode;
  /** Fontes ligadas a esta página. */
  sourceIds: string[];
  /** M72b: "Explique com suas palavras", escrito ao concluir o tópico (vazio = ainda não). */
  explain: string;
  /** M72b: perguntas para revisar (revisão espaçada em `src/revisar.ts`). */
  questions: StudyQuestion[];
  /** M72c: questionário do curso (no tópico, aparece na folha Concluí; na página da trilha, é a prova da trilha). */
  quiz: StudyQuizItem[];
  /** M72d: dia em que o questionário (ou a prova da trilha) foi respondido até o fim pela 1ª vez (null = ainda não). */
  quizDone: string | null;
  /** N9.3b: PDFs e imagens anexados à página. */
  files?: FileRef[];
  /** M56.1: áudios gravados na página. */
  audios?: AudioRef[];
  /** M82: a correção do Claude para a explicação. */
  fix?: StudyFix | null;
  updatedAt: string;
}

/** M82: correção da explicação (`ok` certo, `miss` faltou, `tip` dica). `of` = a explicação que foi corrigida; mudou, a correção sai do Revisar. */
export interface StudyFix {
  of: string;
  ok: string;
  miss: string;
  tip: string;
}

/**
 * M72c: uma pergunta de questionário vinda do curso. Múltipla escolha: `options` e `right` (posição da certa).
 * Resposta curta: `options` vazio e a resposta em `answer`. `why`: explicação mostrada depois de responder.
 */
export interface StudyQuizItem {
  id: string;
  q: string;
  options: string[];
  right: number;
  answer: string;
  why: string;
}

/** M72c: projeto do curso (cartão no fim da página do curso). Concluído, aparece em Carreira › Currículo. */
export interface StudyProject {
  name: string;
  text: string;
  items: { id: string; text: string; done: boolean }[];
  /** Dia em que todas as entregas ficaram feitas (null = em andamento). */
  doneAt: string | null;
}

/** M72b: uma pergunta do Revisar. `step` é a posição nos intervalos (1, 3, 7, 21, 60 dias); `due`, o dia em que volta. */
export interface StudyQuestion {
  id: string;
  q: string;
  a: string;
  step: number;
  due: string;
  /** M72c: `due` vazio = pergunta que veio do curso e só entra no Revisar quando o tópico é concluído. */
  /** Último dia em que foi revisada (null = nunca); conta no limite de 20 por dia. */
  seen: string | null;
}

/** Nó do documento de texto rico (parágrafo, título, lista, texto com marcas…). */
export interface RichNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: RichNode[];
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  text?: string;
}

export interface StudyNotebook {
  id: string;
  name: string;
  desc: string;
  /** Trilha de referência (opcional). Um notebook pode ter páginas de várias trilhas e áreas. */
  trackId: string | null;
  /** M73: categoria (nome em `StudyData.nbCats`); '' = sem categoria. */
  cat?: string;
  /** M73: cor da capa (id de NB_COLORS); '' = sem cor. */
  color?: string;
  /** M73: ícone da capa (id de NB_ICONS); '' = caderno. */
  icon?: string;
  pages: StudyPage[];
  log: { at: string; text: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface StudySource {
  id: string;
  title: string;
  url: string;
  kind: SourceKind;
  note: string;
  notebookIds: string[];
  createdAt: string;
  /** M70: vídeo marcado como visto ("✓ Vista"); null = ainda não. */
  watchedAt: string | null;
}

/** M70: música ou playlist de estudo (link do YouTube ou YT Music). */
export interface StudyMusic {
  id: string;
  title: string;
  url: string;
  /** Categoria (Foco, Leitura, Aulas…); null = sem categoria. */
  cat: string | null;
  createdAt: string;
}

/** M83: tema da lista Quero aprender. Não depende de curso, trilha nem livro anexado. */
export interface StudyWish {
  id: string;
  title: string;
  /** Motivo (nome em `StudyData.wishCats`); '' = sem motivo. */
  cat: string;
  /** Por que chamou a atenção. */
  why: string;
  /** Livro indicado, só o nome (o arquivo entra pela aba Livros). */
  book: string;
  url: string;
  /** Notebook aberto a partir do tema. */
  notebookId: string | null;
  /** Dia (AAAA-MM-DD) em que marcou "Já aprendi". */
  doneAt: string | null;
  createdAt: string;
}

/** Uma ideia do mapa mental. */
export interface MapNode {
  id: string;
  text: string;
  /** Cor própria; null = herda a cor do ramo. */
  color: string | null;
  /** Recolhida: as ideias de dentro ficam guardadas, mas escondidas no desenho. */
  collapsed: boolean;
  children: MapNode[];
}

export interface StudyMap {
  id: string;
  name: string;
  /** Ideia central; os ramos e sub-ramos ficam em `children`. */
  root: MapNode;
  notebookId: string | null;
  /** Página do notebook a que o mapa se refere (opcional). */
  pageId: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Áreas, temas e trilhas criados pela pessoa (o catálogo do app fica separado e não muda). */
export interface StudyArea {
  id: string;
  name: string;
  desc: string;
}
export interface StudyTheme {
  id: string;
  areaId: string;
  name: string;
}
export interface StudyTrack {
  id: string;
  themeId: string;
  name: string;
  desc: string;
  topics: { id: string; name: string }[];
}

export interface StudyData {
  /** Áreas arquivadas (do catálogo ou da pessoa). Arquivar não apaga nada. */
  archived: string[];
  areas: StudyArea[];
  themes: StudyTheme[];
  tracks: StudyTrack[];
  cycles: StudyCycle[];
  notebooks: StudyNotebook[];
  sources: StudySource[];
  /** M70: Músicas de estudo (playlists e músicas soltas). */
  music: StudyMusic[];
  /** M70: categorias das músicas (fichas de filtro). */
  musicCats: string[];
  /** M83: Quero aprender (temas soltos), do mais novo para o mais antigo. */
  wishes: StudyWish[];
  /** M83: motivos dos temas (fichas de filtro). */
  wishCats: string[];
  maps: StudyMap[];
  /** Cursos importados (M36), para o "Gerenciar cursos" da Biblioteca. */
  packs: StudyPackRecord[];
  /** Cartão "Como usar Estudos" arquivado (N11.5). O passo a passo continua no fim da tela. */
  tutorialOff: boolean;
  /** Coleções da Biblioteca (M40): grupos que recolhem e expandem. */
  collections: StudyCollection[];
  /** Biblioteca (M71a): cursos em grade (cartões) ou em lista. */
  libView: 'grade' | 'lista';
  /** Cronograma de estudos (M48). */
  schedule: StudySchedule;
  /** Sessões de foco (M16), da mais nova para a mais antiga. */
  focus: FocusSession[];
  /** Tempos do Pomodoro (M16), em minutos. */
  focusPrefs: FocusPrefs;
  /** M72d: dias (AAAA-MM-DD) com pelo menos uma revisão feita no Revisar (para a Jornada). */
  reviewDays: string[];
  /** M82: dia de cada resposta do Claude aproveitada (o dia se repete se foram várias). */
  askDays: string[];
  /** M71c: livros da aba Livros. O arquivo (PDF ou EPUB) fica só no aparelho, à parte do backup. */
  books: StudyBook[];
  /** M71c: categorias dos livros (prateleiras), na ordem da estante. */
  bookCats: string[];
  /** M71c: prateleiras de livros recolhidas (nome da categoria; '' = Sem categoria). */
  bookShut: string[];
  /** M73: categorias de Meus notebooks (prateleiras), na ordem da tela. */
  nbCats: string[];
  /** M73: prateleiras de notebooks recolhidas (ids de `nbShelves`). */
  nbShut: string[];
}

export type BookStatus = 'quero' | 'lendo' | 'lido';

/** Marca de página de um livro (M71c). `pos` = página (PDF) ou capítulo (EPUB), contando do 0. */
export interface BookMark {
  pos: number;
  label: string;
  at: string;
}

/** Livro da Biblioteca (M71c). O arquivo fica no aparelho com a chave `livro:<id>`. */
export interface StudyBook {
  id: string;
  title: string;
  author: string;
  kind: 'pdf' | 'epub';
  /** Categoria (prateleira); '' = Sem categoria. */
  cat: string;
  status: BookStatus;
  /** Onde parou: página (PDF) ou capítulo (EPUB), contando do 0. */
  pos: number;
  /** No EPUB, quanto do capítulo já rolou (0 a 1). */
  frac: number;
  /** Páginas (PDF) ou capítulos (EPUB); 0 enquanto não abriu. */
  total: number;
  fileName: string;
  size: number;
  marks: BookMark[];
  addedAt: string;
  readAt: string | null;
}

export type FocusMode = 'pomo' | 'crono';

/** Tempos do Pomodoro, em minutos; `rounds` = focos até a pausa longa. */
export interface FocusPrefs {
  focus: number;
  short: number;
  long: number;
  rounds: number;
}

/** Linha do registro da sessão: iniciou, pausou, retomou, trocas de fase do Pomodoro e o fim. */
export interface FocusEvent {
  at: string;
  kind: 'inicio' | 'pausa' | 'retomada' | 'foco' | 'intervalo' | 'longa' | 'fim';
}

/** Sessão de foco terminada (M16). `topicId` null = estudo livre (usa `label`). */
export interface FocusSession {
  id: string;
  mode: FocusMode;
  topicId: string | null;
  label: string;
  startedAt: string;
  endedAt: string;
  /** Minutos de foco (pausas fora). */
  minutes: number;
  log: FocusEvent[];
}

/** Rotina de estudos: o app monta cada semana com ela. Dias: 0 = segunda … 6 = domingo. */
export interface StudyRoutine {
  days: number[];
  time: string;
  minutes: number;
  goalHours: number;
  /** Os horários aparecem na Agenda do app. */
  agenda: boolean;
}

/** Um horário de estudo no cronograma. */
export interface StudySlot {
  id: string;
  date: string;
  time: string;
  minutes: number;
  /** Tópico de um ciclo; null = estudo livre (usa `title`). */
  topicId: string | null;
  cycleId: string | null;
  title: string;
  done: boolean;
  /** Situação do tópico antes de marcar estudado (para desmarcar voltar como estava). */
  prevStatus: StudyStatus | null;
  /** E79: dia do Foco que marcou este horário (o tópico continua aberto). null = marcado à mão ou aberto. */
  byFocus: string | null;
  agenda: boolean;
  /** Montado pela rotina (refeito quando a rotina muda). */
  fromRoutine: boolean;
}

export interface StudySchedule {
  routine: StudyRoutine | null;
  slots: StudySlot[];
  /** Semanas (segundas) que a rotina já montou: não monta de novo o que a pessoa pulou. */
  filled: string[];
}

export interface StudyCollection {
  id: string;
  name: string;
  /** Aberta (expandida) ou recolhida. */
  open: boolean;
  /** Itens da Biblioteca, na ordem escolhida: id da área, ou `pk-<id>` de um curso importado. */
  items: string[];
}

export interface StudyPackRecord {
  /** Prefixo dos ids do curso: tudo o que veio dele começa com `pk-<id>`. */
  id: string;
  name: string;
  importedAt: string;
  /** Quantas vezes foi importado (partes 1, 2…). */
  parts: number;
  /** M72c: projeto do curso (null = o curso não trouxe). */
  project: StudyProject | null;
}

export interface AppData {
  version: 2;
  tasks: Task[];
  events: CalendarEvent[];
  eventSeries: EventSeries[];
  habits: Habit[];
  notes: Note[];
  journal: JournalEntry[];
  expenses: Expense[];
  series: ExpenseSeries[];
  cards: CreditCard[];
  /** Vales (VR, VA). */
  vouchers: VoucherCard[];
  /** M59: contas com saldo (bancos, contas digitais, carteira). */
  accounts: BankAccount[];
  /** M59: transferências entre contas. */
  transfers: AccountTransfer[];
  categories: Category[];
  incomes: Income[];
  incomeSeries: IncomeSeries[];
  incomeSources: Category[];
  settings: Settings;
  profile: Profile;
  boxes: SavingsBox[];
  /** N19: desafios de economia, cada um preso a uma caixinha. */
  desafios: Desafio[];
  /** Humor de cada dia (AAAA-MM-DD). */
  moods: Record<string, MoodEntry>;
  /** Orçamento por mês de cada categoria de despesa (id → R$). */
  budgets: Record<string, number>;
  listCategories: ListCategory[];
  lists: UserList[];
  products: Product[];
  variants: ProductVariant[];
  stores: Store[];
  prices: PriceEntry[];
  /** Compras concluídas pelas listas (Listas › Compras). */
  purchases: Purchase[];
  sessions: PracticeSession[];
  /** Estudos e Carreira (camada pessoal). */
  study: StudyData;
  /** Carreira (N8): vagas e candidaturas. */
  career: CareerData;
  /** Última carga usada em cada exercício (nome → kg). */
  lastLoads: Record<string, number>;
  /** M6: fichas de treino criadas pela pessoa (as prontas ficam em `practices.ts`). */
  workoutPlans: WorkoutPlan[];
  /** Treino em casa (M21): meta de dias com treino por semana (1 a 7). */
  workoutGoal: number;
  /** Treino em casa: link de vídeo de cada exercício (id → endereço). */
  exerciseVideos: Record<string, string>;
  /** Jornada (N2): avatar, itens, o que está vestido e gastos (o resto é calculado). */
  journey: JourneyState;
  /** Saúde (N1): água e sono (as outras partes vêm depois). */
  health: HealthData;
  /** Rotinas (M54): modelos de dia com blocos de horário. */
  rotinas: Rotinas;
  /** Dia livre (modo "meter o loko"): o dia em que nada cobra, ou null. */
  freeDay: FreeDay | null;
  /** N13: edições da Metamorfose (uma por ano, nunca sobrescrita). */
  metamorfoses: Metamorfose[];
  /** N13.1: banco de desafios da Metamorfose (editável; começa com as sugestões). */
  metaChallenges: MetaChallenge[];
  /** N21A: eventos próprios (ex.: Modo Caverna), com chave ativo · pausado e desafios como peças. */
  eventos: Evento[];
  /** N10.2: objetivos grandes que juntam metas de qualquer módulo. */
  bigGoals: BigGoal[];
  /** N20A: Crescer. Só ids e datas dos textos salvos e lidos (os textos ficam no código). */
  crescer: CrescerState;
  /** N17: pessoas importantes (quem importa e o que ela é para você). */
  people: Person[];
  /** M69 parte 2: datas especiais de Memórias ("Namoro", "Mudei de casa"), lembradas todo ano. */
  specialDates: SpecialDate[];
  /** N18: Destravar (a coisa de agora, despejo, começos e o que travou). */
  destravar: Destravar;
  /** Itens excluídos (id → data), para uma futura sincronização entre aparelhos. */
  deleted: Record<string, string>;
  /** N9.0: data da última alteração de cada item (id → data) e de cada parte (`@chave` → data). */
  stamps: Record<string, string>;
  /** Dados da versão anterior que ainda não têm tela (ex.: receitas). */
  legacy: Record<string, unknown>;
}

// ---------- Fichas de treino próprias (M6) ----------
/** Sem `id` de propósito: ao juntar aparelhos, a ficha vale inteira (não exercício a exercício). */
export interface PlanExercise {
  name: string;
  sets: number;
  reps: number;
  /** Carga inicial em kg (0 = sem carga). */
  load: number;
}
export interface WorkoutPlan {
  id: string;
  name: string;
  /** Descanso entre as séries, em segundos. */
  rest: number;
  ex: PlanExercise[];
}

// ---------- Destravar (N18) ----------
/** A coisa de agora: da Agenda (só o id; nome e passo moram na tarefa) ou escrita na hora. */
export interface DestravarNow {
  taskId: string | null;
  text: string;
  step: string;
}
export interface Destravar {
  now: DestravarNow | null;
  /** Despejo mental: linhas esperando destino. */
  dump: { id: string; text: string; createdAt: string }[];
  /** Começos: 2 minutos ou mais no cronômetro (`at` = quando completou os 2 minutos). */
  starts: { id: string; date: string; at: string; minutes: number; label: string; taskId: string | null }[];
  /** "O que me travou?" */
  blocks: { id: string; date: string; at: string; reason: string; label: string; taskId: string | null }[];
  /** Tarefas em "Não agora": descansam só no dia `day`. */
  later: { day: string; ids: string[] };
  /** Fazer junto: 'auto' (pet, ou o avatar se não há pet), 'avatar' ou 'off' (cronômetro sozinho). */
  buddy: 'auto' | 'avatar' | 'off';
}

// ---------- Pessoas (N17) ----------
export type PersonGroup = 'familia' | 'amigos' | 'trabalho' | 'outros';
export interface Person {
  id: string;
  name: string;
  /** O que a pessoa é para você (mãe, melhor amigo…); texto livre. */
  relation: string;
  group: PersonGroup;
  /** Uma letra ou emoji no lugar da foto (vazio = primeira letra do nome). */
  emoji: string;
  /** Aniversário "MM-DD", ou null. */
  birthday: string | null;
  /** Ano de nascimento (opcional, para a idade). */
  birthYear: number | null;
  /** Por que ela importa (uma frase). */
  why: string;
  phone: string;
  /** Endereço: texto livre ou link do Google Maps (N17.8). */
  address: string;
  /** Dias em que você viu a pessoa ("Vi hoje"; AAAA-MM-DD, do mais novo ao mais antigo; até 30). */
  seen: string[];
  /** Dias em que você falou com a pessoa ("Falei hoje", N17.3; mesmo formato). */
  talked: string[];
  /** De quanto em quanto tempo quer ver ou falar, em dias (N17.3; 0 = sem lembrete). */
  every: number;
  /** Visita marcada (N17.3): vira compromisso na Agenda. */
  visit: { date: string; time: string } | null;
  createdAt: string;
}

/** M69: data especial (Diário › Memórias), lembrada todo ano no cartão "Datas chegando". */
export interface SpecialDate {
  id: string;
  /** "Namoro com Ana", "Mudei de casa". */
  title: string;
  /** Dia em que aconteceu (AAAA-MM-DD); o ano conta quantos anos fez. */
  date: string;
  /** Pessoa ligada (opcional). */
  personId: string | null;
  createdAt: string;
}

// ---------- Metamorfose (N13) ----------
export type MetaStatus = 'adiado' | 'recusado' | 'andamento' | 'ativa' | 'encerrada';
export type MetaIntensity = 'leve' | 'equilibrada' | 'intensa';

/** Uma edição da Metamorfose (ex.: 2027). Entrevista (1b), proposta (2a) e compromisso (2b). */
export interface Metamorfose {
  id: string;
  /** Só anual por enquanto (dados prontos para semestral depois). */
  type: 'anual';
  /** Ano planejado (ex.: 2027). */
  year: number;
  status: MetaStatus;
  /** Criada (AAAA-MM-DD). */
  createdAt: string;
  /** Começou (aceitou o convite). */
  startedAt: string | null;
  /** "Agora não": o convite volta neste dia. */
  snoozedUntil: string | null;
  intensity: MetaIntensity;
  /** Respostas da entrevista (id da pergunta → resposta). */
  answers: Record<string, string>;
  /** N13 pacote 2a: a proposta (rascunho até o aceite). null = ainda não aberta. */
  proposal: MetaProposal | null;
  /** N13 pacote 2b: o compromisso assinado. Assinar deixa a edição "ativa". null = ainda não assinado. */
  commitment: MetaCommitment | null;
  /** N13 pacote 6: confrontos com o chefe "O Excesso" (uma entrada por confronto: 1 = 3 meses, 2 = 6 meses, 3 = final). */
  bossFights: MetaBossFight[];
  /** N13 pacote 7: encerramento (retrospectiva congelada no dia). null = edição ainda aberta. */
  closing: MetaClosing | null;
  /** N13.1: desafios do mês aceitos durante o ano. */
  monthly: MetaMonthly[];
  /** N21A: edição pausada (null ou ausente = ativa). Pausar não apaga nada. */
  pause?: EventPause | null;
  /** N13.2: "Uma nova versão de mim" (frases, carta e o que se perdeu no tempo). null ou ausente = não feita. */
  self?: MetaSelf | null;
  /** N13.2: Primeiro passo hoje. Criado ao assinar; ausente = edição assinada antes, com o pet já nascido. */
  firstSteps?: MetaFirstSteps | null;
  /** N13.2 B: hábitos que pararam e recomeçaram menores durante o ano. */
  restarts?: MetaRestart[];
  /** N13.2 B: votos marcados à mão (frase → dias AAAA-MM-DD). Os automáticos são calculados. */
  votes?: Record<string, string[]>;
  updatedAt: string;
}

export interface MetaRestart {
  habitId: string;
  /** Nome antes de encolher. */
  name: string;
  /** Como voltou menor. */
  text: string;
  /** AAAA-MM-DD */
  at: string;
}

/** N13.2: de onde veio o que se perdeu no tempo. */
export type MetaLostKind = 'habito' | 'ciclo' | 'caixinha' | 'meta' | 'grande' | 'tarefa';
export type MetaLostChoice = 'retomar' | 'ir';
export interface MetaLost {
  /** `${kind}:${id}` */
  key: string;
  name: string;
  choice: MetaLostChoice;
  /** Como voltou menor (vazio em "Deixar ir"). */
  text: string;
  /** AAAA-MM-DD */
  at: string;
}
export interface MetaSelf {
  /** "Eu sou alguém que…" (sem o começo da frase; até 3). */
  phrases: string[];
  letter: string;
  /** Rascunho: escolhas ainda não aplicadas (chave → escolha). */
  picks: Record<string, MetaLostChoice>;
  /** Escolhas já aplicadas (registro da edição). */
  lost: MetaLost[];
  doneAt: string | null;
}
export interface MetaFirstStep {
  id: string;
  text: string;
  /** De qual escolha veio. */
  from: string;
  /** Até 5. */
  minutes: number;
  doneAt: string | null;
  /** Escrito pela pessoa. */
  own?: true;
}
export interface MetaFirstSteps {
  items: MetaFirstStep[];
  /** Dia em que o primeiro passo foi feito e o ovo nasceu; null = esperando. */
  hatchedAt: string | null;
}

/** N21A: pausa de um evento. `habits` = hábitos que o evento pausou (só esses voltam ao religar). */
export interface EventPause {
  /** AAAA-MM-DD */
  at: string;
  habits: string[];
}

/** N21A: um desafio posto num evento (peça). `createdId` = hábito ou tarefa criada. */
export interface EventPiece {
  id: string;
  text: string;
  kind: MetaChallengeKind;
  createdId: string;
  /** AAAA-MM-DD */
  at: string;
}

/** N21A: evento próprio (ex.: "Modo Caverna · 30 dias"). */
export interface Evento {
  id: string;
  name: string;
  /** Duração em dias; null = sem fim. */
  days: number | null;
  /** Começou (AAAA-MM-DD). */
  startedAt: string;
  /** null = ativo. */
  pause: EventPause | null;
  pieces: EventPiece[];
  /** N20B: método do Crescer que virou este evento (id em `metodos.ts`). */
  metodo?: string;
  createdAt: string;
  updatedAt: string;
}

export type MetaChallengeGroup = 'corpo' | 'mente' | 'rotina' | 'dinheiro' | 'relacoes' | 'vicios';
/** Todo dia = hábito a construir; parar de = hábito a abandonar; uma vez = tarefa. */
export type MetaChallengeKind = 'diario' | 'parar' | 'unico';

/** Um desafio do banco (N13.1). */
export interface MetaChallenge {
  id: string;
  text: string;
  group: MetaChallengeGroup;
  kind: MetaChallengeKind;
}

/** Desafio do mês aceito (N13.1): o texto fica guardado como estava; `createdId` = hábito ou tarefa criada. */
export interface MetaMonthly {
  /** AAAA-MM */
  month: string;
  text: string;
  kind: MetaChallengeKind;
  createdId: string;
  /** AAAA-MM-DD */
  at: string;
}

/** Uma linha da retrospectiva: título, texto e se deu certo (true), ficou pela metade (null) ou saiu (false). */
export interface MetaRetroLine {
  title: string;
  text: string;
  ok?: boolean | null;
}

/** Encerramento anual: a retrospectiva fica congelada como estava no dia, nunca recalculada. */
export interface MetaClosing {
  /** AAAA-MM-DD */
  closedAt: string;
  /** "O que levo deste ano" (opcional). */
  note: string;
  numbers: MetaRetroLine[];
  intent: MetaRetroLine[];
  evolution: MetaRetroLine[];
}

/** Último resultado de um confronto com "O Excesso": avanço médio dos objetivos grandes da edição no dia. */
export interface MetaBossFight {
  n: 1 | 2 | 3;
  /** AAAA-MM-DD */
  at: string;
  /** 0 a 100 */
  pct: number;
  won: boolean;
}

/** Texto assinado com nome e data. Pode ser revisto: a versão anterior vai para `past`. Não vira cobrança. */
export interface MetaCommitment {
  text: string;
  name: string;
  /** AAAA-MM-DD */
  signedAt: string;
  /** Versões anteriores, da mais antiga para a mais nova. */
  past: { text: string; name: string; signedAt: string }[];
}

/** Hábito ou ciclo atual na proposta: segue como está, pausa ou entra na Metamorfose. */
export type MetaChoice = 'manter' | 'pausar' | 'integrar';

export interface MetaProposal {
  /** Hábitos pequenos novos escolhidos (nomes); viram hábitos no Núcleo ao aceitar. */
  newHabits: string[];
  /** Hábito ou ciclo atual (id) → escolha. Sem entrada = manter. */
  choices: Record<string, MetaChoice>;
  /** N13.1: desafios "parar de" (viram hábitos a abandonar; contam na carga). Ausente em dados antigos = []. */
  quits: string[];
  /** N13.1: desafios "uma vez" (viram tarefas; não contam na carga). */
  once: string[];
  /** Objetivos principais (até 3); ao aceitar, viram objetivos grandes (N10.2, ids em `created`). */
  goals: string[];
  /** O que o aceite criou (hábitos novos e modelo de dia), para mostrar e ligar depois. */
  created: string[];
  /** Dia do aceite (AAAA-MM-DD); null = rascunho. */
  acceptedAt: string | null;
}

// ---------- Objetivos grandes (N10.2) ----------
export type BigGoalPriority = 'alta' | 'media' | 'baixa';

export interface BigGoal {
  id: string;
  title: string;
  /** AAAA-MM-DD, opcional. */
  deadline: string | null;
  priority: BigGoalPriority;
  /** Como saber que concluiu. */
  criterion: string;
  note: string;
  /** Metas ligadas (`${kind}:${refId}`, como em `allGoals`); a meta continua morando no módulo dela. */
  links: string[];
  /** AAAA-MM-DD; preenchido = vai para Concluídos. */
  doneAt: string | null;
  createdAt: string;
  /** De onde veio (`metamorfose:<id>`) ou vazio. */
  source: string;
}

// ---------- Saúde (N1) ----------
export type SleepFeel = 'bem' | 'medio' | 'cansado';

/** Uma noite de sono, guardada pelo dia em que acordou. */
export interface SleepEntry {
  /** Hora de dormir e de acordar (HH:MM). */
  bed: string;
  wake: string;
  feel: SleepFeel | null;
}

/** M60: "Vou dormir" tocado e ainda sem "Acordei" (dia e hora em que deitou). */
export interface SleepOpen {
  date: string;
  bed: string;
}

/** M60: um cochilo (HH:MM), separado da noite. */
export interface Nap {
  start: string;
  end: string;
}

/** Dieta (N1.2). */
export type DietMark = 'segui' | 'parte' | 'fugi';
export type DietSource = 'nutri' | 'eu';

export interface DietMeal {
  id: string;
  /** Café da manhã, Almoço… */
  name: string;
  /** HH:MM ou vazio. */
  time: string;
  /** O que comer (a 1ª opção). */
  food: string;
  /** Outras opções ("ou isto"). */
  alts: string[];
  /** Receitas de Listas ligadas a esta refeição (ids). A receita mora em Listas. */
  recipes: string[];
}

/** Variação do plano (ex.: dia de treino). Sem "dias diferentes", o plano tem uma só. */
export interface DietVariant {
  id: string;
  name: string;
  /** Dias da semana (0 = domingo) em que vale. */
  days: number[];
  meals: DietMeal[];
}

export interface DietPlan {
  id: string;
  name: string;
  source: DietSource;
  /** Nutricionista e data da consulta (opcionais). */
  nutri: string;
  consultDate: string | null;
  notes: string;
  /** Dias diferentes ligado: usa as variações por dia da semana. */
  split: boolean;
  variants: DietVariant[];
  createdAt: string;
}

/** Uma refeição marcada no dia. */
export interface DietLog {
  mark: DietMark;
  /** Qual opção comeu (0 = a principal). */
  option: number;
}

export interface DietData {
  plans: DietPlan[];
  activeId: string | null;
  /** Dia (AAAA-MM-DD) → refeição (id) → marcação. */
  log: Record<string, Record<string, DietLog>>;
  /** Variação escolhida à mão num dia (dia → id). */
  dayVariant: Record<string, string>;
  /** O que comeu fora do plano (dia → texto). */
  extras: Record<string, string>;
}

/** Remédio (N1.3). O app só registra: nada de dose sugerida. */
export interface Medicine {
  id: string;
  name: string;
  /** Texto livre: "1 comprimido", "10 gotas". */
  dose: string;
  /** Horários do dia (HH:MM), em ordem. */
  times: string[];
  /** Dias da semana (0 = domingo); todos = uso diário. */
  days: number[];
  /** Começo e fim do tratamento (AAAA-MM-DD); fim null = uso contínuo. */
  start: string;
  end: string | null;
  notes: string;
  /** Aviso no Google Agenda em cada horário (se a conta Google estiver ligada). */
  remind: boolean;
  /** "A cada X horas" (4, 6, 8, 12 ou 24): os horários são calculados a partir de `first`. null = horários fixos. */
  every: number | null;
  /** Hora da primeira dose (com `every`). No primeiro dia, só entram as doses a partir dela. */
  first: string;
  /** "Por quantos dias": o fim é calculado (com `every`, o último dia completa as doses). null = usa `end`. */
  forDays: number | null;
  /** 4B: ciclo com pausa ("21 dias sim, 7 não"), contado a partir de `start`. null = sem pausa. */
  cycle: { on: number; off: number } | null;
  /** 4B: estoque (opcional). `left` = quantos sobram, `per` = quantos vão por vez, `box` = quantos vieram na última compra. */
  stock: { left: number; per: number; box: number } | null;
  createdAt: string;
}

/** Consultas, exames e check-ups (N1.4). */
export type ApptKind = 'consulta' | 'dentista' | 'exame' | 'checkup' | 'outro';

export interface Appointment {
  id: string;
  kind: ApptKind;
  /** Especialidade, nome do exame ou motivo curto (ex.: "Cardiologista", "Hemograma"). */
  title: string;
  /** Profissional ou clínica. */
  who: string;
  place: string;
  /** AAAA-MM-DD; null = ainda a marcar. */
  date: string | null;
  time: string;
  /** O que levar (jejum, exames antigos…). */
  bring: string;
  notes: string;
  done: boolean;
  /** Como foi / resultado (texto). */
  result: string;
  /** Check-up que se repete ao qual esta consulta pertence. */
  routineId: string | null;
  createdAt: string;
}

/** Check-up que se repete (ex.: dentista a cada 6 meses). */
export interface CheckupRoutine {
  id: string;
  label: string;
  kind: ApptKind;
  months: number;
  /** Última vez feita (AAAA-MM-DD); null = ainda não registrada. */
  last: string | null;
}

/** Peso e medidas (N1.5): escondidos por padrão. */
export interface BodyEntry {
  id: string;
  date: string;
  /** Campo (ex.: "Peso") → valor. */
  values: Record<string, number>;
}

export interface BodyData {
  show: boolean;
  /** Campos e unidades, na ordem (ex.: Peso kg, Cintura cm). */
  fields: { name: string; unit: string }[];
  entries: BodyEntry[];
}

/** M64: faixa de um plano de sono (HH:MM; o fim pode passar da meia-noite). */
export type SleepBandKind = 'noite' | 'cochilo' | 'outro';
export interface SleepBand {
  kind: SleepBandKind;
  start: string;
  end: string;
}

/** M64: plano de sono. Começa na noite de `start` e conta os `days` dias seguintes. */
export interface SleepPlan {
  id: string;
  name: string;
  /** Primeira noite (AAAA-MM-DD). */
  start: string;
  days: number;
  bands: SleepBand[];
  note: string;
  /** Encerrado antes da hora (`days` vira os dias que contaram). */
  ended: boolean;
  /** Já viu o resultado (sai do Hoje). */
  seen: boolean;
  createdAt: string;
}

export interface HealthData {
  /** Consultas, exames e check-ups (N1.4). */
  appts: Appointment[];
  routines: CheckupRoutine[];
  /** Peso e medidas (N1.5). */
  body: BodyData;
  /** Dieta (N1.2). */
  diet: DietData;
  /** Remédios (N1.3). */
  meds: Medicine[];
  /** Doses tomadas: dia → "idDoRemédio@HH:MM" → hora em que marcou (HH:MM). */
  taken: Record<string, Record<string, string>>;
  /** Hábito "tomar remédio" ligado: marcado sozinho quando todas as doses do dia foram tomadas. */
  medsHabitId: string | null;
  /** E79: hábito "seguir a dieta" ligado: marcado sozinho com o dia todo respondido e no máximo 1 exceção. */
  dietHabitId: string | null;
  /** E79: hábito "dormir no horário" ligado: marcado sozinho ao deitar até o horário dele. */
  sleepHabitId: string | null;
  water: {
    /** Meta do dia e quanto soma cada toque (ml). Valem só sem hábito ligado. */
    goal: number;
    step: number;
    /** Quanto bebeu por dia (AAAA-MM-DD → ml), sem hábito ligado. */
    days: Record<string, number>;
    /** Hábito do Núcleo ligado: o número mora nele (um lugar só). */
    habitId: string | null;
    /** Já perguntou se quer ligar o hábito de água que existia. */
    asked: boolean;
  };
  /** Sono por dia em que acordou (AAAA-MM-DD). */
  sleep: Record<string, SleepEntry>;
  /** M60: noite em aberto (tocou "Vou dormir"). */
  sleepOpen: SleepOpen | null;
  /** M60: cochilos por dia; não entram na média da noite. */
  naps: Record<string, Nap[]>;
  /** M60: cochilo em andamento (dia e hora de começo). */
  napOpen: { date: string; start: string } | null;
  /** M64: meta de sono por dia em minutos (noite + cochilos). Nos dias de um plano, vale o total dele. */
  sleepGoal: number;
  /** M64: planos de sono (o em andamento e os que acabaram). */
  sleepPlans: SleepPlan[];
}

export type Collection = 'tasks' | 'events' | 'habits' | 'notes' | 'journal' | 'categories' | 'cards' | 'incomeSources' | 'boxes' | 'lists' | 'listCategories' | 'stores' | 'vouchers' | 'workoutPlans';

// ---------- Carreira (N8) ----------
/** Etapas em andamento e jeitos de encerrar uma vaga. */
export type JobStage = 'interesse' | 'enviei' | 'entrevista' | 'proposta';
export type JobOutcome = 'contratado' | 'naopassei' | 'desisti';

export interface JobApp {
  id: string;
  company: string;
  role: string;
  link: string;
  /** Texto livre: "R$ 8.000", "a combinar". */
  salary: string;
  notes: string;
  stage: JobStage;
  /** Próximo passo: o que fazer, e quando (AAAA-MM-DD, HH:MM). */
  next: string;
  nextDate: string | null;
  nextTime: string;
  /** Compromisso criado na Agenda para o próximo passo. */
  eventId: string | null;
  /** Encerrada: como e quando. */
  outcome: JobOutcome | null;
  closedAt: string | null;
  /** Mudanças de etapa (a mais recente por último). */
  history: { stage: JobStage | JobOutcome; date: string }[];
  /** N9.3b: currículo e outros arquivos enviados. */
  files?: FileRef[];
  createdAt: string;
}

/** Mudança no trabalho: entrada, promoção, aumento, novo emprego. A mais recente é o trabalho atual. */
export type CareerChangeKind = 'entrada' | 'promocao' | 'aumento' | 'novoemprego';
export interface CareerChange {
  id: string;
  date: string;
  kind: CareerChangeKind;
  role: string;
  company: string;
  /** Salário mensal em reais (0 = não informado). */
  salary: number;
  note: string;
}

export type MeetingKind = 'reuniao' | 'umum' | 'apresentacao' | 'feedback' | 'avaliacao';
export interface Meeting {
  id: string;
  kind: MeetingKind;
  title: string;
  /** Com quem (pessoa, equipe, setor). */
  with: string;
  date: string;
  time: string;
  /** Pauta e anotações. */
  notes: string;
  /** Combinados (o que ficou para fazer). */
  todos: { id: string; text: string; done: boolean }[];
  /** Link dos slides ou do material. */
  link: string;
  /** N9.3b: slides e materiais anexados. */
  files?: FileRef[];
  /** Repete a cada N dias (0 = não repete). */
  repeatDays: number;
  /** Projetos do trabalho ligados a esta reunião. */
  projectIds: string[];
  /** Já criou a próxima da série. */
  nextCreated: boolean;
  /** Adiada: a data em que estava marcada (o dia fixo da série). null = não adiada. */
  originalDate: string | null;
  eventId: string | null;
  /** 🔔 Me lembrar (N3): aviso da reunião no Google Agenda. */
  remind: boolean;
}

export type ProjectStatus = 'andando' | 'parado' | 'concluido';
export interface WorkProject {
  id: string;
  name: string;
  /** Área ou setor (ex.: repasse, contratos de prestadores). */
  area: string;
  deadline: string | null;
  status: ProjectStatus;
  /** Entregas: o que precisa sair, com data opcional. */
  deliveries: { id: string; text: string; date: string | null; done: boolean }[];
  notes: string;
  link: string;
  createdAt: string;
}

export type ResumeKind = 'experiencia' | 'formacao' | 'curso' | 'idioma' | 'habilidade' | 'conquista';

/** Item do currículo (N8.3): experiência, formação, curso/certificado, idioma, habilidade ou conquista. */
export interface ResumeItem {
  id: string;
  kind: ResumeKind;
  /** Cargo, curso, idioma, habilidade ou a conquista em si. */
  title: string;
  /** Empresa, instituição ou plataforma. */
  org: string;
  /** AAAA-MM (ou vazio). */
  from: string;
  /** AAAA-MM; vazio = até hoje (ou sem data). */
  to: string;
  /** Detalhes, nível (idioma) ou resultado (conquista: "reduzi o tempo X em 30%"). */
  note: string;
  /** Veio de um ciclo concluído em Estudos. */
  cycleId: string | null;
  createdAt: string;
}

/** M22: dados do topo do currículo. Nome vazio = nome do perfil. */
export interface CvHead {
  name: string;
  headline: string;
  email: string;
  phone: string;
  city: string;
  link: string;
  summary: string;
}

export interface CareerData {
  jobs: JobApp[];
  changes: CareerChange[];
  meetings: Meeting[];
  projects: WorkProject[];
  resume: ResumeItem[];
  /** M22: topo do currículo em PDF (contato e resumo). */
  cvHead: CvHead;
  /** Metas de carreira (N10.1): moram em Objetivos, área Carreira. */
  goals: CareerGoal[];
}

/** Meta própria de Objetivos: onde quer chegar, com prazo opcional e passos.
 * E5: mora em Objetivos, na área Carreira ou Você (as metas curtas e longas do Você vieram para cá). */
export interface CareerGoal {
  id: string;
  /** Área em Objetivos. Padrão: carreira. */
  area: 'carreira' | 'voce';
  title: string;
  note: string;
  /** AAAA-MM-DD */
  deadline: string | null;
  steps: { id: string; text: string; done: boolean }[];
  /** AAAA-MM-DD */
  doneAt: string | null;
  createdAt: string;
}

/** M54: um bloco de horário de um modelo de dia. */
export interface RoutineBlock {
  id: string;
  /** HH:MM */
  start: string;
  /** HH:MM (pode passar da meia-noite). */
  end: string;
  name: string;
  /** '' livre · 'pratica:<link>' · 'habito:<id>' · 'estudos' · 'lista:<id>' · 'sono'. */
  link: string;
  color: string;
  /**
   * Ajustes do M54: bloco flexível. Sem valor = hora marcada.
   * 'janela' = "fazer entre start e end" (sem hora certa dentro dela); 'quando' = "quando der" (sem horário).
   */
  flex?: BlockFlex;
  /** M54.4: 🔔 Me lembrar: aviso no Google Agenda na hora em que o bloco começa (desligado por padrão). */
  remind?: boolean;
  /** N21B.1 (M74): o que o bloco gera na Agenda no dia. Sem valor = nada. Compromisso só com horário. */
  gen?: BlockGen;
  /** N21B.1: subtarefas (cada uma vira uma tarefa). Vazio = uma tarefa com o nome do bloco. */
  subs?: string[];
}

export type BlockGen = 'tarefa' | 'compromisso';

export type BlockFlex = 'janela' | 'quando';

/** M54: modelo de dia ("Dia de estudos", "Dia livre"…). */
export interface DayModel {
  id: string;
  name: string;
  color: string;
  /** "Todos os dias": os blocos dele entram em qualquer dia (rituais com horário). */
  base: boolean;
  blocks: RoutineBlock[];
  /** Hábitos que este modelo não mostra na faixa "Durante o dia". */
  hideHabits: string[];
  /** M54.3: fechamento com opções (noite longa, noite curta…). Com 2 ou mais, você escolhe na hora. */
  nights: NightOption[];
  /** M54.3: a partir de quando o Início pergunta "Como vai ser a noite?" (HH:MM). */
  nightAt: string;
  /** N21B.2: modelo gerado por um evento próprio (id do evento). Os blocos entram em todo dia, como o "Todos os dias". */
  evento?: string;
  /** N21B.2: evento pausado: os blocos do modelo não entram no dia (as tarefas abertas que geraram saem). */
  off?: boolean;
}

/** M54.3: uma opção de noite do modelo ("Noite longa"), com os blocos dela. */
export interface NightOption {
  id: string;
  name: string;
  blocks: RoutineBlock[];
}

export interface Rotinas {
  models: DayModel[];
  /** Modelo de cada dia da semana (0 = domingo); '' = sem modelo. */
  week: string[];
  /** Troca só de um dia (AAAA-MM-DD → id do modelo). */
  overrides: Record<string, string>;
  /** Dias pulados (sem adiar nada). */
  skipped: string[];
  /** M54.2: feito ✓ ou pulei de cada bloco, por dia (AAAA-MM-DD → id do bloco → situação). */
  marks: Record<string, Record<string, BlockMark>>;
  /** M54.3: noite escolhida em cada dia (AAAA-MM-DD → id da opção de noite). */
  nights: Record<string, string>;
  /** M54.5: blocos ajustados só num dia (AAAA-MM-DD → id do bloco → pedaços com horário). 1 pedaço = empurrado; 2 = dividido. */
  moves: Record<string, Record<string, BlockPiece[]>>;
  /** Ajustes do M54: começo leve (2 primeiras semanas, só os blocos âncora cobram). */
  light: RoutineLight;
  /**
   * Ajustes do M54 (aprender com o uso): "<id do bloco>><dia>" = mudou de horário por uma sugestão (só conta o que veio depois);
   * "<id do bloco>@<HH:MM>" = "Agora não" de antes do M53.2 (hoje fica em `profile.suggest.no`).
   */
  tips: string[];
  /** N21B.1: o que a rotina já criou na Agenda hoje (dia → chaves), para não recriar o que você apagou. */
  made: Record<string, string[]>;
  /** E79: blocos que ficaram feitos por outro registro (hábito, água, Já treinei), por dia. Não dão XP de novo. */
  auto: Record<string, string[]>;
  /** E79: quanto o Feito somou no hábito com quantidade (dia → bloco → quantidade), para o Desfazer tirar só isso. */
  filled: Record<string, Record<string, number>>;
}

/** Começo leve: desde quando, os nomes dos blocos âncora (minúsculos) e se foi encerrado antes. */
export interface RoutineLight {
  since: string;
  anchors: string[];
  off: boolean;
}

/** M54.5: um pedaço de bloco ajustado (Ajustar: divide ou empurra). */
export interface BlockPiece {
  start: string;
  end: string;
}

/** M54.2: situação de um bloco no dia (sem marca = ainda não). Pulei não é falha. */
export type BlockMark = 'feito' | 'pulei';

/** Dia livre ligado: o dia, o modelo de rotina que estava escolhido antes e os hábitos pausados por ele. */
export interface FreeDay {
  day: string;
  model: string | null;
  habits: string[];
}

/** E71: telas com a troca Ver em grade / Ver em lista no ⋮ (Treino e Mente usam `practiceView`; Notas, `notesView`). */
export type ListScreen = 'metas' | 'pessoas' | 'notebooks';
/** E103: as telas novas da troca; estas começam em lista e a grade é escolha. */
export type GridScreen = 'contas' | 'cartoes' | 'caixinhas' | 'listas' | 'grandes' | 'ciclos' | 'vagas';
