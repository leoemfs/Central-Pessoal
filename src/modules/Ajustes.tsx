import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties, type ReactNode } from 'react';
import { useStore } from '../store';
import { discardedCount, emptyData, normalize } from '../data';
import { dbGet, dbSet } from '../db';
import type { Theme } from '../types';
import { formatDateTime, formatDMY, toISO, todayISO } from '../utils';
import { Icon, notify, PageHeader, Segmented, Toggle, type IconName } from '../ui';
import { favoriteItems } from '../moduleBar';
import { FavoritesSheet } from './Mais';
import { ACCENTS, accentById } from '../theme';
import { fitFavorites, hiddenFrom, MIN_VISIBLE, MODULES, rhythmLabel, toggleModule, visibleFrom } from '../setup';
import { RhythmPicker, openSetup } from './Montagem';
import { GoogleCard } from './ContaGoogle';
import { disconnect, GOOGLE_CLIENT_ID, useCloud, type CloudStatus } from '../cloud';
import type { ViewProps } from '../App';
import { canSpeak, getSoundMode, setSoundMode, soundLabel, speak, SOUND_MODES, type SoundMode } from '../fala';
import { appearanceSummary, SETTINGS_GROUPS, SETTINGS_PAGES, settingsPage, type SettingsPageId } from '../settingsPages';


const UNDO_KEY = 'antesDaImportacao';
interface Snapshot {
  at: string;
  reason: 'importacao' | 'apagar' | 'nuvem';
  data: unknown;
}

