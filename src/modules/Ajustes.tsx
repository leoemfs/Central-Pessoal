import { MOUSE } from '../mouse';
import { Cols } from '../Cols';
import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties, type ReactNode } from 'react';
import { usePageMenu } from '../PageMenu';
import { setBodyShow } from '../consultas';
import { focusPrefsLabel } from '../foco';
import { useComputador } from '../useAparelho';
import { withGps } from '../walk';
import { TemposPomodoro } from './estudos/TemposPomodoro';
import { referencedFiles } from '../attachments';
import { isStudyFile } from '../estudosArquivo';
import { useStore } from '../store';
import { discardedCount, emptyData, normalize } from '../data';
import { dbGet, dbSet } from '../db';
import type { Theme, WalkPrefs } from '../types';
import { SOUND_OPTIONS, soundLabel, type PracticeSound } from '../voz';
import { formatDateTime, formatDMY, toISO, todayISO } from '../utils';
import { ask, Icon, notify, PageHeader, Segmented, Toggle, type IconName } from '../ui';
import { BarModules } from './Mais';
import { BarraModulo } from './BarraModulo';
import { ACCENTS, accentById } from '../theme';
import { fitFavorites, hiddenFrom, MIN_VISIBLE, MODULES, rhythmLabel, toggleModule, visibleFrom } from '../setup';
import { RhythmPicker, openSetup } from './Montagem';
import { HOME_SCREEN, homeToggles, setHomeCard } from '../homeCards';
import { InteligenciaPage } from './Inteligencia';
import { NotificacoesPage } from './Notificacoes';
import { CityPicker } from './Tempo';
import { placeName } from '../tempo';
import { LEARN_KINDS } from '../profile';
import { toquesOnCount } from '../toques';
import { SegurancaPage } from './Seguranca';
import { usePin } from '../Cadeado';
import { removePin } from '../pin';
import { ExportarDrive } from './ExportarDrive';
import { AbrirComSenha, CriarSenha } from './SenhaBackup';
import { isProtected, protect, protectOn, setProtectOn } from '../backupSenha';
import { CalendarPage, GoogleCard } from './ContaGoogle';
import { disconnect, GOOGLE_CLIENT_ID, useCloud, type CloudStatus } from '../cloud';
import type { ViewProps } from '../App';
import { MODULE_SETTINGS, moduleBlock, searchSettings, settingKey, SETTINGS_GROUPS, SETTINGS_PAGES, settingsHere, settingsPage, shownSettings, themeName, type SettingItem, type SettingsModule, type SettingsPageId } from '../settingsPages';


const UNDO_KEY = 'antesDaImportacao';
interface Snapshot {
  at: string;
  reason: 'importacao' | 'apagar' | 'nuvem';
  data: unknown;
}

/** Senha do arquivo que está sendo exportado. */
type Lock = { password: string; hint: string };

