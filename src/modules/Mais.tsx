import { MOUSE, paraMouse } from '../mouse';
import { SECTIONS } from '../App';
import { useStore } from '../store';
import type { AppData } from '../types';
import { useState } from 'react';
import { FAVORITABLE, favoriteItems, menuModules, swapIntoBar } from '../moduleBar';
import { Icon, notify, PageHeader, Sheet, type IconName } from '../ui';
import { useLocked } from '../Cadeado';
import { hiddenFrom, isHidden, toggleModule, visibleFrom } from '../setup';
import { arrange, normalizeLayout } from '../cardLayout';
import { useHoldDrag } from '../holdDrag';
import { cloudStatus, hasUnsaved, syncNow, useCloud, type CloudState } from '../cloud';
import { go } from '../router';

/** E51: um toque sincroniza com o Google (sem conta ligada, abre a tela da conta). */
export async function syncShortcut(connected: boolean) {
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
  { path: 'diario', hint: 'Registros, humor e memórias' },
  { path: 'agenda', hint: 'Calendário, compromissos e tarefas' },
  { path: 'nucleo', hint: 'Hábitos, mente, treino, água, sono, remédios e consultas' },
  { path: 'estudos', hint: 'Biblioteca, ciclos de estudo, notebooks, fontes e mapas mentais' },
  { path: 'carreira', hint: 'Trabalho atual, reuniões, projetos, currículo e vagas' },
  { path: 'objetivos', hint: 'Metas, revisões da semana e seu perfil' },
  { path: 'arquivo', hint: 'Anotações, ideias e listas (mercado, preços, receitas, checklists)' },
  { path: 'pessoas', hint: 'Quem importa, aniversários e visitas' },
  { path: 'crescer', hint: 'Um texto por dia, biblioteca e métodos para aplicar' },
  { path: 'eventos', hint: 'Metamorfose: o evento do ano, desafios e compromisso' },
  { path: 'destravar', hint: 'Para começar: uma coisa por vez, 2 minutos e despejo mental' },
  { path: 'jornada', hint: 'Desbloqueia com 14 dias com registro' },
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
  /** C33: módulo trancado com o PIN (cadeado pequeno no ícone). */
  locked?: boolean;
}

/** Nomes curtos para caber embaixo do ícone. */
const SHORT: Record<string, string> = { ajustes: 'Ajustes' };
/** Onde a ordem fica guardada (mesmo lugar do lápis das outras telas; entra no backup). */
const KEY_MODULES = 'mais';
const KEY_SHORTCUTS = 'mais-atalhos';

