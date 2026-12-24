import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../store';
import { go } from '../router';
import { addEpisode, addWatch, findLink, hueOf, initials, linkName, nameFromTitle, nextEpisode, saveWatch, stopText, watchCounts, watchOf, watchSections, wheresOf, newWatch, WATCH_STATUS, WHERE, type Shared, type WatchFilter } from '../assistir';
import { removeItem } from '../lists';
import type { ListItem, UserList, WatchInfo, WatchStatus } from '../types';
import { formatDMY, todayISO, uid } from '../utils';
import { Chips, Empty, Field, Icon, notify, Segmented, Sheet, StickyHead, useBackToClose } from '../ui';
import { useVideoTitle, VideoThumb } from '../VideoCard';
import { parseVideoLink } from '../videoLink';
import { Cols } from '../Cols';

/**
 * M34 (24/12, prévia https://claude.ai/artifact/BDZTVbqxWUYyr3KrTkDfEU): Filmes e séries, uma lista do tipo `assistir`.
 * Fichas de situação e, fixo ao lado, o filtro de onde assistir; "+1 ep" na própria lista. Regras em `src/assistir.ts`.
 */

/** Capa: a do vídeo, se o link é do YouTube; senão, cor e iniciais do nome. */
function Poster({ name, link }: { name: string; link: string }) {
  const v = parseVideoLink(link);
  const h = hueOf(name);
  return (
    <span className="wt-poster" style={{ background: `linear-gradient(160deg, hsl(${h} 62% 42%), hsl(${(h + 30) % 360} 60% 16%))` }} aria-hidden="true">
      <span>{initials(name)}</span>
      {v?.thumb && <VideoThumb key={v.id} v={v} bare />}
    </span>
  );
}

const Stars = ({ n }: { n: number }) => (
  <span className="wt-stars" role="img" aria-label={`Nota ${n} de 5`}>
    {'★'.repeat(n)}
  </span>
);

function WatchRow({ l, it, onOpen }: { l: UserList; it: ListItem; onOpen: () => void }) {
  const { update } = useStore();
  const w = watchOf(it);
  const meta = [w.type === 'serie' ? 'Série' : 'Filme', w.where, w.by && `indicou ${w.by}`].filter(Boolean).join(' · ');
  const stop = stopText(w);
  const plus = () => {
    update(addEpisode(l.id, it.id));
    notify(`${it.text}: ${stopText(nextEpisode(w))}`, undefined, { action: { label: 'Desfazer', fn: () => update(saveWatch(l.id, it.id, it.text, w)) } });
  };
  return (
    <li className="row wt-row">
      <button type="button" className="wt-open" onClick={onOpen}>
        <Poster name={it.text} link={w.link} />
        <span className="row-body">
          <span className="row-title">{it.text}</span>
          <span className="row-meta">{meta}</span>
          {w.type === 'serie' && w.status !== 'visto' && stop && <span className="row-meta">Parou em {stop}</span>}
          {w.status === 'visto' && (
            <span className="row-meta">
              {w.rating !== null && <Stars n={w.rating} />} {w.seenAt && `Visto em ${formatDMY(w.seenAt)}`}
            </span>
          )}
        </span>
      </button>
      {w.type === 'serie' && w.status === 'vendo' && (
        <button type="button" className="btn soft small wt-plus" onClick={plus} aria-label={`Mais um episódio de ${it.text}`}>
          +1 ep
        </button>
      )}
      {w.link && (
        <a className="wt-link" href={w.link} target="_blank" rel="noopener noreferrer" aria-label={`Abrir o link de ${it.text} (${linkName(w.link)})`}>
          <Icon name="link" size={18} />
        </a>
      )}
    </li>
  );
}