export function Ajustes({ route }: ViewProps) {
  const { data, raw, update, replace, persisted } = useStore();
  // E111: no computador não aparecem os ajustes da barra de baixo e da caminhada.
  const pc = useComputador();
  const page = settingsPage(route.sub);
  const at = page?.id ?? null;
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ tone: 'green' | 'red'; text: string } | null>(null);
  // C3: cópia dos dados de antes da última importação (ou de "apagar tudo"), para desfazer.
  const [undo, setUndo] = useState<Snapshot | null>(null);
  useEffect(() => {
    dbGet<Snapshot | null>(UNDO_KEY).then((x) => setUndo(x && typeof x.at === 'string' ? x : null)).catch(() => setUndo(null));
  }, []);
  // C9: backup com senha. `asking` = para onde exportar depois de criar a senha; `locked` = arquivo protegido à espera da senha.
  const [secret, setSecret] = useState(protectOn);
  const [asking, setAsking] = useState<{ run: (lock: Lock) => Promise<void> | void } | null>(null);
  const [locked, setLocked] = useState<{ name: string; text: string } | null>(null);
  const driveLock = useRef<Lock | null>(null);
  const broken = discardedCount(data);
  const cloud = useCloud();
  const pin = usePin();
  // Cada página mostra só os avisos dela.
  useEffect(() => setMessage(null), [at]);
  // E58: uma linha aberta por vez; o atalho ou a busca (#/ajustes/<página>/<ajuste>) já abre a linha e rola até ela.
  const hit = settingKey(route.sub);
  const [openLine, setOpenLine] = useState<string | null>(hit);
  useEffect(() => {
    setOpenLine(hit);
    if (!hit) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById(`aj-${hit}`);
      // O bloco de um módulo (E98) fica com o título no alto; um ajuste sozinho, no meio da tela.
      el?.scrollIntoView({ block: el.matches('.set-mod') ? 'start' : 'center', behavior: 'smooth' });
    }, 80);
    return () => window.clearTimeout(t);
  }, [route.sub, hit]);
  const lineProps = { open: openLine, setOpen: setOpenLine, hit };
  /** E61: Contas e sincronização › Google Agenda (#/ajustes/conta/agenda). */
  const gcal = at === 'conta' && hit === 'agenda';
  /** E62: Barras e navegação › Barra do módulo (#/ajustes/barras/modulo). */
  const modBar = !pc && at === 'barras' && hit === 'modulo';
  usePageMenu([
    {
      id: 'busca',
      label: 'Buscar ajuste',
      icon: 'search',
      search: true,
      run: () => {
        focusSearch = true;
        if (page) location.hash = '#/ajustes';
        else document.getElementById('aj-busca')?.focus();
      },
    },
  ]);

  async function keepCopy(reason: Snapshot['reason']): Promise<boolean> {
    const snap: Snapshot = { at: new Date().toISOString(), reason, data: raw };
    try {
      await dbSet(UNDO_KEY, snap);
      setUndo(snap);
      return true;
    } catch {
      return false;
    }
  }

  async function undoLast() {
    if (!undo) return;
    const what = undo.reason === 'importacao' ? 'a importação' : undo.reason === 'nuvem' ? 'o "usar a cópia da nuvem"' : 'o "excluir tudo"';
    if (!(await ask(`Desfazer ${what} de ${formatDMY(toISO(new Date(undo.at)))}?`, { text: 'Os dados voltam a ser os de antes, e o que foi feito depois disso se perde.', yes: 'Desfazer' }))) return;
    replace(normalize(undo.data));
    dbSet(UNDO_KEY, null).catch(() => undefined);
    setUndo(null);
    setMessage({ tone: 'green', text: 'Pronto: os dados voltaram a ser os de antes.' });
  }
  const { iconStyle, iconColors } = data.settings;
  function setSetting(patch: Partial<typeof data.settings>) {
    update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  }

  const [pomodoro, setPomodoro] = useState(false);
  const { walkPrefs } = data.settings;
  function setWalk(p: Partial<WalkPrefs>) {
    update((d) => ({ ...d, settings: { ...d.settings, walkPrefs: { ...d.settings.walkPrefs, ...p } } }));
  }

  function setAccent(accent: string | null) {
    update((d) => ({ ...d, settings: { ...d.settings, accent } }));
  }

  /** Conteúdo do arquivo de backup; com `lock`, codificado com a senha (C9). */
  async function backupBlob(stamp: string, lock: Lock | null): Promise<Blob> {
    const text = JSON.stringify({ ...raw, settings: { ...raw.settings, lastBackupAt: stamp } }, null, 2);
    return new Blob([lock ? await protect(text, lock.password, lock.hint) : text], { type: 'application/json' });
  }

  async function exportBackup(lock: Lock | null) {
    const stamp = new Date().toISOString();
    const blob = await backupBlob(stamp, lock);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mykhaos-backup-${todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    update((d) => ({ ...d, settings: { ...d.settings, lastBackupAt: stamp } }));
    setMessage({ tone: 'green', text: lock ? 'Backup exportado com senha. Guarde o arquivo e a senha em lugares seguros.' : 'Backup exportado. Guarde o arquivo em um lugar seguro (ex.: Google Drive).' });
  }

  async function pickBackup(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setMessage(null);
    const text = await file.text().catch(() => '');
    if (isProtected(text)) setLocked({ name: file.name, text });
    else await importBackup(file.name, text);
  }

  async function importBackup(name: string, text: string) {
    try {
      const file = JSON.parse(text);
      // N11.4: o arquivo só de Estudos não é um backup (importar aqui apagaria o resto do app).
      if (isStudyFile(file)) return setMessage({ tone: 'red', text: 'Este arquivo é só de Estudos. Abra em Estudos › ⋮ › Exportar e importar Estudos.' });
      const imported = normalize(file);
      const n = imported.expenses.length + imported.journal.length + imported.tasks.length + imported.events.length + imported.notes.length + imported.habits.length;
      const synced = cloud ? ' Com a conta Google ligada, o backup também vale para os outros aparelhos.' : '';
      if (!(await ask(`Importar ${n} item(ns) de "${name}"?`, { text: `Isso substitui todos os dados atuais deste aparelho (dá para desfazer depois, aqui em Backup).${synced}`, yes: 'Importar' }))) return;
      if (!(await keepCopy('importacao')) && !(await ask('Importar mesmo assim?', { text: 'Não foi possível guardar uma cópia dos dados atuais para desfazer.', yes: 'Importar' }))) return;
      replace(imported);
      const bad = discardedCount(imported) - broken;
      setMessage({ tone: 'green', text: `Backup importado: ${n} item(ns).${bad > 0 ? ` ${bad} registro(s) com defeito ficaram guardados à parte.` : ''}` });
    } catch {
      setMessage({ tone: 'red', text: 'Arquivo inválido. Escolha um backup .json exportado pelo MyKhaos.' });
    }
  }

  async function clearAll() {
    const synced = cloud ? ' A conta Google será desligada neste aparelho: a cópia no Drive e os outros aparelhos continuam com os dados.' : '';
    if (await ask('Excluir TODOS os dados deste aparelho?', { text: `Dá para desfazer em Backup logo depois; mesmo assim, exporte um backup antes, se quiser.${synced}`, yes: 'Excluir tudo' })) {
      await keepCopy('apagar');
      // Sem isso, "apagar" viraria exclusão em todos os aparelhos na próxima sincronização.
      if (cloud) disconnect();
      removePin(); // sem a conta, um PIN esquecido não teria volta
      replace({ ...normalize(emptyData()), settings: { ...normalize(emptyData()).settings, theme: raw.settings.theme, pcTheme: raw.settings.pcTheme, startedAt: data.settings.startedAt } });
      setMessage({ tone: 'green', text: 'Todos os dados foram excluídos.' });
    }
  }

  const counts: [string, number][] = [
    ['Despesas', data.expenses.length],
    ['Cartões', data.cards.length],
    ['Diário', data.journal.length],
    ['Compromissos', new Set(data.events.map((e) => e.serie ?? e.id)).size],
    ['Tarefas', data.tasks.length],
    ['Hábitos', data.habits.length],
    ['Anotações', data.notes.length],
  ];
  const fixa = data.settings.barMode === 'fixa'; // E112
  const backupSummary = data.settings.lastBackupAt ? `Último: ${formatDMY(toISO(new Date(data.settings.lastBackupAt)))}` : 'Nenhum backup ainda';
  const learning = LEARN_KINDS.length - data.profile.learn.off.length;
  /** Valor curto à direita de cada tema da lista (vazio quando não há um valor só). */
  const summaries: Record<SettingsPageId, string> = {
    conta: cloud ? cloudLine(cloud.status, cloud.lastSavedAt) : 'Entre para sincronizar entre aparelhos',
    aparencia: themeName(data.settings.theme),
    inicio: `${homeToggles(data.settings.homeGrid, data.settings.cards[HOME_SCREEN], data.settings.hiddenModules, data.settings.notices.modes).filter((c) => c.on).length} widgets`,
    barras: pc ? '' : fixa ? 'Barra Fixa' : 'Barra Dinâmica',
    modulos: '',
    notificacoes: `${toquesOnCount(data)} toques do dia`,
    inteligencia: learning === LEARN_KINDS.length ? 'Ligada' : learning ? `${learning} de ${LEARN_KINDS.length} ligadas` : 'Desligada',
    seguranca: !pin ? 'PIN desligado' : pin.mode === 'app' ? 'PIN ligado' : `PIN em ${pin.modules.length} ${pin.modules.length === 1 ? 'módulo' : 'módulos'}`,
    backup: data.settings.lastBackupAt ? formatDMY(toISO(new Date(data.settings.lastBackupAt))).slice(0, 5) : 'Nunca',
    armazenamento: persisted ? 'Protegido' : 'Sem proteção',
  };

  return (
    <>
      {page ? (
        <>
          {/* C21: sem "‹ Configurações" aqui: no computador o caminho do topo já leva de volta. */}
          {!modBar && <PageHeader title={gcal ? 'Google Agenda' : page.label} />}
        </>
      ) : (
        <PageHeader title="Configurações" />
      )}

      {message && (
        <div className={`alert ${message.tone}`} role="status">
          {message.text}
        </div>
      )}

      {modBar && <BarraModulo />}
      <Cols key={`${at}`}>
      {!page && <SettingsList summaries={summaries} email={cloud?.email ?? null} />}

      {at === 'aparencia' && (
      <>
        <h3 className="set-block">Tema e cor</h3>
        <div className="set-group">
          <Line id="tema" label="Tema" value={themeName(data.settings.theme)} {...lineProps}>
            <Segmented<Theme>
              label="Tema"
              value={data.settings.theme}
              onChange={(theme) => setSetting({ theme })}
              options={[
                { value: 'dark', label: 'Escuro' },
                { value: 'light', label: 'Claro' },
                { value: 'system', label: 'Automático' },
              ]}
            />
            <p className="muted small" style={{ marginTop: 10 }}>
              {data.settings.theme === 'system' ? `Segue o tema ${pc ? 'do computador' : 'do aparelho'}. ` : ''}{pc ? 'Vale só no computador: o celular e o tablet têm o deles.' : 'Vale no celular e no tablet: o computador tem o dele.'}
            </p>
          </Line>
          <Line id="destaque" label="Cor de destaque" value={accentById(data.settings.accent)?.name ?? 'Padrão'} {...lineProps}>
            <div className="swatches" role="radiogroup" aria-label="Cor de destaque">
              <button
                type="button"
                role="radio"
                aria-checked={data.settings.accent === null}
                aria-label="Padrão (verde no escuro, azul no claro)"
                className={`swatch accent-default${data.settings.accent === null ? ' on' : ''}`}
                onClick={() => setAccent(null)}
              >
                {data.settings.accent === null && <Icon name="check" size={18} />}
              </button>
              {ACCENTS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  role="radio"
                  aria-checked={data.settings.accent === a.id}
                  aria-label={a.name}
                  className={`swatch accent-swatch${data.settings.accent === a.id ? ' on' : ''}`}
                  style={{ '--sw-d': a.dark.fill, '--sw-l': a.light.fill, '--sw-on-d': a.dark.on, '--sw-on-l': a.light.on } as CSSProperties}
                  onClick={() => setAccent(a.id)}
                >
                  {data.settings.accent === a.id && <Icon name="check" size={18} />}
                </button>
              ))}
            </div>
            <p className="muted small" style={{ marginTop: 8 }}>
              {data.settings.accent ? `${accentById(data.settings.accent)?.name}, nos dois temas.` : 'Padrão: verde no tema escuro e azul no claro.'} Muda botões, abas e destaques. As cores de situação não mudam: pago é verde, pendente é laranja e atrasado é vermelho.
            </p>
          </Line>
        </div>

        <h3 className="set-block">Ícones</h3>
        <div className="set-group">
          <Line id="estilo" label="Estilo" value={iconStyle === 'flat' ? 'Flat' : 'Clássico'} {...lineProps}>
            <div className="opt-rows opt-cards" role="radiogroup" aria-label="Estilo dos ícones">
              {([
                ['classico', 'Clássico', 'Desenho com fundo suave, como sempre foi.'],
                ['flat', 'Flat', 'Quadrado com degradê, também na barra.'],
              ] as const).map(([v, name, desc]) => (
                <OptRow key={v} on={iconStyle === v} name={name} desc={desc} onPick={() => setSetting({ iconStyle: v })}>
                  {DEMO.map((d) => <DemoIcon key={d.icon} d={d} style={v} color={iconColors} />)}
                </OptRow>
              ))}
            </div>
          </Line>
          <Line id="cores" label="Cor" value={iconColors === 'mono' ? 'Monocromático' : 'Colorido'} {...lineProps}>
            <div className="opt-rows opt-cards" role="radiogroup" aria-label="Cor dos ícones">
              {([
                ['cores', 'Colorido', 'Cada módulo e categoria com a sua cor.'],
                ['mono', 'Monocromático', 'Tudo na cor de destaque.'],
              ] as const).map(([v, name, desc]) => (
                <OptRow key={v} on={iconColors === v} name={name} desc={desc} onPick={() => setSetting({ iconColors: v })}>
                  {DEMO.map((d) => <DemoIcon key={d.icon} d={d} style={iconStyle} color={v} />)}
                </OptRow>
              ))}
            </div>
          </Line>
          {/* E49 (05/12): o tamanho dos ícones só aparece no computador; no celular fica sempre o Médio. */}
          <Line id="tamanho" desk label="Tamanho" value={SIZE_NAMES[data.settings.iconSize]} {...lineProps}>
            <p className="muted small">Só no computador. No celular fica sempre o Médio.</p>
            <div className="opt-rows" role="radiogroup" aria-label="Tamanho dos ícones">
              {([
                ['p', 'Pequeno', 'Cabe mais na tela.', 26],
                ['m', 'Médio', 'Padrão.', 32],
                ['g', 'Grande', 'Mais fácil de ver e tocar.', 38],
              ] as const).map(([v, name, desc, px]) => (
                <OptRow key={v} on={data.settings.iconSize === v} name={name} desc={desc} onPick={() => setSetting({ iconSize: v })}>
                  <DemoIcon d={DEMO[0]} style={iconStyle} color={iconColors} px={px} />
                </OptRow>
              ))}
            </div>
            <p className="muted small" style={{ marginTop: 8 }}>Vale para o app todo: menu, módulos, categorias, listas e Configurações.</p>
          </Line>
        </div>

        <h3 className="set-block">Efeitos</h3>
        <div className="set-group">
          <SwitchLine id="vidro" hit={hit} label="Texturas avançadas" desc={`Barras e menus deixam ver, embaçado, o que passa por trás. Desligado, tudo fica sólido. ${pc ? 'Vale só no computador.' : 'Vale no celular e no tablet.'}`} checked={data.settings.frostedGlass} onChange={(v) => setSetting({ frostedGlass: v })} />
          {data.settings.frostedGlass && (
            <div className="tex-modes" role="radiogroup" aria-label="Tipo de vidro">
              {([
                ['fosco', 'Vidro fosco', 'Mais fechado, com a barra de cima de ponta a ponta.', ['faixa']],
                ['vidro', 'Vidro', 'Mais vívido: botões soltos e título em pílula.', ['seta', 'titulo', 'sino', 'mais']],
              ] as const).map(([v, name, desc, top]) => (
                <button key={v} type="button" role="radio" aria-checked={data.settings.glassMode === v} className="tex-mode" onClick={() => setSetting({ glassMode: v })}>
                  <span className={`tex-demo ${v}`} aria-hidden="true">
                    {[...top, 'casa', 'meio', 'novo'].map((k) => <i key={k} className={k} />)}
                  </span>
                  <strong>{name}</strong>
                  <small>{desc}</small>
                </button>
              ))}
            </div>
          )}
        </div>
      </>
      )}

      {at === 'inicio' && (
      <>
        {/* E64 (08/12): só o que aparece no Início. A posição fica no lápis (⋮ › Personalizar cartões, no Início). */}
        <h3 className="set-block" id="aj-cartoes">Widgets do Início</h3>
        <p className="muted small set-note">Para mudar o lugar, o tamanho e a cor, {MOUSE ? 'use ⋮ › Personalizar, no Início' : 'segure um widget no próprio Início (ou ⋮ › Personalizar)'}. O que pede ação vai para o sino: escolha em <a href="#/ajustes/notificacoes/avisos">Notificações</a>.</p>
        <p className="muted small set-note">{pc ? 'Este é o Início do computador. O celular e o tablet têm o deles, e um não muda o outro.' : 'Este é o Início do celular e do tablet. O computador tem o dele, e um não muda o outro.'}</p>
        <div data-lista className={`set-group duas-pc${hit === 'cartoes' ? ' hit' : ''}`}>
          {homeToggles(data.settings.homeGrid, data.settings.cards[HOME_SCREEN], data.settings.hiddenModules, data.settings.notices.modes).map((c) => (
            <SwitchLine
              key={c.id}
              id={`card-${c.id}`}
              label={c.label}
              desc=""
              checked={c.on}
              onChange={(on) =>
                update((d) => {
                  const next = setHomeCard(d.settings.homeGrid, d.settings.cards[HOME_SCREEN], c.id, on);
                  return { ...d, settings: { ...d.settings, homeGrid: next.grid, cards: { ...d.settings.cards, [HOME_SCREEN]: next.layout } } };
                })
              }
            />
          ))}
        </div>
        <h3 className="set-block">Dia livre</h3>
        <div className="set-group">
          <SwitchLine id="livre" hit={hit} label="Dia livre (Chutar o balde)" desc="Por um dia, o app não cobra nada. Ligado, o Início mostra o convite. Desligado, ele some do Início e do ⋮." checked={data.settings.freeDayOn} onChange={(v) => setSetting({ freeDayOn: v })} />
        </div>
        {!data.settings.hiddenModules.includes('diario') && (
          <>
            <h3 className="set-block">Frequência</h3>
            <div className="set-group">
              <Line id="ritmo" label="Convite do Diário" value={rhythmLabel(data.settings.journalRhythm)} {...lineProps}>
                <p className="muted small" style={{ marginBottom: 10 }}>O Início só convida nesse ritmo e nunca conta falta.</p>
                <RhythmPicker value={data.settings.journalRhythm} onChange={(journalRhythm) => setSetting({ journalRhythm })} />
              </Line>
            </div>
          </>
        )}
      </>
      )}

      {at === 'notificacoes' && <NotificacoesPage hit={hit} />}
      {at === 'inteligencia' && <InteligenciaPage hit={hit} />}

      {at === 'modulos' && (
      <>
        <h3 className="set-block" id="aj-vista">Módulos à vista</h3>
        <p className="muted small set-note">Desligado vai para Guardados, no menu, sem apagar nada. Pelo menos {MIN_VISIBLE} à vista.</p>
        <div className={`set-group${hit === 'vista' ? ' hit' : ''}`}>
          {MODULES.map((m) => {
            const visible = visibleFrom(data.settings.hiddenModules);
            const on = visible.includes(m.id);
            return (
              <SwitchLine
                key={m.id}
                id={`mod-${m.id}`}
                hit={hit}
                label={m.label}
                desc={on ? m.hint : 'Em Guardados, no menu'}
                checked={on}
                onChange={() => {
                  const next = toggleModule(visible, m.id);
                  if (next === visible) return notify(`Pelo menos ${MIN_VISIBLE} módulos`, 'Ligue outro antes de desligar este.');
                  update((d) => ({ ...d, settings: { ...d.settings, hiddenModules: hiddenFrom(next), favorites: fitFavorites(d.settings.favorites, next), ...(m.id === 'jornada' ? { journeyWanted: !on } : {}) } }));
                  notify(m.label, on ? 'Foi para Guardados, no menu.' : 'De volta à vista.');
                }}
              />
            );
          })}
        </div>

        {!data.settings.hiddenModules.includes('nucleo') && (
          <ModBlock m="nucleo" hit={hit}>
            <Line id="som" label="Som das práticas" value={soundLabel(data.settings.practiceSound)} {...lineProps}>
              <Segmented<PracticeSound> label="Som das práticas" value={data.settings.practiceSound} onChange={(practiceSound) => setSetting({ practiceSound })} options={SOUND_OPTIONS} />
              <p className="muted small" style={{ marginTop: 10 }}>
                {pc ? 'Vale só no computador. ' : 'Vale no celular e no tablet. '}
                {data.settings.practiceSound === 'voz'
                  ? 'A voz do aparelho fala os passos: inspire e expire, a postura e como fazer, as repetições e o descanso. Dentro da prática, o alto-falante muda só aquela vez.'
                  : data.settings.practiceSound === 'sino'
                    ? 'Só o sino suave no começo, na troca de passo e no fim.'
                    : 'Nenhum som. Os passos aparecem só na tela.'}
              </p>
            </Line>
            <SwitchLine id="medidas" hit={hit} label="Mostrar peso e medidas" desc="Em Saúde. Desligado, os números somem da tela, mas continuam guardados." checked={data.health.body.show} onChange={(v) => update(setBodyShow(v))} />
            {!pc && <SwitchLine id="gps" hit={hit} label="Medir a caminhada com GPS" desc="Km e ritmo, com a tela acesa. Na esteira, deixe desligado." checked={walkPrefs.gps} onChange={(on) => setWalk(withGps(walkPrefs, on))} />}
            {!pc && <SwitchLine id="caminho" hit={hit} label="Guardar o caminho da caminhada" desc={walkPrefs.gps ? 'O desenho fica salvo com a caminhada e vai no backup.' : 'Só vale com o GPS ligado.'} checked={walkPrefs.saveRoute} onChange={(saveRoute) => setWalk({ saveRoute })} />}
            {!pc && <SwitchLine id="aquecer" hit={hit} label="Aquecer antes da caminhada" desc="Movimentos leves antes de começar a contar." checked={walkPrefs.warmup} onChange={(warmup) => setWalk({ warmup })} />}
          </ModBlock>
        )}

        {!data.settings.hiddenModules.includes('estudos') && (
          <ModBlock m="estudos" hit={hit}>
            <button type="button" id="aj-pomodoro" className={`set-row${hit === 'pomodoro' ? ' hit' : ''}`} onClick={() => setPomodoro(true)}>
              <span className="set-text">
                <strong>Tempos do Pomodoro</strong>
                <span>Foco, pausa e pausa longa</span>
              </span>
              <span className="set-val">{focusPrefsLabel(data.study.focusPrefs)}</span>
              <Icon name="right" size={18} />
            </button>
          </ModBlock>
        )}
        {pomodoro && <TemposPomodoro onClose={() => setPomodoro(false)} />}

        {/* PE2: o Tempo virou atalho da gaveta (sempre à vista). */}
        <ModBlock m="tempo" hit={hit}>
          <Line id="tempo" label="Cidade do Tempo" value={data.settings.weather.mode ? placeName(data.settings.weather) : 'Escolher'} {...lineProps}>
            <CityPicker />
          </Line>
        </ModBlock>

        {data.settings.journeyUnlockedAt && !data.settings.hiddenModules.includes('jornada') && (
          <ModBlock m="jornada" hit={hit}>
            <SwitchLine id="jornada" hit={hit} label="Modo Jornada" desc="Desligado, o app fica sem nada de jogo. Nada se perde: o XP e os registros continuam guardados, e a Jornada volta inteira ao ligar." checked={data.settings.journeyChoice === 'quero'} onChange={(v) => setSetting({ journeyChoice: v ? 'quero' : 'depois' })} />
          </ModBlock>
        )}


        <p className="muted small set-note">Só aparecem os ajustes dos módulos à vista. Dentro do módulo, ⋮ › Ajustes abre direto no bloco dele.</p>
      </>
      )}


      {at === 'barras' && !modBar && (
      <>
        {!pc && (
        <>
        <section className={`card${hit === 'barra' ? ' hit' : ''}`} id="aj-barra">
          <h3 className="pz-title first">Barra de baixo</h3>
          <Segmented<'fixa' | 'dinamica'>
            label="Barra de baixo"
            value={data.settings.barMode}
            onChange={(v) => setSetting({ barMode: v })}
            options={[
              { value: 'fixa', label: 'Fixa' },
              { value: 'dinamica', label: 'Dinâmica' },
            ]}
          />
          <p className="muted small" style={{ marginTop: 10 }}>
            {fixa
              ? 'Os mesmos 3 módulos em todas as telas. As partes de cada módulo ficam em abas no topo; por enquanto só na Agenda. Nos outros módulos, ficam no ⋮.'
              : 'Dentro de um módulo, a barra mostra as ferramentas dele.'}
          </p>
        </section>
        <section className={`card${hit === 'modulos' ? ' hit' : ''}`} id="aj-modulos">
          <h3 className="pz-title first">Módulos da barra de baixo</h3>
          <p className="muted small">{fixa ? 'Os' : 'No Início, os'} 3 espaços entre a casa e o +. {MOUSE ? 'Clique' : 'Toque'} num espaço para escolher o módulo dele. {fixa ? 'Os outros módulos ficam no Menu: puxe a barra para cima.' : `Dentro de um módulo, ${MOUSE ? 'clicar' : 'tocar'} de novo na casa dele mostra estes 3 para trocar de módulo.`}</p>
          <BarModules />
        </section>
        {!fixa && <div className="set-group">
          <a className="set-row gcal-link" href="#/ajustes/barras/modulo">
            <span className="set-text">
              <strong>Barra do módulo</strong>
              <span className="set-desc">As duas ferramentas ao lado da casa de cada módulo.</span>
            </span>
            <Icon name="right" size={18} />
          </a>
        </div>}
        </>
        )}
        <section className={`card${hit === 'montar' ? ' hit' : ''}`} id="aj-montar">
          <h3 className="pz-title first">Montar o app</h3>
          <p className="muted small">Escolher de novo, em poucos passos, os módulos à vista e os favoritos.</p>
          <button type="button" className="btn soft block" onClick={() => openSetup('convite')}>
            <Icon name="grid" size={16} /> Montar o app do seu jeito
          </button>
        </section>
        <div className="desk-only">
          <h3 className="set-block">Telas abertas</h3>
          <div className="set-group">
            <SwitchLine id="guias" hit={hit} label="Guias" desc="No computador e no tablet deitado, as telas abertas ficam no topo, no lugar do caminho: uma guia por módulo, na tela onde você parou. O × fecha. No máximo 8." checked={data.settings.guias} onChange={(v) => setSetting({ guias: v })} />
          </div>
        </div>
        {pc && <p className="muted small set-note">Os ajustes da barra de baixo ficam no celular e no tablet.</p>}
        {!pc && (
        <>
        <h3 className="set-block">Jeito da barra</h3>
        <div className="set-group duas-pc" data-lista>
          <Line id="forma" label="Forma da casa e do +" value={data.settings.barShape === 'quase' ? 'Quase redondo' : 'Redondo'} {...lineProps}>
            <p className="muted small" style={{ marginBottom: 10 }}>Os dois botões das pontas da barra de baixo.</p>
            <Segmented<'redondo' | 'quase'>
              label="Forma da casa e do +"
              value={data.settings.barShape}
              onChange={(v) => setSetting({ barShape: v })}
              options={[
                { value: 'redondo', label: 'Redondo' },
                { value: 'quase', label: 'Quase redondo' },
              ]}
            />
          </Line>
          <Line id="volta" label="Volta da barra ao fechar o menu" value={data.settings.barReturn === 'centro' ? 'Do centro' : 'Do meio'} {...lineProps}>
            <p className="muted small" style={{ marginBottom: 10 }}>Ao abrir o menu, a barra é jogada para cima e some. Ao fechar, ela volta aos poucos: descendo do meio da tela ou abrindo do centro da barra.</p>
            <Segmented<'meio' | 'centro'>
              label="Volta da barra ao fechar o menu"
              value={data.settings.barReturn}
              onChange={(v) => setSetting({ barReturn: v })}
              options={[
                { value: 'meio', label: 'Do meio da tela' },
                { value: 'centro', label: 'Do centro da barra' },
              ]}
            />
          </Line>
          <SwitchLine id="nomes" hit={hit} label="Esconder o nome embaixo dos ícones" desc="Para quem já conhece os ícones: a barra fica mais baixa, só com os desenhos. Segurar o ícone continua mostrando o nome." checked={data.settings.hideBarLabels} onChange={(v) => setSetting({ hideBarLabels: v })} />
          <SwitchLine id="rolagem" hit={hit} label="Esconder as barras ao rolar" desc="No celular, as abas com o mês e o meio da barra de baixo somem ao rolar para baixo e voltam ao subir. A barra de cima, a casa e o + ficam." checked={data.settings.hideOnScroll} onChange={(v) => setSetting({ hideOnScroll: v })} />
        </div>
        <h3 className="set-block">Telas recentes</h3>
        <div className="set-group">
          <SwitchLine
            id="multijanelas"
            hit={hit}
            label="Multijanelas"
            desc="Com o Menu aberto, suba de novo para ver as telas recentes, uma por módulo, onde você parou. Suba um cartão para fechá-lo; abaixe devagar para voltar ao Menu, ou forte para fechar tudo."
            checked={data.settings.multiWindows}
            onChange={(v) => {
              setSetting({ multiWindows: v });
              if (v) notify('Multijanelas ligado', 'Puxe a barra para abrir o Menu e suba de novo para ver as telas recentes.');
            }}
          />
        </div>
        </>
        )}
      </>
      )}

      {at === 'conta' && (gcal ? <CalendarPage /> : <GoogleCard onMessage={setMessage} />)}

      {at === 'seguranca' && <SegurancaPage hit={hit} />}

      {at === 'backup' && (
      <section className={`card${hit === 'backup' ? ' hit' : ''}`} id="aj-backup">
        <p className="set-meta">{backupSummary}</p>
        <p className="muted">{cloud ? 'Além da cópia no Google Drive, você pode exportar um arquivo de backup de vez em quando.' : 'Seus dados ficam só neste aparelho. Exporte um backup de vez em quando — ele também serve para levar tudo para outro aparelho.'}</p>
        <div id="aj-senha-backup" className="toggle-row pw-row">
          <div>
            <strong>Proteger com senha</strong>
            <span className="muted small">{secret ? 'Ao exportar, o app pede uma senha. Vale para o arquivo baixado e para o Drive.' : 'O arquivo sai aberto: quem tiver ele consegue ler.'}</span>
          </div>
          <Toggle
            checked={secret}
            onChange={(on) => {
              setProtectOn(on);
              setSecret(on);
            }}
            label="Proteger com senha"
          />
        </div>
        <div className="btn-row" style={{ marginTop: 14 }}>
          <button type="button" className="btn primary" onClick={() => (secret ? setAsking({ run: exportBackup }) : void exportBackup(null))}>
            <Icon name="download" size={18} /> Exportar
          </button>
          <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
            <Icon name="upload" size={18} /> Importar
          </button>
        </div>
        <ExportarDrive
          label="Exportar para o Drive"
          className="block"
          style={{ marginTop: 10 }}
          make={async () => ({ name: `central-pessoal-backup-${todayISO()}-${new Date().toTimeString().slice(0, 5).replace(':', 'h')}.json`, blob: await backupBlob(new Date().toISOString(), driveLock.current) })}
          before={(run) => {
            driveLock.current = null;
            if (!secret) return run();
            // A janela do Google precisa abrir no mesmo toque: a senha só é usada depois, ao montar o arquivo.
            setAsking({
              run: (lock) => {
                driveLock.current = lock;
                run();
              },
            });
          }}
          onDone={() => setSetting({ lastBackupAt: new Date().toISOString() })}
        />
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => void pickBackup(e)} />
        {secret && cloud && (
          <p className="muted small" style={{ marginTop: 10 }}>
            A cópia automática da conta Google continua sem essa senha.
          </p>
        )}
        {asking && (
          <CriarSenha
            onClose={() => setAsking(null)}
            run={async (password, hint) => {
              await asking.run({ password, hint });
              setAsking(null);
            }}
          />
        )}
        {locked && (
          <AbrirComSenha
            {...locked}
            onClose={() => setLocked(null)}
            onOpen={(text) => {
              setLocked(null);
              // Espera a janela da senha sair do histórico antes de abrir a de confirmação.
              setTimeout(() => void importBackup(locked.name, text), 150);
            }}
          />
        )}
        {referencedFiles(data).size > 0 && (
          <p className="muted small" style={{ marginTop: 10 }}>
            As fotos do Diário, os áudios gravados e os arquivos anexados (Estudos, reuniões e vagas) não vão no arquivo de backup: ficam neste aparelho{cloud ? ' e no seu Google Drive' : ' (ligue a conta Google para guardá-los no Drive)'}.
          </p>
        )}
        {undo && (
          <button type="button" className="btn ghost" style={{ marginTop: 10, width: '100%' }} onClick={undoLast}>
            <Icon name="undo" size={18} /> Desfazer {undo.reason === 'importacao' ? 'importação' : undo.reason === 'nuvem' ? '"usar a da nuvem"' : '"excluir tudo"'} de {formatDMY(toISO(new Date(undo.at)))}
          </button>
        )}
        {broken > 0 && (
          <p className="muted small" style={{ marginTop: 10 }}>
            {broken} registro(s) com defeito foram guardados à parte para não travar o app. Eles vão junto no backup.
          </p>
        )}
      </section>
      )}

      {at === 'armazenamento' && (
      <section className="card">
        <div className="info-box">
          <Icon name={persisted ? 'shield' : 'info'} />
          <div>
            <strong>{persisted ? 'Protegido contra limpeza automática' : 'Proteção não garantida'}</strong>
            {persisted
              ? 'O navegador confirmou que não vai apagar os dados sozinho.'
              : 'Instale o app na tela inicial (menu do navegador → "Adicionar à tela inicial") para o navegador não apagar os dados sozinho, e faça backups.'}
          </div>
        </div>
        <dl className="detail-rows" style={{ marginTop: 8 }}>
          {counts.map(([label, n]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{n}</dd>
            </div>
          ))}
        </dl>
        <button type="button" id="aj-apagar" className="btn danger block" style={{ marginTop: 12 }} onClick={clearAll}>
          <Icon name="trash" size={18} /> Excluir todos os dados
        </button>
      </section>
      )}

      {!page && <p className="muted small center">MyKhaos · Meu caos organizado<br />{cloud ? 'seus dados ficam no aparelho e no seu Google Drive' : 'seus dados não saem do seu aparelho'}</p>}
      </Cols>

    </>
  );
}

