import { SECTIONS } from '../App';
import { useStore } from '../store';
import type { AppData } from '../types';
import { useState } from 'react';
import { FAVORITABLE, favoriteItems, menuModules, swapIntoBar } from '../moduleBar';
import { Icon, notify, PageHeader, Sheet, type IconName } from '../ui';
import { hiddenFrom, isHidden, moduleOf, toggleModule, visibleFrom } from '../setup';
import { NAV_GROUPS } from '../nav';
import { arrange, moveCard } from '../cardLayout';
import { cloudStatus, hasUnsaved, syncNow, useCloud, type CloudState } from '../cloud';
import { go } from '../router';

/** E51: um toque sincroniza com o Google (sem conta ligada, abre a tela da conta). */
async function syncShortcut(connected: boolean) {
  if (!connected) return go('ajustes/conta');
  notify('Sincronizando…');
  await syncNow(true);
  const st = cloudStatus();
  if (st === 'ok') notify('Tudo salvo no Google');
  else if (st === 'offline') notify('Sem internet', 'A cópia é salva quando a conexão voltar.');
  else if (st === 'reconectar') notify('Falta continuar sincronizando', 'Toque de novo em Sincronizar para entrar no Google.');
  else if (st === 'erro') notify('Não deu para sincronizar', 'Tente de novo em instantes.');
}

/** Todos os módulos. Controle e Contas ficam dentro de Finanças (na barra de baixo). */
const LINKS: { path: string; hint: string }[] = [
  { path: 'financas', hint: 'Despesas, receitas, cartões, caixinhas, orçamento e relatórios' },
  { path: 'diario', hint: 'Registros, humor e revisão da semana' },
  { path: 'agenda', hint: 'Calendário, compromissos e tarefas' },
  { path: 'nucleo', hint: 'Hábitos, meditação, respiração e treinos' },
  { path: 'listas', hint: 'Mercado com preços, compras, cozinha (receitas) e checklists' },
  { path: 'estudos', hint: 'Biblioteca, ciclos de estudo, notebooks, fontes e mapas mentais' },
  { path: 'carreira', hint: 'Trabalho atual, reuniões, projetos, currículo e vagas' },
  { path: 'objetivos', hint: 'Todas as metas do app num lugar só' },
  { path: 'saude', hint: 'Água e sono; em breve dieta, remédios e consultas' },
  { path: 'arquivo', hint: 'Anotações rápidas e informações importantes' },
  { path: 'voce', hint: 'Perfil, metas e sugestões para você' },
  { path: 'jornada', hint: 'Desbloqueia com 14 dias de uso' },
  { path: 'ajustes', hint: 'Aparência, módulos, barras, conta Google, backup e dados' },
];

interface Item {
  id: string;
  label: string;
  short: string;
  icon: IconName;
  hint: string;
  href?: string;
  onClick?: () => void;
  badge?: number;
}

/** Nomes curtos para caber embaixo do ícone. */
const SHORT: Record<string, string> = { nucleo: 'Núcleo', ajustes: 'Ajustes' };
/** Onde a ordem fica guardada (mesmo lugar do lápis das outras telas; entra no backup). */
const KEY_MODULES = 'mais';
const KEY_SHORTCUTS = 'mais-atalhos';

