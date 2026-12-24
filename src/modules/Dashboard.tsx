import { type CardDef } from '../Cards';
import { WidgetGrid } from '../WidgetGrid';
import { HOME_INVITES, HOME_WIDGETS, homeGrid, isInvite } from '../homeCards';
import { addWidget, type WSlot } from '../widgetGrid';
import { go } from '../router';
import { usePageMenu } from '../PageMenu';
import { useMemo, useState, type ReactNode } from 'react';
import { setHeadSlot, useDesktop, useWideScreen } from '../wide';
import { arrange } from '../cardLayout';
import { useStore } from '../store';
import { habitsOfDay } from '../habits';
import { UNLOCK_DAYS, unlockProgress } from '../journey';
import { RoutineWidget } from './RotinaWidgets';
import { JobsWidget } from './VagasWidget';
import { openBills } from '../finance';
import { addDays, formatLongDate, greeting, relativeDay, toISO, todayISO } from '../utils';
import { Icon, type IconName } from '../ui';
import { AskCard, ForYou, Interview } from './Voce';
import { JournalWidget, MoodWidget, QuickNoteWidget } from './DiarioWidgets';
import { TodayTextWidget } from './CrescerWidget';
import { StudyNowWidget } from './EstudosWidgets';
import { GoalsWidget } from './ObjetivosWidgets';
import { MedsWidget, SleepWidget, WaterWidget } from './SaudeWidgets';
import { PinnedLists } from './Listas';
import { ListWidget } from './ListWidgets';
import { isListWidget, listWidgetId, widgetLists } from '../listWidgets';
import { JournalRhythmCard, SetupInvite } from './Montagem';
import { OfflineCard } from './Pessoas';
import { WidgetHintCard } from './SugestaoWidgets';
import { isHidden } from '../setup';
import { useLocked } from '../Cadeado';
import { cardLocked, pinModuleOf } from '../trancados';
import { homeCard } from '../jornada/rules';
import { avatarIcon } from '../jornada/catalog';
import { homeCardOn } from '../widgets';
import { ModesSheet } from '../AvisosWidgets';
import { CalendarWidget, NextTodayWidget, TasksWidget } from './AgendaWidgets';
import { HabitsTodayWidget, PracticesWidget, StreakWidget } from './NucleoWidgets';
import { NowWidget } from './Destravar';
import { TempoWidget } from './Tempo';
import { InicioGuideSheet } from './InicioGuia';
import { NewsCard, NewsSheet } from './Novidades';
import { MetaInviteCard } from './Metamorfose';
import { FreeDayCard, FreeDaySheet } from './DiaLivre';
import { freeInMenu } from '../diaLivre';
import { BalancesWidget, BillsWidget, BudgetWidget, ConfirmWidget, LeftoverWidget, SaveWidget, VoucherWidget } from './financas/FinWidgets';
import { BirthdayHomeCard, MissHomeCard } from './Pessoas';

function greetingEmoji(): string {
  const h = new Date().getHours();
  return h >= 5 && h < 12 ? '☀️' : h >= 12 && h < 18 ? '🌤️' : '🌙';
}

/** Cartões do Início que pertencem a um módulo (somem se ele estiver guardado). */
const OF_MODULE: Record<string, string> = { objetivos: 'objetivos', estudos: 'estudos', guardar: 'financas', orcamento: 'financas', vale: 'financas', listas: 'arquivo', ritmo: 'diario', revisao: 'objetivos', anotar: 'arquivo', paravoce: 'objetivos', saude: 'saude', agenda: 'agenda', aniversario: 'pessoas', crescer: 'crescer', agora: 'destravar', sugestao: 'nucleo' };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * Cartões do Início, montados num lugar só (E35.2): o Início e a coluna "Sempre à vista" do computador usam os mesmos.
 * Devolve os cartões já sem os de módulos guardados e a entrevista (quando aberta pelo cartão "Complete seu perfil").
 */