export function WatchList({ l }: { l: UserList }) {
  const [f, setF] = useState<WatchFilter>({ status: 'todas', where: '' });
  const [pick, setPick] = useState(false);
  const [sheet, setSheet] = useState<string | null>(null); // id do item; '' = novo
  const whereBtn = useRef<HTMLButtonElement>(null);
  const wheres = wheresOf(l);
  // O último item daquele lugar saiu: o filtro volta para todos.
  const where = wheres.some((x) => x.where === f.where) ? f.where : '';
  const n = watchCounts(l, where);
  const sections = watchSections(l, { ...f, where });
  const editing = sheet ? l.items.find((i) => i.id === sheet) : undefined;
  return (
    <>
      <StickyHead>
        <div className="wt-filters">
          <div className="chips cat-chips" role="group" aria-label="Situação">
            {(['todas', 'quero', 'vendo', 'visto'] as const).map((s) => (
              <button key={s} type="button" aria-pressed={f.status === s} className={`chip-btn${f.status === s ? ' on' : ''}`} onClick={() => setF({ ...f, status: s })}>
                {s === 'todas' ? 'Todas' : WATCH_STATUS[s]} <b>{n[s]}</b>
              </button>
            ))}
          </div>
          {wheres.length > 0 && (
            <button ref={whereBtn} type="button" className={`chip-btn wt-where${where ? ' on' : ''}`} aria-haspopup="menu" aria-expanded={pick} onClick={() => setPick(true)}>
              <span>{where || 'Onde'}</span>
              <Icon name="down" size={14} />
            </button>
          )}
        </div>
      </StickyHead>
      {pick && <WherePop anchor={whereBtn.current} value={where} options={wheres} onPick={(w) => setF({ ...f, where: w })} onClose={() => setPick(false)} />}
      <Cols>
        {sections.map((s) => (
          <section key={s.status} className="card">
            <div className="card-head">
              <h2>{WATCH_STATUS[s.status]}</h2>
              <span className="muted small">{s.items.length}</span>
            </div>
            <ul className="list">
              {s.items.map((it) => (
                <WatchRow key={it.id} l={l} it={it} onOpen={() => setSheet(it.id)} />
              ))}
            </ul>
          </section>
        ))}
        {sections.length === 0 && (
          <section className="card">
            <Empty>{l.items.length ? 'Nada aqui com este filtro.' : 'Guarde o que você quer ver: toque no + e escreva o nome. No Android, com o app instalado, também dá para usar Compartilhar no Instagram, no TikTok ou no YouTube e escolher MyKhaos.'}</Empty>
            {l.items.length === 0 && (
              <button type="button" className="btn primary block" style={{ marginTop: 12 }} onClick={() => setSheet('')}>
                <Icon name="plus" size={18} /> Filme ou série
              </button>
            )}
          </section>
        )}
      </Cols>
      {/* O + da barra usa o + da tela: aqui ele (escondido) já abre "Novo filme ou série". */}
      <button type="button" className="fab wt-fab" onClick={() => setSheet('')} aria-label="Novo filme ou série">
        <Icon name="plus" size={26} />
      </button>
      {sheet === '' && <WatchSheet listId={l.id} onClose={() => setSheet(null)} />}
      {editing && <WatchSheet key={editing.id} listId={l.id} item={editing} onClose={() => setSheet(null)} />}
    </>
  );
}

/** Menu compacto do filtro "Onde", colado embaixo do botão, no estilo do ⋮. */
function WherePop({ anchor, value, options, onPick, onClose }: { anchor: HTMLElement | null; value: string; options: { where: string; count: number }[]; onPick: (where: string) => void; onClose: () => void }) {
  useBackToClose(onClose);
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => first.current?.focus({ preventScroll: true }), []);
  const r = anchor?.getBoundingClientRect();
  const top = (r?.bottom ?? 60) + 6;
  const all = [{ where: '', count: options.reduce((a, o) => a + o.count, 0) }, ...options];
  return createPortal(
    <>
      <div
        className="page-menu-shade"
        onPointerDown={(e) => {
          e.preventDefault();
          onClose();
        }}
        onClick={onClose}
      />
      <div className="page-menu wt-pop" role="menu" aria-label="Onde assistir" style={{ top, right: Math.max(8, document.documentElement.clientWidth - (r?.right ?? 0)), maxHeight: window.innerHeight - top - 16 }} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
        {all.map((o, k) => (
          <button
            key={o.where || '-'}
            ref={k === 0 ? first : undefined}
            type="button"
            role="menuitemradio"
            aria-checked={value === o.where}
            className={value === o.where ? 'on' : undefined}
            onClick={() => {
              onPick(o.where);
              onClose();
            }}
          >
            <span>{o.where || 'Qualquer lugar'}</span>
            <em>{o.count}</em>
          </button>
        ))}
      </div>
    </>,
    document.body,
  );
}