/** Linha curta da conta Google na lista de temas. */
function cloudLine(status: CloudStatus, lastSavedAt: string | null): string {
  if (status === 'salvando') return 'Sincronizando…';
  if (status === 'offline') return 'Sem internet: sincroniza quando voltar';
  if (status === 'erro') return 'Não sincronizou da última vez';
  if (status === 'reconectar') return 'Toque para continuar sincronizando';
  return lastSavedAt ? `Sincronizado: ${formatDateTime(lastSavedAt)}` : 'Ainda não sincronizado';
}

/** E58: o ⋮ de uma página leva à lista e já põe o cursor na busca. */
let focusSearch = false;

/** E22: a tela de entrada das Configurações, com os temas em grupos (como nos ajustes do celular).
 *  E58: busca no topo e valor atual à direita. E60: sem os atalhos embaixo de cada tema. */
function SettingsList({ summaries, email }: { summaries: Record<SettingsPageId, string>; email: string | null }) {
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!focusSearch) return;
    focusSearch = false;
    input.current?.focus();
  }, []);
  const desk = typeof window !== 'undefined' && !!window.matchMedia?.('(min-width: 900px)').matches;
  const pc = useComputador();
  const { settings } = useStore().data;
  const found = searchSettings(q, settingsHere(desk, pc, shownSettings(settings.hiddenModules, !!settings.journeyUnlockedAt)));
  const href = (i: SettingItem) => `#/ajustes/${i.page}/${i.key}`;
  const row = (id: SettingsPageId) => {
    const p = SETTINGS_PAGES.find((x) => x.id === id)!;
    return (
      <a key={id} className="set-row" href={`#/ajustes/${id}`}>
        <span className="set-icon">
          <Icon name={p.icon as IconName} />
        </span>
        <span className="set-text">
          <strong>{p.label}</strong>
        </span>
        {summaries[id] && <span className="set-val">{summaries[id]}</span>}
        <Icon name="right" size={18} />
      </a>
    );
  };
  return (
    <>
      <label className="set-search" data-full>
        <Icon name="search" size={18} />
        <input ref={input} id="aj-busca" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar ajuste (ex.: cor, backup)" aria-label="Buscar ajuste" enterKeyHint="search" />
        {q && (
          <button type="button" className="set-search-x" aria-label="Limpar busca" onClick={() => setQ('')}>
            <Icon name="x" size={16} />
          </button>
        )}
      </label>
      {q.trim() ? (
        found.length ? (
          <div className="set-group">
            {found.map((i) => (
              <a key={`${i.page}/${i.key}`} className="set-row" href={href(i)}>
                <span className="set-text">
                  <strong>{i.label}</strong>
                  <span>{SETTINGS_PAGES.find((p) => p.id === i.page)?.label}</span>
                </span>
                <Icon name="right" size={18} />
              </a>
            ))}
          </div>
        ) : (
          <p className="muted small center">Nenhum ajuste com "{q.trim()}". Tente outra palavra, como cor, barra ou backup.</p>
        )
      ) : (
        <>
          {GOOGLE_CLIENT_ID && (
            <>
              <h3 className="set-block">Conta</h3>
              <div className="set-group">
                <a className="set-row set-account" href="#/ajustes/conta">
                  <span className="set-avatar">{email ? email[0].toUpperCase() : <Icon name="cloud" size={22} />}</span>
                  <span className="set-text">
                    <strong>{email ? 'Conta Google' : 'Entrar com Google'}</strong>
                    <span>{summaries.conta}</span>
                  </span>
                  <Icon name="right" size={18} />
                </a>
              </div>
            </>
          )}
          {SETTINGS_GROUPS.map((g) => (
            <div key={g.title}>
              <h3 className="set-block">{g.title}</h3>
              <div className="set-group">{g.pages.map(row)}</div>
            </div>
          ))}
        </>
      )}
    </>
  );
}