/** Uma entrada do Mais: cartão (lista) ou ícone (grade). No lápis vira bloco parado com setas. */
function Entry({ it, grid, editing, first, last, onMove, onPick, picked, nav }: { it: Item; grid: boolean; editing: boolean; first: boolean; last: boolean; onMove: (dir: -1 | 1) => void; onPick?: () => void; picked?: boolean; nav?: 'switch' }) {
  const icon = (
    <span className={grid ? 'mg-icon' : 'tile-icon ic-sz'} data-mod={it.id}>
      <Icon name={it.icon} size={grid ? 24 : undefined} />
      {grid && it.badge ? <span className={`mg-badge${it.badge < 0 ? ' dot' : ''}`}>{it.badge > 0 ? it.badge : ''}</span> : null}
    </span>
  );
  const body = grid ? (
    <>
      {icon}
      <span className="mg-name">{it.short}</span>
    </>
  ) : (
    <>
      {icon}
      <span className="tile-text">
        <strong>{it.label}</strong>
        <span className="muted">{it.hint}</span>
      </span>
    </>
  );
  const cls = grid ? 'mg-cell' : 'tile';
  if (editing) {
    const [back, fwd] = grid ? (['left', 'right'] as const) : (['up', 'down'] as const);
    return (
      <div className={`${cls} editing${picked ? ' picked' : ''}`}>
        {onPick ? (
          <button type="button" className="mg-pick" aria-pressed={!!picked} aria-label={`Pôr ${it.label} na barra`} onClick={onPick}>
            {body}
          </button>
        ) : (
          body
        )}
        <span className="mais-move">
          <button type="button" aria-label={`Mover ${it.label} para ${grid ? 'a esquerda' : 'cima'}`} disabled={first} onClick={() => onMove(-1)}>
            <Icon name={back} size={18} />
          </button>
          <button type="button" aria-label={`Mover ${it.label} para ${grid ? 'a direita' : 'baixo'}`} disabled={last} onClick={() => onMove(1)}>
            <Icon name={fwd} size={18} />
          </button>
        </span>
      </div>
    );
  }
  const chevron = grid ? null : <Icon name="right" size={18} />;
  return it.href ? (
    <a className={cls} href={it.href} data-nav={nav} aria-label={grid && it.badge ? `${it.label}: ${it.hint}` : undefined}>
      {body}
      {chevron}
    </a>
  ) : (
    <button type="button" className={cls} onClick={it.onClick}>
      {body}
      {chevron}
    </button>
  );
}

/** Módulos e atalhos da gaveta (menu), na ordem escolhida no lápis. E2: a tela Mais saiu; tudo mora aqui. */
function maisItems(data: AppData, grid: boolean, cloud: CloudState | null = null) {
  const kept = LINKS.filter((l) => isHidden(data, l.path));
  // E65: os 3 favoritos ficam só na barra de baixo.
  const modules: Item[] = menuModules(
    LINKS.filter((l) => l.path !== 'ajustes' && l.path !== 'voce' && !isHidden(data, l.path)).map((l) => {
      const s = SECTIONS.find((x) => x.path === l.path)!;
      return { id: l.path, label: s.label, short: SHORT[l.path] ?? s.label, icon: s.icon, hint: l.hint, href: `#/${l.path}` };
    }),
    data.settings.favorites,
  );
  const shortcuts: Item[] = [
    { id: 'ajustes', label: 'Configurações', short: 'Ajustes', icon: 'settings', hint: 'Aparência, módulos, barras, conta Google, backup e dados', href: '#/ajustes' },
    { id: 'barra', label: 'Como usar o app', short: 'Como usar', icon: 'info', hint: 'Tutorial da barra e um guia rápido de cada módulo', href: '#/ajuda' },
    // E51: sincronizar com um toque; E52: Você virou atalho (sai da lista de módulos).
    { id: 'sincronizar', label: 'Sincronizar', short: 'Sincronizar', icon: 'cloud', hint: cloud ? `Salvar e trazer as mudanças (${cloud.email})` : 'Ligar a conta Google para guardar uma cópia', onClick: () => void syncShortcut(!!cloud), badge: hasUnsaved(data, cloud) ? -1 : undefined },
    { id: 'voce', label: 'Você', short: 'Você', icon: 'user', hint: 'Perfil, metas e sugestões para você', href: '#/voce' },
    ...(kept.length > 0
      ? [{ id: 'guardados', label: grid ? 'Guardados' : `Guardados · ${kept.length}`, short: 'Guardados', icon: 'archive' as IconName, hint: `${keptNames(kept.map((l) => l.path))}: desligados, com tudo o que você já registrou`, href: '#/guardados', badge: kept.length }]
      : []),
  ];
  const layouts = data.settings.cards;
  return { modules, shortcuts, mods: arrange(modules, layouts[KEY_MODULES]).shown, tools: arrange(shortcuts, layouts[KEY_SHORTCUTS]).shown };
}