const num = (t: string) => {
  const n = Number(t.replace(/\D/g, '').slice(0, 4));
  return n > 0 ? n : null;
};

/** Novo ou editar. `shared`: o que veio do Compartilhar do celular. `openAfter`: ao guardar, abre a lista. */
export function WatchSheet({ listId, item, shared, openAfter, onClose }: { listId: string | null; item?: ListItem; shared?: Shared | null; openAfter?: boolean; onClose: () => void }) {
  const { data, update } = useStore();
  const [name, setName] = useState(item?.text ?? shared?.name ?? '');
  const [w, setW] = useState<WatchInfo>(() => (item ? watchOf(item) : newWatch()));
  const [linkText, setLinkText] = useState(item ? watchOf(item).link : (shared?.link ?? ''));
  const [other, setOther] = useState(false);
  const set = (p: Partial<WatchInfo>) => setW((x) => ({ ...x, ...p }));
  const link = findLink(linkText);
  const badLink = !!linkText.trim() && !link;
  const auto = useVideoTitle(item ? null : parseVideoLink(link));
  const suggested = auto ? nameFromTitle(auto) : '';
  const finalName = name.trim() || suggested;
  // Lugares prontos e os que você já escreveu em outras listas de filmes.
  const wheres = [...new Set([...WHERE, ...data.lists.flatMap((l) => l.items.map((i) => i.watch?.where ?? '')), other ? '' : w.where])].filter(Boolean);

  function save() {
    if (!finalName || badLink) return;
    const info: WatchInfo = { ...w, where: w.where.trim(), by: w.by.trim(), note: w.note.trim(), link, seenAt: w.status === 'visto' ? (w.seenAt ?? todayISO()) : null, ...(w.type === 'filme' ? { season: null, episode: null } : {}) };
    if (item && listId) {
      update(saveWatch(listId, item.id, finalName, info));
      notify('Salvo', `${finalName} · ${WATCH_STATUS[info.status]}`);
      return onClose();
    }
    const id = uid();
    let target = '';
    update((d) => {
      const next = addWatch(listId, finalName, info, id)(d);
      target = next.lists.find((l) => l.items.some((i) => i.id === id))?.id ?? '';
      return next;
    });
    notify(`Guardado em ${WATCH_STATUS[info.status]}`, finalName);
    onClose();
    if (openAfter) window.setTimeout(() => target && go(`listas/${target}`), 0);
  }

  function del() {
    if (!item || !listId) return;
    update(removeItem(listId, item.id));
    notify(`${item.text} saiu da lista`, undefined, { action: { label: 'Desfazer', fn: () => update((d) => ({ ...d, lists: d.lists.map((l) => (l.id === listId && !l.items.some((i) => i.id === item.id) ? { ...l, items: [...l.items, item] } : l)) })) } });
    onClose();
  }

  return (
    <Sheet
      title={item ? item.text : 'Novo filme ou série'}
      onClose={onClose}
      footer={
        <div className="btn-row">
          {item && (
            <button type="button" className="btn danger" onClick={del}>
              Remover
            </button>
          )}
          <button type="button" className="btn primary" disabled={!finalName || badLink} onClick={save}>
            {item ? 'Salvar' : `Guardar em ${WATCH_STATUS[w.status]}`}
          </button>
        </div>
      }
    >
      <div className="form">
        <Segmented label="Tipo" value={w.type} onChange={(type) => set({ type })} options={[{ value: 'filme', label: 'Filme' }, { value: 'serie', label: 'Série' }]} />
        <Field label="Nome" hint={!name.trim() && suggested ? 'Veio do YouTube; dá para trocar.' : undefined}>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={suggested || 'Ex.: Duna: Parte Dois'} autoFocus={!item && !shared} autoComplete="off" />
        </Field>
        <div className="field">
          <span className="field-label">Situação</span>
          <Segmented<WatchStatus> label="Situação" value={w.status} onChange={(status) => set({ status })} options={(['quero', 'vendo', 'visto'] as const).map((s) => ({ value: s, label: WATCH_STATUS[s] }))} />
        </div>
        {w.type === 'serie' && w.status !== 'quero' && (
          <div className="field">
            <div className="form-row">
              <Field label="Temporada">
                <input className="input" inputMode="numeric" value={w.season ?? ''} onChange={(e) => set({ season: num(e.target.value) })} placeholder="1" />
              </Field>
              <Field label="Último episódio visto">
                <input className="input" inputMode="numeric" value={w.episode ?? ''} onChange={(e) => set({ episode: num(e.target.value) })} placeholder="1" />
              </Field>
            </div>
            {w.status === 'vendo' && (
              <button type="button" className="btn soft block" style={{ marginTop: 8 }} onClick={() => setW(nextEpisode(w))}>
                +1 episódio (vai para {stopText(nextEpisode(w))})
              </button>
            )}
          </div>
        )}
        {w.status !== 'quero' && (
          <div className="field">
            <span className="field-label">Nota</span>
            <div className="wt-rate" role="radiogroup" aria-label="Nota de 1 a 5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" role="radio" aria-checked={w.rating === n} aria-label={`${n} de 5`} className={w.rating !== null && n <= w.rating ? 'on' : ''} onClick={() => set({ rating: w.rating === n ? null : n })}>
                  ★
                </button>
              ))}
            </div>
          </div>
        )}
        {w.status === 'visto' && (
          <Field label="Visto em">
            <input className="input" type="date" max={todayISO()} value={w.seenAt ?? todayISO()} onChange={(e) => set({ seenAt: e.target.value || null })} />
          </Field>
        )}
        <div className="field">
          <span className="field-label">Onde assistir</span>
          <Chips
            label="Onde assistir"
            value={other ? '+' : w.where}
            onChange={(v) => {
              setOther(v === '+');
              set({ where: v === '+' || v === w.where ? '' : v });
            }}
            options={[...wheres.map((x) => ({ value: x, label: x })), { value: '+', label: 'Outro' }]}
          />
          {other && <input className="input" style={{ marginTop: 8 }} value={w.where} onChange={(e) => set({ where: e.target.value })} placeholder="Escreva onde" aria-label="Outro lugar" autoFocus />}
        </div>
        <Field label="Link (opcional)" hint={badLink ? 'Isto não parece um link. Copie de novo ou apague.' : 'Instagram, TikTok, YouTube ou o trailer.'}>
          <input className="input" value={linkText} onChange={(e) => setLinkText(e.target.value)} placeholder="Cole o link aqui" inputMode="url" autoComplete="off" />
        </Field>
        {link && (
          <a className="btn soft block" href={link} target="_blank" rel="noopener noreferrer">
            <Icon name="link" size={18} /> Abrir no {linkName(link)}
          </a>
        )}
        <Field label="Quem indicou (opcional)">
          <input className="input" value={w.by} onChange={(e) => set({ by: e.target.value })} placeholder="Ex.: Ana" autoComplete="off" />
        </Field>
        <Field label="Anotação (opcional)">
          <input className="input" value={w.note} onChange={(e) => set({ note: e.target.value })} placeholder="Ex.: ver no fim de semana" autoComplete="off" />
        </Field>
      </div>
    </Sheet>
  );
}