export function Ajustes({ route }: ViewProps) {
  const { data, update, replace, persisted } = useStore();
  const page = settingsPage(route.sub);
  const at = page?.id ?? null;
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ tone: 'green' | 'red'; text: string } | null>(null);
  const [favPick, setFavPick] = useState(false);
  // C3: cópia dos dados de antes da última importação (ou de "apagar tudo"), para desfazer.
  const [undo, setUndo] = useState<Snapshot | null>(null);
  useEffect(() => {
    dbGet<Snapshot | null>(UNDO_KEY).then((x) => setUndo(x && typeof x.at === 'string' ? x : null)).catch(() => setUndo(null));
  }, []);
  const broken = discardedCount(data);
  const cloud = useCloud();
  // Cada página mostra só os avisos dela.
  useEffect(() => setMessage(null), [at]);

  async function keepCopy(reason: Snapshot['reason']): Promise<boolean> {
    const snap: Snapshot = { at: new Date().toISOString(), reason, data };
    try {
      await dbSet(UNDO_KEY, snap);
      setUndo(snap);
      return true;
    } catch {
      return false;
    }
  }

  function undoLast() {
    if (!undo) return;
    const what = undo.reason === 'importacao' ? 'a importação' : undo.reason === 'nuvem' ? 'o "usar a cópia da nuvem"' : 'o "apagar tudo"';
    if (!confirm(`Desfazer ${what} de ${formatDMY(toISO(new Date(undo.at)))}? Os dados voltam a ser os de antes, e o que foi feito depois disso se perde.`)) return;
    replace(normalize(undo.data));
    dbSet(UNDO_KEY, null).catch(() => undefined);
    setUndo(null);
    setMessage({ tone: 'green', text: 'Pronto: os dados voltaram a ser os de antes.' });
  }
  const { iconStyle, iconColors } = data.settings;
  function setSetting(patch: Partial<typeof data.settings>) {
    update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  }

  function setAccent(accent: string | null) {
    update((d) => ({ ...d, settings: { ...d.settings, accent } }));
  }

  function exportBackup() {
    const stamp = new Date().toISOString();
    const blob = new Blob([JSON.stringify({ ...data, settings: { ...data.settings, lastBackupAt: stamp } }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cp-hub-backup-${todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    update((d) => ({ ...d, settings: { ...d.settings, lastBackupAt: stamp } }));
    setMessage({ tone: 'green', text: 'Backup exportado. Guarde o arquivo em um lugar seguro (ex.: Google Drive).' });
  }

  async function importBackup(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const imported = normalize(JSON.parse(await file.text()));
      const n = imported.expenses.length + imported.journal.length + imported.tasks.length + imported.events.length + imported.notes.length + imported.habits.length;
      const synced = cloud ? ' Com a conta Google ligada, o backup também vale para os outros aparelhos.' : '';
      if (!confirm(`Importar ${n} item(ns) de "${file.name}"? Isso substitui todos os dados atuais deste aparelho (dá para desfazer depois, aqui em Backup).${synced}`)) return;
      if (!(await keepCopy('importacao')) && !confirm('Não foi possível guardar uma cópia dos dados atuais para desfazer. Importar mesmo assim?')) return;
      replace(imported);
      const bad = discardedCount(imported) - broken;
      setMessage({ tone: 'green', text: `Backup importado: ${n} item(ns).${bad > 0 ? ` ${bad} registro(s) com defeito ficaram guardados à parte.` : ''}` });
    } catch {
      setMessage({ tone: 'red', text: 'Arquivo inválido. Escolha um backup .json exportado pelo CP Hub.' });
    }
  }

  async function clearAll() {
    const synced = cloud ? ' A conta Google será desligada neste aparelho: a cópia no Drive e os outros aparelhos continuam com os dados.' : '';
    if (confirm(`Apagar TODOS os dados deste aparelho? Dá para desfazer em Backup logo depois; mesmo assim, exporte um backup antes, se quiser.${synced}`)) {
      await keepCopy('apagar');
      // Sem isso, "apagar" viraria exclusão em todos os aparelhos na próxima sincronização.
      if (cloud) disconnect();
      replace({ ...normalize(emptyData()), settings: { ...normalize(emptyData()).settings, theme: data.settings.theme } });
      setMessage({ tone: 'green', text: 'Todos os dados foram apagados.' });
    }
  }

  const counts: [string, number][] = [
    ['Despesas', data.expenses.length],
    ['Cartões', data.cards.length],
    ['Diário', data.journal.length],
    ['Compromissos', data.events.length],
    ['Tarefas', data.tasks.length],
    ['Hábitos', data.habits.length],
    ['Anotações', data.notes.length],
  ];
  const backupSummary = data.settings.lastBackupAt ? `Último: ${formatDMY(toISO(new Date(data.settings.lastBackupAt)))}` : 'Nenhum backup ainda';
  const summaries: Record<SettingsPageId, string> = {
    conta: cloud ? cloudLine(cloud.status, cloud.lastSavedAt) : 'Entre para sincronizar entre aparelhos',
    aparencia: appearanceSummary(data.settings.theme, accentById(data.settings.accent)?.name ?? null),
    inicio: data.settings.hiddenModules.includes('diario') ? 'Favoritos e módulos à vista' : 'Favoritos, módulos à vista e ritmo do Diário',
    barras: 'Nomes dos ícones, toque e rolagem',
    som: `${soundLabel(getSoundMode())} · meditação, respiração e treinos`,
    backup: backupSummary,
    armazenamento: `${persisted ? 'Protegido' : 'Proteção não garantida'} · dados e apagar tudo`,
  };

  return (
    <>
      {page ? (
        <>
          {/* C21: sem "‹ Configurações" aqui: no computador o caminho do topo já leva de volta. */}
          <PageHeader title={page.label} />
        </>
      ) : (
        <PageHeader title="Configurações" />
      )}

      {message && (
        <div className={`alert ${message.tone}`} role="status">
          {message.text}
        </div>
      )}

      {!page && <SettingsList summaries={summaries} email={cloud?.email ?? null} />}

      {at === 'aparencia' && (
      <section className="card">
        <h3 className="pz-title first">Tema</h3>
        <Segmented<Theme>
          label="Tema"
          value={data.settings.theme}
          onChange={(theme) => update((d) => ({ ...d, settings: { ...d.settings, theme } }))}
          options={[
            { value: 'dark', label: 'Escuro' },
            { value: 'light', label: 'Claro' },
            { value: 'system', label: 'Automático' },
          ]}
        />
        <p className="muted small" style={{ marginTop: 10 }}>
          {data.settings.theme === 'system' ? 'Segue o tema do celular ou computador.' : 'Vale para todas as telas do app.'}
        </p>
        <h3 className="pz-title">Estilo dos ícones</h3>
        <div className="opt-rows" role="radiogroup" aria-label="Estilo dos ícones">
          {([
            ['classico', 'Clássico', 'Desenho com fundo suave, como sempre foi.'],
            ['flat', 'Flat', 'Quadrado com degradê, também na barra.'],
          ] as const).map(([v, name, desc]) => (
            <OptRow key={v} on={iconStyle === v} name={name} desc={desc} onPick={() => setSetting({ iconStyle: v })}>
              {DEMO.map((d) => <DemoIcon key={d.icon} d={d} style={v} color={iconColors} />)}
            </OptRow>
          ))}
        </div>
        <h3 className="pz-title">Cor dos ícones</h3>
        <div className="opt-rows" role="radiogroup" aria-label="Cor dos ícones">
          {([
            ['cores', 'Colorido', 'Cada módulo e categoria com a sua cor.'],
            ['mono', 'Monocromático', 'Tudo na cor de destaque.'],
          ] as const).map(([v, name, desc]) => (
            <OptRow key={v} on={iconColors === v} name={name} desc={desc} onPick={() => setSetting({ iconColors: v })}>
              {DEMO.map((d) => <DemoIcon key={d.icon} d={d} style={iconStyle} color={v} />)}
            </OptRow>
          ))}
        </div>
        {/* E49 (05/12): o tamanho dos ícones só aparece no computador; no celular fica sempre o Médio. */}
        <div className="desk-only">
        <h3 className="pz-title">Tamanho dos ícones</h3>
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
        </div>
        <div className="field" style={{ marginTop: 14 }}>
          <span className="field-label">Cor de destaque</span>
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
        </div>
        <h3 className="pz-title">Efeitos</h3>
        <div className="toggle-row first">
          <div>
            <strong>Vidro fosco</strong>
            <span className="muted small">A barra de cima, o bloco preso no topo e a barra de favoritos deixam ver, embaçado, o que passa por trás. Desligado, ficam com fundo sólido.</span>
          </div>
          <Toggle checked={data.settings.frostedGlass} onChange={(v) => setSetting({ frostedGlass: v })} label="Vidro fosco" />
        </div>
      </section>
      )}

      {at === 'inicio' && (
      <section className="card">
        <h3 className="pz-title first">Favoritos do Início</h3>
        <p className="muted small">Os ícones da barra de baixo ao lado do Início (4). Dentro de um módulo, a estrela na ponta da barra mostra os favoritos para trocar de módulo.</p>
        <div className="fav-row">
          {favoriteItems(data.settings.favorites).map((f) => (
            <span key={f.id} className="fav-chip">
              <Icon name={f.icon as IconName} size={18} /> {f.label}
            </span>
          ))}
          <button type="button" className="btn soft small" onClick={() => setFavPick(true)}>
            <Icon name="edit" size={16} /> Trocar
          </button>
        </div>

        <h3 className="pz-title">Módulos à vista</h3>
        <p className="muted small">Desligado vai para Guardados, no menu, sem apagar nada. Pelo menos {MIN_VISIBLE} à vista.</p>
        <div className="chips" role="group" aria-label="Módulos à vista">
          {MODULES.map((m) => {
            const visible = visibleFrom(data.settings.hiddenModules);
            const on = visible.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                className={`chip-btn${on ? ' on' : ''}`}
                aria-pressed={on}
                onClick={() => {
                  const next = toggleModule(visible, m.id);
                  if (next === visible) return notify(`Pelo menos ${MIN_VISIBLE} módulos`, 'Ligue outro antes de desligar este.');
                  update((d) => ({ ...d, settings: { ...d.settings, hiddenModules: hiddenFrom(next), favorites: fitFavorites(d.settings.favorites, next), ...(m.id === 'jornada' ? { journeyWanted: !on } : {}) } }));
                  notify(m.label, on ? 'Foi para Guardados, no menu.' : 'De volta à vista.');
                }}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <h3 className="pz-title">Montar o app</h3>
        <p className="muted small">Escolher de novo, em poucos passos, os módulos à vista e os favoritos.</p>
        <button type="button" className="btn soft block" onClick={() => openSetup('convite')}>
          <Icon name="grid" size={16} /> Montar o app do seu jeito
        </button>

        {data.settings.journeyUnlockedAt && !data.settings.hiddenModules.includes('jornada') && (
          <>
            <h3 className="pz-title">Jornada</h3>
            <div className="toggle-row">
              <div>
                <strong>Modo Jornada</strong>
                <span className="muted small">Desligado, o app fica sem nada de jogo. Nada se perde: o XP e os registros continuam guardados, e a Jornada volta inteira ao ligar.</span>
              </div>
              <Toggle checked={data.settings.journeyChoice === 'quero'} onChange={(v) => setSetting({ journeyChoice: v ? 'quero' : 'depois' })} label="Modo Jornada" />
            </div>
            {data.settings.journeyChoice === 'quero' && (
              <div className="toggle-row">
                <div>
                  <strong>Mostrar a Jornada no Início</strong>
                  <span className="muted small">Um cartão com o personagem, o nível e o que há de novo.</span>
                </div>
                <Toggle checked={data.settings.journeyCard} onChange={(v) => setSetting({ journeyCard: v })} label="Mostrar a Jornada no Início" />
              </div>
            )}
          </>
        )}

        {!data.settings.hiddenModules.includes('diario') && (
          <>
            <h3 className="pz-title">Ritmo do Diário</h3>
            <p className="muted small">Agora: {rhythmLabel(data.settings.journalRhythm)}. O Início só convida nesse ritmo e nunca conta falta.</p>
            <RhythmPicker value={data.settings.journalRhythm} onChange={(journalRhythm) => setSetting({ journalRhythm })} />
          </>
        )}
      </section>
      )}

      {at === 'barras' && (
      <section className="card">
        <div className="toggle-row first">
          <div>
            <strong>Forma da casa e do +</strong>
            <span className="muted small">Os dois botões das pontas da barra de baixo.</span>
          </div>
        </div>
        <Segmented<'redondo' | 'quase'>
          label="Forma da casa e do +"
          value={data.settings.barShape}
          onChange={(v) => setSetting({ barShape: v })}
          options={[
            { value: 'redondo', label: 'Redondo' },
            { value: 'quase', label: 'Quase redondo' },
          ]}
        />
        <div className="toggle-row">
          <div>
            <strong>Esconder o nome embaixo dos ícones</strong>
            <span className="muted small">Para quem já conhece os ícones: a barra fica mais baixa, só com os desenhos. Segurar o ícone continua mostrando o nome.</span>
          </div>
          <Toggle checked={data.settings.hideBarLabels} onChange={(v) => setSetting({ hideBarLabels: v })} label="Esconder o nome embaixo dos ícones" />
        </div>
        <div className="toggle-row">
          <div>
            <strong>Esconder as barras ao rolar</strong>
            <span className="muted small">A barra de cima, o mês e as abas e a barra de baixo somem ao rolar para baixo e voltam ao subir.</span>
          </div>
          <Toggle checked={data.settings.hideOnScroll} onChange={(v) => setSetting({ hideOnScroll: v })} label="Esconder as barras ao rolar" />
        </div>
      </section>
      )}
      {favPick && <FavoritesSheet onClose={() => setFavPick(false)} />}

      {at === 'som' && <SoundSettings />}

      {at === 'conta' && <GoogleCard onMessage={setMessage} />}

      {at === 'backup' && (
      <section className="card">
        <p className="set-meta">{backupSummary}</p>
        <p className="muted">{cloud ? 'Além da cópia no Google Drive, você pode exportar um arquivo de backup de vez em quando.' : 'Seus dados ficam só neste aparelho. Exporte um backup de vez em quando — ele também serve para levar tudo para outro aparelho.'}</p>
        <div className="btn-row" style={{ marginTop: 14 }}>
          <button type="button" className="btn primary" onClick={exportBackup}>
            <Icon name="download" size={18} /> Exportar
          </button>
          <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
            <Icon name="upload" size={18} /> Importar
          </button>
        </div>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={importBackup} />
        {data.journal.some((e) => e.photos.length > 0) && (
          <p className="muted small" style={{ marginTop: 10 }}>
            As fotos do Diário não vão no arquivo de backup: ficam neste aparelho{cloud ? ' e no seu Google Drive' : ' (ligue a conta Google para guardá-las no Drive)'}.
          </p>
        )}
        {undo && (
          <button type="button" className="btn ghost" style={{ marginTop: 10, width: '100%' }} onClick={undoLast}>
            <Icon name="undo" size={18} /> Desfazer {undo.reason === 'importacao' ? 'importação' : undo.reason === 'nuvem' ? '"usar a da nuvem"' : '"apagar tudo"'} de {formatDMY(toISO(new Date(undo.at)))}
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
        <button type="button" className="btn danger block" style={{ marginTop: 12 }} onClick={clearAll}>
          <Icon name="trash" size={18} /> Apagar todos os dados
        </button>
      </section>
      )}

      {!page && <p className="muted small center">CP Hub · {cloud ? 'seus dados ficam no aparelho e no seu Google Drive' : 'seus dados não saem do seu aparelho'}</p>}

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

/** E22: a tela de entrada das Configurações, com os temas em grupos (como nos ajustes do celular). */
/** M58: Sino e voz · Só sino · Silêncio nas práticas do Núcleo (vale para este aparelho). */
function SoundSettings() {
  const [mode, setMode] = useState<SoundMode>(getSoundMode);
  const voice = canSpeak();
  return (
    <section className="card">
      <div className="toggle-row first">
        <div>
          <strong>Som nas práticas</strong>
          <span className="muted small">Meditação, respiração, alongamentos e treinos. Dá para trocar também no botão de som, no topo da prática.</span>
        </div>
      </div>
      <Segmented<SoundMode>
        label="Som nas práticas"
        value={mode}
        onChange={(v) => {
          setSoundMode(v);
          setMode(v);
        }}
        options={SOUND_MODES.map((m) => ({ value: m.value, label: m.label }))}
      />
      <p className="muted small">{SOUND_MODES.find((m) => m.value === mode)!.hint}</p>
      {voice ? (
        <button type="button" className="btn" onClick={() => speak('Olá! Esta é a voz das práticas. Inspire… e expire devagar.', true)}>
          <Icon name="volume" size={18} /> Testar a voz
        </button>
      ) : (
        <p className="muted small">Este navegador não tem voz. O sino continua funcionando.</p>
      )}
      <p className="muted small">A voz é a do próprio celular, em português, e vale para este aparelho. Deixe a tela acesa durante a prática.</p>
    </section>
  );
}

function SettingsList({ summaries, email }: { summaries: Record<SettingsPageId, string>; email: string | null }) {
  const row = (id: SettingsPageId) => {
    const p = SETTINGS_PAGES.find((x) => x.id === id)!;
    return (
      <a key={id} className="set-row" href={`#/ajustes/${id}`}>
        <span className="set-icon">
          <Icon name={p.icon as IconName} />
        </span>
        <span className="set-text">
          <strong>{p.label}</strong>
          <span>{summaries[id]}</span>
        </span>
        <Icon name="right" size={18} />
      </a>
    );
  };
  return (
    <>
      {GOOGLE_CLIENT_ID && (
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
      )}
      {SETTINGS_GROUPS.map((g) => (
        <div key={g.join()} className="set-group">
          {g.map(row)}
        </div>
      ))}
    </>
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