/** E21.2: o Mais dentro da gaveta que sobe ao puxar a barra (sempre em grade, sem lápis). */
/**
 * E28: o menu da gaveta usa as categorias do antigo menu lateral (Geral, Organização pessoal, Financeiro,
 * Bem-estar, Estudos, Carreira, Planejamento) — as mesmas da barra lateral do computador (NAV_GROUPS).
 * Cada uma traz os módulos e as telas de dentro; o que ainda não existe aparece apagado, com "em breve".
 */
/** Módulo de uma tela (para a cor do ícone); "em breve" sem tela usa o nome. */
const modOf = (to?: string) => (to ? (moduleOf(to) ?? to.split('/')[0]) : undefined);

function menuGroups(data: AppData): { title: string; items: { to?: string; label: string; icon: IconName }[] }[] {
  return NAV_GROUPS.map((g) => ({
    title: g.title,
    items: g.items.filter((it) => it.to !== 'inicio' && it.to !== 'guardados' && it.to !== 'voce' && !(it.to && isHidden(data, it.to))),
  })).filter((g) => g.items.some((it) => it.to));
}

/**
 * E65: troca um favorito da barra; o módulo que sai entra no começo do Menu.
 * Módulo Guardado escolhido para a barra volta à vista.
 */
export function swapFavorite(data: AppData, update: (fn: (d: AppData) => AppData) => void, slot: number, id: string) {
  const r = swapIntoBar(data.settings.favorites, slot, id, data.settings.cards[KEY_MODULES]?.order ?? []);
  if (!r.replaced) return null;
  const kept = isHidden(data, id);
  update((d) => {
    const hidden = kept ? hiddenFrom(toggleModule(visibleFrom(d.settings.hiddenModules), id)) : d.settings.hiddenModules;
    const layout = { order: r.order, hidden: d.settings.cards[KEY_MODULES]?.hidden ?? [] };
    return { ...d, settings: { ...d.settings, favorites: r.favorites, hiddenModules: hidden, cards: { ...d.settings.cards, [KEY_MODULES]: layout }, ...(kept && id === 'jornada' ? { journeyWanted: true } : {}) } };
  });
  return { ...r, kept };
}