const SIZE_NAMES = { p: 'Pequeno', m: 'Médio', g: 'Grande' } as const;

/** E58: um ajuste numa linha com o valor atual; tocar abre a escolha ali mesmo (uma linha aberta por vez). */
function Line({ id, label, hit, desk, children }: { id: string; label: string; value: string; open: string | null; setOpen: (v: string | null) => void; hit: string | null; desk?: boolean; children: ReactNode }) {
  // E64 (08/12): sem abrir e fechar; as opções ficam sempre à mostra.
  return (
    <div id={`aj-${id}`} className={`set-line${hit === id ? ' hit' : ''}${desk ? ' desk-only' : ''}`}>
      <div className="set-line-head fixed">
        <span className="set-line-label">{label}</span>
      </div>
      <div className="set-line-body">{children}</div>
    </div>
  );
}

/** E98 parte 4: bloco dos ajustes de um módulo; "Ajustes de X", no ⋮ do módulo, chega nele. */
function ModBlock({ m, hit, children }: { m: SettingsModule; hit: string | null; children: ReactNode }) {
  const id = moduleBlock(m);
  return (
    <section id={`aj-${id}`} className="set-mod" aria-label={MODULE_SETTINGS[m]}>
      <h3 className="set-block">{MODULE_SETTINGS[m]}</h3>
      <div className={`set-group${hit === id ? ' hit' : ''}`}>{children}</div>
    </section>
  );
}