export function useHomeCards(): { cards: CardDef[]; extra: ReactNode } {
  const { data } = useStore();
  const locked = useLocked(); // C33: os cartões dos módulos trancados saem
  const [interview, setInterview] = useState(false);
  const p = data.profile;
  const today = todayISO();

  const dueSoon = useMemo(() => openBills(data, addDays(today, 7), today), [data, today]);
  const journal = useMemo(() => [...data.journal].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 2), [data.journal]);
  const journey = unlockProgress(data, today);
  const nucleo = habitsOfDay(data.habits, today);
  const routine = [...nucleo.rituals, ...nucleo.building];
  const routineDone = routine.filter((h) => h.checks.includes(today)).length;
  const eventsToday = data.events.filter((e) => e.date === today).length;
  const pendingTasks = data.tasks.filter((t) => !t.done).length;
  const lastEntry = journal[0];
  const lastEntryLabel = lastEntry ? relativeDay(toISO(new Date(lastEntry.createdAt))).toLowerCase() : null;
  const allDay: { to: string; icon: IconName; title: string; text: string }[] = [
    { to: 'agenda', icon: 'calendar', title: 'Agenda', text: eventsToday ? `${plural(eventsToday, 'compromisso', 'compromissos')} hoje` : 'Nenhum compromisso hoje' },
    { to: 'financas', icon: 'wallet', title: 'Finanças', text: dueSoon.length ? `${plural(dueSoon.length, 'conta próxima', 'contas próximas')} do vencimento` : 'Nenhuma conta vencendo nos próximos dias' },
    { to: 'diario', icon: 'book', title: 'Diário', text: lastEntryLabel ? `Último registro: ${lastEntryLabel}` : 'Nenhum registro ainda' },
    { to: 'tarefas', icon: 'tasks', title: 'Tarefas', text: pendingTasks ? plural(pendingTasks, 'tarefa pendente', 'tarefas pendentes') : 'Nenhuma tarefa pendente' },
    {
      to: 'jornada',
      icon: journey.unlocked ? 'sword' : 'lock',
      title: 'Jornada',
      text: journey.unlocked ? 'Desbloqueada — veja seu nível' : `${journey.active} de ${UNLOCK_DAYS} dias com registro para desbloquear`,
    },
    { to: 'nucleo/rituais', icon: 'sprout', title: 'Corpo e mente', text: routine.length ? `${routineDone} de ${routine.length} rituais e hábitos feitos` : 'Nada programado para hoje' },
  ];

  // Módulos guardados (desligados na montagem) saem do "Seu dia" e dos cartões do Início.
  // N2.2: com o Modo Jornada ligado, a Jornada tem o próprio cartão; desligado, nada de jogo no Início.
  const journeyRow = !journey.unlocked || data.settings.journeyChoice === null;
  const day = allDay.filter((d) => !isHidden(data, d.to) && !locked.includes(pinModuleOf(d.to) ?? '') && (d.to !== 'jornada' || journeyRow));
  const off = (mod: string) => isHidden(data, mod);

  // E69 parte 2: backup e sincronização viraram só aviso (no sino).

  const cards: CardDef[] = [
    // E81 Diário: Humor do dia, Meu diário e Anotar (novo, começa fora da grade) com desenho próprio em P, M e G.
    { id: 'humor', label: 'Humor do dia', node: <MoodWidget size="G" />, sizes: { P: <MoodWidget size="P" />, M: <MoodWidget size="M" />, G: <MoodWidget size="G" /> } },
    // E81 (2D): era o cartão fixo do topo (M54.2); virou widget (some sem rotina no dia).
    { id: 'rotina', label: 'Rotina de agora', node: <RoutineWidget size="G" />, sizes: { P: <RoutineWidget size="P" />, M: <RoutineWidget size="M" />, G: <RoutineWidget size="G" /> } },
    // Dia livre (modo "meter o loko"): o convite, ou a faixa de "Nada te cobra hoje".
    { id: 'livre', label: 'Dia livre', node: (
      <FreeDayCard />
    ) },
    // E81 Saúde: o antigo "Saúde (água e sono)" virou Água (mesmo id); Sono entra ao lado; Remédios começa fora da grade.
    { id: 'saude', label: 'Água', node: <WaterWidget size="G" />, sizes: { P: <WaterWidget size="P" />, M: <WaterWidget size="M" />, G: <WaterWidget size="G" /> } },
    { id: 'sono', label: 'Sono', node: <SleepWidget size="G" />, sizes: { P: <SleepWidget size="P" />, M: <SleepWidget size="M" />, G: <SleepWidget size="G" /> } },
    { id: 'remedios', label: 'Remédios', node: null, sizes: { P: <MedsWidget size="P" />, M: <MedsWidget size="M" />, G: <MedsWidget size="G" /> } },
    // N13: convite da Metamorfose (1º/12 a 31/01), some fora da época ou com Eventos especiais desligado.
    { id: 'metamorfose', label: 'Convite da Metamorfose', node: (
      <MetaInviteCard />
    ) },
    { id: 'montagem', label: 'Monte o app do seu jeito', node: (
      <SetupInvite />
    ) },
    { id: 'sugestao', label: 'Sugestão de widgets', node: (
      <WidgetHintCard />
    ) },
    { id: 'ritmo', label: 'Convite do Diário', node: (
      <JournalRhythmCard />
    ) },
    // N17.4: frase leve de vida fora do celular (de vez em quando).
    { id: 'fora', label: 'Vida fora do celular', node: (
      <OfflineCard />
    ) },
    { id: 'perfil', label: 'Complete seu perfil', node: (
      <AskCard onAnswer={() => setInterview(true)} />
    ) },
    { id: 'dia', label: 'Seu dia', lock: 'keep', node: (
      <section className="card raised">
        <div className="card-head">
          <h2>Seu dia</h2>
        </div>
        <ul className="day-list">
          {day.map((d) => (
            <li key={d.title}>
              <a href={`#/${d.to}`}>
                <Icon name={d.icon} size={22} />
                <span>
                  <strong>{d.title}</strong>
                  <span className="muted">{d.text}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    ) },
    // E69 parte 2: widget Agenda (Semana · Mês). E81: o "Atalhos dos módulos" saiu.
    // E81, módulo 2: widgets da Agenda com desenho próprio em P, M e G (o G também serve à coluna do computador).
    { id: 'agenda', label: 'Semana · Mês', node: <CalendarWidget size="G" />, sizes: { P: <CalendarWidget size="P" />, M: <CalendarWidget size="M" />, G: <CalendarWidget size="G" /> } },
    { id: 'jornada', label: 'Jornada', node: (
      !off('jornada') && <JourneyCard />
    ) },
    // E81, Finanças parte 2: Orçamento, Vale e Guardar hoje com desenho próprio em P, M e G (os cartões antigos saíram).
    { id: 'orcamento', label: 'Orçamento', node: null, sizes: { P: <BudgetWidget size="P" />, M: <BudgetWidget size="M" />, G: <BudgetWidget size="G" /> } },
    { id: 'vale', label: 'Vale', node: null, sizes: { P: <VoucherWidget size="P" />, M: <VoucherWidget size="M" />, G: <VoucherWidget size="G" /> } },
    { id: 'guardar', label: 'Guardar hoje (caixinhas)', node: null, sizes: { P: <SaveWidget size="P" />, M: <SaveWidget size="M" />, G: <SaveWidget size="G" /> } },
    { id: 'listas', label: 'Listas fixadas', node: (
      <PinnedLists />
    ) },
    // E81, Objetivos: desenho próprio em P, M e G (o cartão antigo saiu).
    { id: 'objetivos', label: 'Objetivos', node: <GoalsWidget size="G" />, sizes: { P: <GoalsWidget size="P" />, M: <GoalsWidget size="M" />, G: <GoalsWidget size="G" /> } },
    // E81, Estudos: desenho próprio em P, M e G. M72b: virou "Estudos hoje" (próximo tópico + revisões).
    { id: 'estudos', label: 'Estudos hoje', node: <StudyNowWidget size="G" />, sizes: { P: <StudyNowWidget size="P" />, M: <StudyNowWidget size="M" />, G: <StudyNowWidget size="G" /> } },
    { id: 'paravoce', label: 'Para você', node: (
      <ForYou />
    ) },
    { id: 'aniversario', label: 'Próximo aniversário', node: (
      <BirthdayHomeCard />
    ) },
    { id: 'faztempo', label: 'Faz tempo que não vê', node: (
      <MissHomeCard />
    ) },
    { id: 'revisao', label: 'Hora da revisão', node: (
      (new Date().getDay() === 0 || new Date().getDay() === 1) && (
        <a className="card review-cta" href="#/objetivos/revisoes">
          <Icon name="calendarCheck" size={26} />
          <span>
            <strong>Hora da revisão semanal</strong>
            <span className="muted small">Veja como foi a semana em todas as áreas e anote o que ajustar.</span>
          </span>
          <Icon name="right" size={18} />
        </a>
      )
    ) },
    // E81, módulo 1: widgets de Finanças com desenho próprio em P, M e G (o cartão antigo saiu).
    { id: 'mes', label: 'Sobra do mês', node: null, sizes: { P: <LeftoverWidget size="P" />, M: <LeftoverWidget size="M" />, G: <LeftoverWidget size="G" /> } },
    { id: 'contas', label: 'Contas a vencer', node: null, sizes: { P: <BillsWidget size="P" />, M: <BillsWidget size="M" />, G: <BillsWidget size="G" /> } },
    { id: 'saldos', label: 'Saldos', node: null, sizes: { P: <BalancesWidget size="P" />, M: <BalancesWidget size="M" />, G: <BalancesWidget size="G" /> } },
    { id: 'confirmar', label: 'Confirmações', node: null, sizes: { P: <ConfirmWidget size="P" />, M: <ConfirmWidget size="M" />, G: <ConfirmWidget size="G" /> } },
    { id: 'diario', label: 'Meu diário', node: <JournalWidget size="G" />, sizes: { P: <JournalWidget size="P" />, M: <JournalWidget size="M" />, G: <JournalWidget size="G" /> } },
    { id: 'anotar', label: 'Anotar', node: null, sizes: { P: <QuickNoteWidget size="P" />, M: <QuickNoteWidget size="M" />, G: <QuickNoteWidget size="G" /> } },
    // N20C: Leitura do dia, o texto do dia do Crescer.
    { id: 'crescer', label: 'Leitura do dia', node: null, sizes: { P: <TodayTextWidget size="P" />, M: <TodayTextWidget size="M" />, G: <TodayTextWidget size="G" /> } },
    { id: 'compromissos', label: 'Próximo e hoje', node: <NextTodayWidget size="G" />, sizes: { P: <NextTodayWidget size="P" />, M: <NextTodayWidget size="M" />, G: <NextTodayWidget size="G" /> } },
    { id: 'tarefas', label: 'Tarefas', node: <TasksWidget size="G" />, sizes: { P: <TasksWidget size="P" />, M: <TasksWidget size="M" />, G: <TasksWidget size="G" /> } },
    { id: 'agora', label: 'Agora só isso', node: null, sizes: { P: <NowWidget size="P" />, M: <NowWidget size="M" /> } },
    // E81 (2D): Vagas, com Etapa › num toque.
    { id: 'vagas', label: 'Vagas', node: null, sizes: { P: <JobsWidget size="P" />, M: <JobsWidget size="M" />, G: <JobsWidget size="G" /> } },
    { id: 'nucleo', label: 'Hábitos de hoje', node: <HabitsTodayWidget size="G" />, sizes: { P: <HabitsTodayWidget size="P" />, M: <HabitsTodayWidget size="M" />, G: <HabitsTodayWidget size="G" /> } },
    { id: 'pratica', label: 'Práticas da semana', node: <PracticesWidget size="G" />, sizes: { P: <PracticesWidget size="P" />, M: <PracticesWidget size="M" />, G: <PracticesWidget size="G" /> } },
    { id: 'tempo', label: 'Tempo', node: <TempoWidget size="G" />, sizes: { P: <TempoWidget size="P" />, M: <TempoWidget size="M" />, G: <TempoWidget size="G" /> } },
    { id: 'sequencia', label: 'Sequência', node: null, sizes: { P: <StreakWidget size="P" />, M: <StreakWidget size="M" />, G: <StreakWidget size="G" /> } },
    // 16/12: um widget por lista (as receitas ficam de fora), escolhido em "+ Adicionar widget" › Notas.
    ...widgetLists(data).map((l): CardDef => ({
      id: listWidgetId(l.id),
      label: l.name,
      node: null,
      sizes: { P: <ListWidget listId={l.id} size="P" />, M: <ListWidget listId={l.id} size="M" />, G: <ListWidget listId={l.id} size="G" /> },
    })),
  ];

  return {
    // E69: o que está como aviso (ou desligado) em "Avisos e widgets" não aparece como cartão.
    cards: cards.filter((c) => {
      const mod = isListWidget(c.id) ? 'arquivo' : OF_MODULE[c.id];
      return !cardLocked(locked, c.id) && (!mod || !off(mod)) && homeCardOn(data.settings.notices.modes, c.id);
    }),
    extra: interview ? <Interview start={p.onboarding.step} onClose={() => setInterview(false)} /> : null,
  };
}

export function Dashboard() {
  const { data, update } = useStore();
  const p = data.profile;
  const today = todayISO();
  const { cards, extra } = useHomeCards();
  const [modes, setModes] = useState(false);
  const [guide, setGuide] = useState(false);
  const [news, setNews] = useState(false);
  const [free, setFree] = useState(false);
  // ⋮ do Início: ajuda a um toque, para quem ainda não se acostumou a puxar a barra (19/11).
  usePageMenu([
    { id: 'avisos', label: 'Avisos e widgets', icon: 'bell', run: () => setModes(true) },
    // Dia livre (só com a chave ligada em Configurações › Início): sem o convite no Início (arrastado hoje ou nas 72h depois de usar), "Chutar o balde" fica aqui.
    freeInMenu(data, today, Date.now()) && { id: 'balde', label: 'Chutar o balde', icon: 'sun', run: () => setFree(true) },
    { id: 'novidades', label: 'Novidades', icon: 'star', run: () => setNews(true) },
    { id: 'guia', label: 'Como usar o Início', icon: 'info', run: () => setGuide(true) },
    { id: 'ajuda', label: 'Como usar o app', icon: 'help', run: () => go('ajuda') },
  ]);
  // E35.2: no computador largo, os cartões postos na coluna da direita saem do Início (voltam quando a coluna some).
  // E74: coluna recolhida devolve os cartões dela ao Início.
  const wide = useWideScreen();
  const desk = useDesktop();
  const inColumn = new Set(wide && !data.settings.sideCollapsed ? data.settings.sideCards : []);
  // E73: soltar um cartão no Início (vindo do próprio Início ou da coluna) põe ele antes do widget de baixo.
  const onDrop = (d: { id: string; from: 'inicio' | 'coluna' }, before: string | null) =>
    update((x) => {
      const g: WSlot[] = homeGrid(x.settings.homeGrid, x.settings.cards.inicio);
      const at = before ? g.findIndex((s) => s.widgets.includes(before)) : -1;
      const size = HOME_WIDGETS.find((w) => w.id === d.id)?.size ?? 'M';
      return {
        ...x,
        settings: {
          ...x.settings,
          sideCards: d.from === 'coluna' ? x.settings.sideCards.filter((id) => id !== d.id) : x.settings.sideCards,
          homeGrid: isInvite(d.id) ? g : addWidget(g, d.id, size, at < 0 ? g.length : at),
        },
      };
    });
  // E81: convites (aparecem às vezes) ficam em cima, como antes; o resto é a grade de widgets.
  const shownCards = cards.filter((c) => !inColumn.has(c.id));
  const invites = arrange(HOME_INVITES, data.settings.cards.inicio).shown.flatMap((i) => shownCards.find((c) => c.id === i.id) ?? []);
  return (
    <>
      <header className="page-header hero">
        <div className="page-title">
          <h1>
            {greeting()}
            {p.name ? `, ${p.name}` : ''}! <span aria-hidden="true">{greetingEmoji()}</span>
          </h1>
          <p className="muted desktop-only">{formatLongDate(today)}</p>
        </div>
        {desk && <div className="hero-actions" ref={setHeadSlot} />}
      </header>

      <NewsCard />
      {news && <NewsSheet onClose={() => setNews(false)} />}
      {free && <FreeDaySheet onClose={() => setFree(false)} />}
      {data.settings.enxuto2 === 'aviso' && (
        <section className="card raised" aria-label="O app ficou mais enxuto">
          <div className="card-head">
            <h2>O app ficou mais enxuto</h2>
          </div>
          <p className="small" style={{ marginTop: 0 }}>
            Núcleo e Saúde viraram <strong>Corpo e mente</strong>, com as abas Hoje · Hábitos · Mente · Treino · Saúde. Os Registros da Saúde agora ficam no Progresso. Nada foi perdido.
          </p>
          <p className="muted small">No menu, segure um módulo e arraste para mudar a ordem.</p>
          <div className="btn-row">
            <a className="btn soft" href="#/nucleo">Abrir Corpo e mente</a>
            <button type="button" className="btn" onClick={() => update((d) => ({ ...d, settings: { ...d.settings, enxuto2: 'ok' } }))}>Entendi</button>
          </div>
        </section>
      )}
      {data.settings.evolucao === 'aviso' && (
        <section className="card raised" aria-label="Evolução">
          <div className="card-head">
            <h2>Objetivos, Você e Revisão viraram Evolução</h2>
          </div>
          <p className="small" style={{ marginTop: 0 }}>
            Abas <strong>Metas · Revisões · Perfil</strong>; na barra, Grandes e Concluídas. O atalho Você abre o Perfil. No Diário, o 3º espaço agora é Memórias (em breve). Nada foi perdido.
          </p>
          <div className="btn-row">
            <a className="btn soft" href="#/objetivos">Abrir Evolução</a>
            <button type="button" className="btn" onClick={() => update((d) => ({ ...d, settings: { ...d.settings, evolucao: 'ok' } }))}>Entendi</button>
          </div>
        </section>
      )}
      {data.settings.tempoEventos === 'aviso' && (
        <section className="card raised" aria-label="Eventos e Tempo">
          <div className="card-head">
            <h2>Eventos virou módulo e o Tempo virou atalho</h2>
          </div>
          <p className="small" style={{ marginTop: 0 }}>
            <strong>Eventos</strong> tem as abas Em andamento · Anteriores e, na barra, Desafios e Compromisso. O <strong>Tempo</strong> fica nos atalhos do menu, e o widget continua aqui no Início. Nada foi perdido.
          </p>
          <div className="btn-row">
            {!data.settings.hiddenModules.includes('eventos') && <a className="btn soft" href="#/eventos">Abrir Eventos</a>}
            <button type="button" className="btn" onClick={() => update((d) => ({ ...d, settings: { ...d.settings, tempoEventos: 'ok' } }))}>Entendi</button>
          </div>
        </section>
      )}
      {data.settings.listasNotas === 'aviso' && (
        <section className="card raised" aria-label="Listas em Notas">
          <div className="card-head">
            <h2>Listas agora mora em Notas</h2>
          </div>
          <p className="small" style={{ marginTop: 0 }}>
            Abra <strong>Notas</strong> e toque em <strong>Listas</strong> na barra de baixo: abas Listas · Compras · Preços, e Receitas no ⋮. Os Arquivados de Notas foram para o ⋮. Nada foi perdido.
          </p>
          <div className="btn-row">
            {!data.settings.hiddenModules.includes('arquivo') && <a className="btn soft" href="#/listas">Abrir Listas</a>}
            <button type="button" className="btn" onClick={() => update((d) => ({ ...d, settings: { ...d.settings, listasNotas: 'ok' } }))}>Entendi</button>
          </div>
        </section>
      )}
      <div className="home-cards">
        {invites.map((c) => (
          <div key={c.id} className="home-invite">
            {c.node}
          </div>
        ))}
        <WidgetGrid cards={shownCards.filter((c) => !isInvite(c.id))} onDrop={desk ? onDrop : undefined} />
      </div>
      {extra}
      {modes && <ModesSheet onClose={() => setModes(false)} />}
      {guide && <InicioGuideSheet onClose={() => setGuide(false)} />}
    </>
  );
}

/** N2.2: cartão compacto da Jornada (Anexo E.1). Só com a Jornada desbloqueada e o Modo Jornada ligado. */
function JourneyCard() {
  const { full: data } = useStore(); // C33: o nível conta tudo, mesmo com módulo trancado (o cartão só mostra números do jogo)
  const card = homeCard(data, todayISO());
  if (!card) return null;
  const look = data.journey.avatar;
  const eq = data.journey.equipped;
  return (
    <a className="card journey-card" href="#/jornada">
      <span className="journey-card-face">
        {look ? <img src={avatarIcon(look, { elmo: eq.elmo, armadura: eq.armadura, botas: eq.botas, arma: eq.arma, colar: eq.colar })} alt="" /> : <Icon name="sword" size={24} />}
      </span>
      <span className="journey-card-body">
        <strong>
          Jornada{card.name ? ` · ${card.name}` : ''} · nível {card.level}
        </strong>
        <span className="xp-bar thin" aria-hidden="true">
          <span style={{ width: `${card.pct}%` }} />
        </span>
        <span className="muted small journey-card-status">
          {card.dot && <i className="dot-new" aria-hidden="true" />}
          {card.status}
        </span>
      </span>
      <Icon name="right" size={18} />
    </a>
  );
}