/** E21.2 + E25 + E66: o menu inteiro na gaveta que sobe ao puxar a barra (no celular, sempre em grade; lápis muda a ordem e os favoritos). */
export function MaisPanel({ editing = false }: { editing?: boolean }) {
  const { data, update } = useStore();
  const view = 'grade' as 'misto' | 'grade' | 'lista'; // E66: a escolha Misto · Grade · Lista saiu do celular
  const [pick, setPick] = useState<string | null>(null);
  const cloud = useCloud();
  const { modules, shortcuts, mods, tools } = maisItems(data, view !== 'lista', cloud);
  const layouts = data.settings.cards;
  const move = (key: string, all: Item[], id: string, dir: -1 | 1) =>
    update((d) => ({ ...d, settings: { ...d.settings, cards: { ...d.settings.cards, [key]: moveCard(all, layouts[key], id, dir) } } }));
  const grid = view !== 'lista';
  const isMods = (key: string) => key === KEY_MODULES;
  const row = (items: Item[], all: Item[], key: string) =>
    items.map((it, i) => (
      <Entry
        key={it.id}
        it={it}
        grid={grid}
        editing={editing}
        first={i === 0}
        last={i === items.length - 1}
        onMove={(dir) => move(key, all, it.id, dir)}
        onPick={isMods(key) ? () => setPick((p) => (p === it.id ? null : it.id)) : undefined}
        picked={isMods(key) && pick === it.id}
        nav={isMods(key) ? 'switch' : undefined}
      />
    ));
  const name = (id: string) => FAVORITABLE.find((f) => f.id === id)?.label ?? id;
  function toSlot(slot: number) {
    if (!pick) return;
    const r = swapFavorite(data, update, slot, pick);
    setPick(null);
    if (r?.replaced) notify(`${name(pick)} na barra`, `${name(r.replaced)} voltou para o Menu.`);
  }
  const favs = favoriteItems(data.settings.favorites);
  return (
    <>
      {editing && (
        <>
          <p className="muted small mais-edit-hint">{pick ? 'Agora toque no espaço da barra que vai trocar.' : 'Toque num módulo para pôr na barra, ou use as setas para mudar a ordem. Toque no lápis de novo para terminar.'}</p>
          <div className="mg-slots" role="group" aria-label="Espaços da barra de baixo">
            {favs.map((f, i) => (
              <button key={f.id} type="button" className={`mg-slot${pick ? ' armed' : ''}`} disabled={!pick || FAVORITABLE.every((x) => x.id !== pick)} aria-label={`Espaço ${i + 1}: ${f.label}`} onClick={() => toSlot(i)}>
                <span className="mg-icon" data-mod={f.id}>
                  <Icon name={f.icon as IconName} size={20} />
                </span>
                <span className="mg-name">{f.label}</span>
              </button>
            ))}
          </div>
        </>
      )}
      <div className={grid ? 'mg-grid' : 'tile-grid'}>{row(mods, modules, KEY_MODULES)}</div>
      <h2 className="section-title">Atalhos</h2>
      <div className={grid ? 'mg-grid small' : 'tile-grid'}>{row(tools, shortcuts, KEY_SHORTCUTS)}</div>
      {!editing &&
        menuGroups(data).map((g) => (
          <section key={g.title} className="menu-group">
            <h2 className="section-title">{g.title}</h2>
            {view === 'grade' ? (
              <div className="mg-grid small">
                {g.items.map((it) =>
                  it.to ? (
                    <a key={it.label} className="mg-cell" href={`#/${it.to}`}>
                      <span className="mg-icon" data-mod={modOf(it.to)}>
                        <Icon name={it.icon} size={22} />
                      </span>
                      <span className="mg-name">{it.label}</span>
                    </a>
                  ) : (
                    <span key={it.label} className="mg-cell off" aria-disabled="true">
                      <span className="mg-icon" data-mod={modOf(it.to)}>
                        <Icon name={it.icon} size={22} />
                      </span>
                      <span className="mg-name">{it.label}</span>
                      <em className="soon-tag">em breve</em>
                    </span>
                  ),
                )}
              </div>
            ) : (
              <div className="menu-list">
                {g.items.map((it) =>
                  it.to ? (
                    <a key={it.label} className="menu-row" href={`#/${it.to}`}>
                      <span className="tile-icon ic-sz" data-mod={modOf(it.to)}>
                        <Icon name={it.icon} size={18} />
                      </span>
                      <span className="menu-row-name">{it.label}</span>
                      <Icon name="right" size={16} />
                    </a>
                  ) : (
                    <span key={it.label} className="menu-row off" aria-disabled="true">
                      <span className="tile-icon ic-sz" data-mod={modOf(it.to)}>
                        <Icon name={it.icon} size={18} />
                      </span>
                      <span className="menu-row-name">{it.label}</span>
                      <em className="soon-tag">em breve</em>
                    </span>
                  ),
                )}
              </div>
            )}
          </section>
        ))}
    </>
  );
}

const label = (path: string) => SECTIONS.find((x) => x.path === path)?.label ?? path;
/** "Notas", "Notas e Jornada", "Notas, Você e Jornada" */
function keptNames(paths: string[]) {
  const names = paths.map(label);
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}`;
}

/** E2: quantos módulos estão guardados (a barra lateral do computador só mostra Guardados quando há algum). */
export const keptCount = (data: AppData) => LINKS.filter((l) => isHidden(data, l.path)).length;

/** Guardados (E17): os módulos desligados num lugar só, cada um com "Trazer de volta". */
export function Guardados() {
  const { data, update } = useStore();
  const kept = LINKS.filter((l) => isHidden(data, l.path));
  function bringBack(path: string) {
    const next = toggleModule(visibleFrom(data.settings.hiddenModules), path);
    update((d) => ({ ...d, settings: { ...d.settings, hiddenModules: hiddenFrom(next), ...(path === 'jornada' ? { journeyWanted: true } : {}) } }));
    notify(label(path), 'De volta à vista.');
  }
  return (
    <>
      <PageHeader title="Guardados" />
      <p className="muted small" style={{ marginTop: 0 }}>
        Módulos desligados. Continuam abrindo normalmente, com tudo o que você já registrou. "Trazer de volta" põe o módulo à vista de novo.
      </p>
      {kept.length === 0 ? (
        <section className="card">
          <p className="muted" style={{ margin: 0 }}>Nenhum módulo guardado. Todos estão à vista no menu.</p>
        </section>
      ) : (
        <section className="card">
          <ul className="list">
            {kept.map((l) => {
              const s = SECTIONS.find((x) => x.path === l.path)!;
              return (
                <li key={l.path} className="row kept-row">
                  <a className="kept-open" href={`#/${l.path}`}>
                    <span className="tile-icon ic-sz" data-mod={l.path}>
                      <Icon name={s.icon} />
                    </span>
                    <span className="row-body">
                      <span className="row-title">{s.label}</span>
                      <span className="row-meta">{l.hint}</span>
                    </span>
                  </a>
                  <button type="button" className="btn soft small" onClick={() => bringBack(l.path)}>
                    Trazer de volta
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}