/** E58: ajuste de liga/desliga, na mesma lista das linhas. */
function SwitchLine({ id, label, desc, checked, onChange, hit }: { id: string; label: string; desc: string; checked: boolean; onChange: (v: boolean) => void; hit?: string | null }) {
  return (
    <div id={`aj-${id}`} className={`set-line set-switch${hit === id ? ' hit' : ''}`}>
      <div className="set-text">
        <strong>{label}</strong>
        {desc && <span className="set-desc">{desc}</span>}
      </div>
      <Toggle checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

/** E33: amostras da tela Aparência, desenhadas aqui mesmo (não dependem da escolha atual do app). */
const DEMO = [
  { icon: 'wallet' as IconName, color: '#22c55e', flat: ['#6be38a', '#1fa84a'] },
  { icon: 'calendar' as IconName, color: '#3b82f6', flat: ['#5cc8ff', '#0a84d6'] },
  { icon: 'sword' as IconName, color: '#eab308', flat: ['#ffe05c', '#d99a00'] },
];
function DemoIcon({ d, style, color, px = 28 }: { d: (typeof DEMO)[number]; style: 'classico' | 'flat'; color: 'cores' | 'mono'; px?: number }) {
  const mono = color === 'mono';
  const css: CSSProperties =
    style === 'flat'
      ? { background: mono ? 'linear-gradient(180deg, color-mix(in srgb, var(--accent) 65%, #fff), var(--accent))' : `linear-gradient(180deg, ${d.flat[0]}, ${d.flat[1]})`, color: mono ? 'var(--on-accent)' : '#fff' }
      : { background: mono ? 'var(--raised)' : `color-mix(in srgb, ${d.color} 16%, var(--raised))`, color: mono ? 'var(--accent-text)' : d.color };
  return (
    <span className="demo-ic" style={{ ...css, width: px, height: px }}>
      <Icon name={d.icon} size={Math.round(px * 0.55)} />
    </span>
  );
}
function OptRow({ on, name, desc, onPick, children }: { on: boolean; name: string; desc: string; onPick: () => void; children: ReactNode }) {
  return (
    <button type="button" role="radio" aria-checked={on} className={`opt-row${on ? ' on' : ''}`} onClick={onPick}>
      <span className="opt-radio" aria-hidden="true" />
      <span className="opt-text">
        <strong>{name}</strong>
        <small>{desc}</small>
      </span>
      <span className="opt-demo" aria-hidden="true">{children}</span>
    </button>
  );
}