/** Uma entrada do Mais: cartão (lista) ou ícone (grade). E84: segurar e arrastar muda a ordem; no lápis, tocar escolhe o favorito. */
function Entry({ it, grid, editing, hole, onPick, picked, nav }: { it: Item; grid: boolean; editing: boolean; hole: boolean; onPick?: () => void; picked?: boolean; nav?: 'switch' }) {
  const icon = (
    <span className={grid ? 'mg-icon' : 'tile-icon ic-sz'} data-mod={it.id}>
      <Icon name={it.icon} size={grid ? 24 : undefined} />
      {it.locked && <span className="mg-lock"><Icon name="lock" size={12} /></span>}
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
  const cls = `${grid ? 'mg-cell' : 'tile'} hold-drag${hole ? ' drag-hole' : ''}`;
  if (editing) {
    return (
      <div className={`${cls} editing${picked ? ' picked' : ''}`} data-drag-id={it.id}>
        {onPick ? (
          <button type="button" className="mg-pick" aria-pressed={!!picked} aria-label={`Pôr ${it.label} na barra`} onClick={onPick}>
            {body}
          </button>
        ) : (
          body
        )}
      </div>
    );
  }
  const chevron = grid ? null : <Icon name="right" size={18} />;
  return it.href ? (
    <a className={cls} href={it.href} data-nav={nav} data-drag-id={it.id} aria-label={grid && it.badge ? `${it.label}: ${it.hint}` : undefined}>
      {body}
      {chevron}
    </a>
  ) : (
    <button type="button" className={cls} onClick={it.onClick} data-drag-id={it.id}>
      {body}
      {chevron}
    </button>
  );
}

/** Módulos e atalhos da gaveta (menu), na ordem escolhida no lápis. E2: a tela Mais saiu; tudo mora aqui. */
function maisItems(data: AppData, grid: boolean, cloud: CloudState | null = null, locked: string[] = []) {
  const kept = LINKS.filter((l) => isHidden(data, l.path));
  // E65: os 3 favoritos ficam só na barra de baixo.
  const modules: Item[] = menuModules(
    LINKS.filter((l) => l.path !== 'ajustes' && l.path !== 'voce' && !isHidden(data, l.path)).map((l) => {
      const s = SECTIONS.find((x) => x.path === l.path)!;
      return { id: l.path, label: s.label, short: SHORT[l.path] ?? s.label, icon: s.icon, hint: l.hint, href: `#/${l.path}`, locked: locked.includes(l.path) };
    }),
    data.settings.favorites,
  );
  const shortcuts: Item[] = [
    { id: 'ajustes', label: 'Configurações', short: 'Ajustes', icon: 'settings', hint: 'Aparência, módulos, barras, conta Google, backup e dados', href: '#/ajustes' },
    { id: 'barra', label: 'Como usar o app', short: 'Como usar', icon: 'help', hint: 'Tutorial da barra e um guia rápido de cada módulo', href: '#/ajuda' },
    // E51: sincronizar com um toque; E52: Você virou atalho (sai da lista de módulos).
    { id: 'sincronizar', label: 'Sincronizar', short: 'Sincronizar', icon: 'sync', hint: cloud ? `Salvar e trazer as mudanças (${cloud.email})` : 'Ligar a conta Google para guardar uma cópia', onClick: () => void syncShortcut(!!cloud), badge: hasUnsaved(data, cloud) ? -1 : undefined },
    { id: 'voce', label: 'Você', short: 'Você', icon: 'user', hint: 'Seu perfil e sugestões (Evolução › Perfil)', href: '#/objetivos/perfil' },
    // PE2: o Tempo virou atalho (sai da lista de módulos); Eventos virou módulo.
    { id: 'tempo', label: 'Tempo', short: 'Tempo', icon: 'weather', hint: 'Previsão do tempo e aviso de chuva', href: '#/tempo' },
    ...(kept.length > 0
      ? [{ id: 'guardados', label: grid ? 'Guardados' : `Guardados · ${kept.length}`, short: 'Guardados', icon: 'archive' as IconName, hint: `${keptNames(kept.map((l) => l.path))}: desligados, com tudo o que você já registrou`, href: '#/guardados', badge: kept.length }]
      : []),
  ];
  const layouts = data.settings.cards;
  return { modules, shortcuts, mods: arrange(modules, layouts[KEY_MODULES]).shown, tools: arrange(shortcuts, layouts[KEY_SHORTCUTS]).shown };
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
  const { modules, shortcuts, mods, tools } = maisItems(data, view !== 'lista', cloud, useLocked());
  // E84: a ordem nova (só dos que estão à vista) entra na ordem guardada; os outros (favoritos, guardados) não saem do lugar.
  const drop = (key: string, all: Item[]) => (ids: string[]) =>
    update((d) => {
      const base = normalizeLayout(all, d.settings.cards[key]);
      const slots = base.order.map((id, i) => (ids.includes(id) ? i : -1)).filter((i) => i >= 0);
      const order = [...base.order];
      slots.forEach((at, n) => (order[at] = ids[n]));
      const saved = d.settings.cards[key]?.order ?? [];
      return { ...d, settings: { ...d.settings, cards: { ...d.settings.cards, [key]: { order: [...order, ...saved.filter((x) => !order.includes(x))], hidden: base.hidden } } } };
    });
  const grid = view !== 'lista';
  const modDrag = useHoldDrag(mods.map((m) => m.id), drop(KEY_MODULES, modules));
  const toolDrag = useHoldDrag(tools.map((m) => m.id), drop(KEY_SHORTCUTS, shortcuts));
  const isMods = (key: string) => key === KEY_MODULES;
  const row = (items: Item[], key: string, d: ReturnType<typeof useHoldDrag>) =>
    d.order
      .map((id) => items.find((x) => x.id === id))
      .filter((x): x is Item => !!x)
      .map((it) => (
        <Entry
          key={it.id}
          it={it}
          grid={grid}
          editing={editing}
          hole={d.dragId === it.id}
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
          <p className="muted small mais-edit-hint">{pick ? paraMouse('Agora toque no espaço da barra que vai trocar.') : MOUSE ? 'Clique num módulo para pôr na barra. Para mudar a ordem, arraste o módulo. Clique no lápis de novo para terminar.' : 'Toque num módulo para pôr na barra. Para mudar a ordem, segure e arraste (com ou sem o lápis). Toque no lápis de novo para terminar.'}</p>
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
      <div ref={modDrag.ref} className={`${grid ? 'mg-grid' : 'tile-grid'} drag-box`}>{row(mods, KEY_MODULES, modDrag)}</div>
      <h2 className="section-title">Atalhos</h2>
      <div ref={toolDrag.ref} className={`${grid ? 'mg-grid mg-short' : 'tile-grid'} drag-box`}>{row(tools, KEY_SHORTCUTS, toolDrag)}</div>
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
  const starter = data.settings.startedAt !== null; // E94: quem começou só com o essencial ainda não usou estes módulos
  function bringBack(path: string) {
    const next = toggleModule(visibleFrom(data.settings.hiddenModules), path);
    update((d) => ({ ...d, settings: { ...d.settings, hiddenModules: hiddenFrom(next), ...(path === 'jornada' ? { journeyWanted: true } : {}) } }));
    notify(label(path), starter ? 'Ligado: já está no menu.' : 'De volta à vista.');
  }
  return (
    <>
      <PageHeader title="Guardados" />
      <p className="muted small" style={{ marginTop: 0 }}>
        {starter
          ? paraMouse('Módulos que não estão no seu menu. Toque no nome para conhecer e em Ligar para pôr no menu. Nada do que você registrar se perde.')
          : 'Módulos desligados. Continuam abrindo normalmente, com tudo o que você já registrou. "Trazer de volta" põe o módulo à vista de novo.'}
      </p>
      {kept.length === 0 ? (
        <section className="card">
          <p className="muted" style={{ margin: 0 }}>Nenhum módulo guardado. Todos estão à vista no menu.</p>
        </section>
      ) : (
        <section className="card">
          <ul className="duas list">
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
                    {starter ? 'Ligar' : 'Trazer de volta'}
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