/** E59: o que a lista mostra ao lado de cada módulo. */
function whereIs(data: AppData, favs: string[], id: string): string {
  const n = favs.indexOf(id);
  if (n >= 0) return `Na barra · espaço ${n + 1}`;
  return isHidden(data, id) ? 'Guardado' : 'No menu';
}

/**
 * E59: a barra de baixo desenhada (casa · 3 espaços · +). Tocar num espaço abre a lista de módulos
 * para pôr ali; troca só aquele espaço. Módulo que já está em outro espaço troca de lugar; Guardado volta à vista.
 */
export function BarModules() {
  const { data, update } = useStore();
  const favs = data.settings.favorites;
  const [slot, setSlot] = useState<number | null>(null);
  const items = favoriteItems(favs);
  const name = (x: string | null) => FAVORITABLE.find((f) => f.id === x)?.label ?? '';
  function pick(id: string) {
    if (slot === null) return;
    setSlot(null);
    const from = favs.indexOf(id);
    const r = swapFavorite(data, update, slot, id);
    if (!r?.replaced) return;
    const kept = r.kept;
    const where = from >= 0 ? `${name(r.replaced)} foi para o espaço ${from + 1}.` : `${name(r.replaced)} voltou para o começo do Menu.`;
    notify(`${name(id)} no espaço ${slot + 1}`, kept ? `${where} ${name(id)} saiu de Guardados e voltou à vista.` : where);
  }
  return (
    <>
      <div className="bar-draw" role="group" aria-label="Barra de baixo do Início">
        <span className="bd-end" aria-hidden="true">
          <Icon name="home" size={22} />
        </span>
        <div className="bd-mid">
          {items.map((it, i) => (
            <button key={it.id} type="button" className="bd-slot" aria-label={`Espaço ${i + 1}: ${it.label}. Trocar`} onClick={() => setSlot(i)}>
              <Icon name={it.icon as IconName} size={22} />
              <small>{it.label}</small>
            </button>
          ))}
        </div>
        <span className="bd-end plus" aria-hidden="true">
          <Icon name="plus" size={22} />
        </span>
      </div>
      {slot !== null && (
        <Sheet title={`Espaço ${slot + 1} da barra`} onClose={() => setSlot(null)}>
          <p className="muted small" style={{ marginTop: 0 }}>
            Escolha o módulo deste espaço. Se ele já estiver em outro espaço, os dois trocam de lugar.
          </p>
          <ul className="list">
            {FAVORITABLE.map((f) => {
              const here = favs[slot] === f.id;
              return (
                <li key={f.id}>
                  <button type="button" className={`row fav-pick${here ? ' on' : ''}`} aria-pressed={here} onClick={() => pick(f.id)}>
                    <span className="tile-icon ic-sz" data-mod={f.id}>
                      <Icon name={f.icon as IconName} />
                    </span>
                    <div className="row-body">
                      <span className="row-title">{f.label}</span>
                      <span className="row-meta">{whereIs(data, favs, f.id)}</span>
                    </div>
                    {here && <Icon name="check" size={20} />}
                  </button>
                </li>
              );
            })}
          </ul>
        </Sheet>
      )}
    </>
  );
}
