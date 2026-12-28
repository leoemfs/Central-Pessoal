import { EscreverLinha } from '../../EscreverLinha';
import { useEffect, useState, type ReactNode } from 'react';
import { webUrl } from '../../links';
import { usePagePath, usePageCrumbs } from '../../pageTitle';
import { useStore } from '../../store';
import { go } from '../../router';
import type { SourceKind, StudyData, StudyNotebook, StudySource, StudyStatus } from '../../types';
import { isHidden, library, newMap, newNotebook, SOURCE_KINDS, sourceKind, STATUS_LABEL, touch, trackPath, type Library, type TrackView } from '../../estudos';
import { Field, Icon, MultiChips, notify, Pill, Sheet, Toggle, type IconName } from '../../ui';
import { fromBranches } from '../../mapas';
import { formatDate, todayISO, uid } from '../../utils';
import { appName, parseVideoLink } from '../../videoLink';
import { useVideoTitle, VideoCard } from '../../VideoCard';
import { applyPack, type PackResult, type StudyPack } from '../../studyPack';
import { readCourse } from '../../curso';
import { addCat } from '../../livros';
import { coverOf, NB_COLORS, NB_ICONS, sameCat } from '../../notebooks';
import { BookSheet } from './Livros';
import { WishSheet } from './QueroAprender';

/** Dados de Estudos + biblioteca montada + atalho para alterar só a parte de estudos. */
export function useStudy() {
  const { data, update } = useStore();
  const study = data.study;
  const lib = library(study);
  // M48: os horários marcados "Mostrar na Agenda" viram compromissos "de Estudos" (a loja cuida disso em toda alteração, I1).
  const set = (fn: (s: StudyData) => StudyData) => update((d) => ({ ...d, study: fn(d.study) }));
  return { study, lib, set };
}

export const nowISO = () => new Date().toISOString();

/** Copia para a área de transferência; se o navegador não deixar, seleciona o texto para copiar à mão. */
export async function copy(text: string, fallback?: HTMLTextAreaElement | null): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    if (fallback) {
      fallback.focus();
      fallback.select();
    }
    return false;
  }
}

/** Caminho de navegação ("Biblioteca › Idiomas › Inglês"): cada parte leva até ela; a última é onde você está. */
export function Path({ items }: { items: { label: string; to?: string }[] }) {
  // E25: no celular, o topo mostra os dois últimos níveis ("Idiomas / Inglês") com a seta ‹; este caminho fica só no computador.
  usePagePath(items[items.length - 2]?.label, items[items.length - 1]?.label);
  // E27: no computador, o caminho vai para a linha de cima da tela (caminho do app todo).
  usePageCrumbs(items);
  return (
    <nav className="st-path" aria-label="Caminho">
      {items.map((it, i) => (
        <span key={i} className="st-path-item">
          {i > 0 && <span className="st-path-sep">›</span>}
          {it.to ? <a href={`#/${it.to}`}>{it.label}</a> : <b aria-current="page">{it.label}</b>}
        </span>
      ))}
    </nav>
  );
}

/** Caminho completo até uma trilha. */
export function trackCrumbs(lib: Library, tr: TrackView): { label: string; to?: string }[] {
  const area = lib.area(tr.areaId);
  const theme = lib.theme(tr.themeId);
  const out: { label: string; to?: string }[] = [{ label: 'Biblioteca', to: 'estudos/biblioteca' }];
  if (area) out.push({ label: area.name, to: `estudos/area/${area.id}` });
  if (theme) out.push({ label: theme.name, to: `estudos/tema/${theme.id}` });
  if (tr.levelId) {
    const l = lib.level(tr.themeId, tr.levelId);
    if (l) out.push({ label: l.name, to: `estudos/nivel/${tr.themeId}/${l.id}` });
  }
  return out;
}

export const STATUS_TONE: Record<StudyStatus, 'gray' | 'orange' | 'green'> = { afazer: 'gray', andando: 'orange', feito: 'green' };
export function StatusPill({ status, children }: { status: StudyStatus; children?: ReactNode }) {
  return (
    <Pill tone={STATUS_TONE[status]}>
      {status === 'feito' && <Icon name="check" size={12} />}
      {children ?? STATUS_LABEL[status]}
    </Pill>
  );
}

/** Barra de progresso de duas cores: concluído (verde) + estudando (laranja). */
export function DualProgress({ done, doing, total }: { done: number; doing: number; total: number }) {
  const p = (n: number) => (total ? (n / total) * 100 : 0);
  return (
    <div className="st-progress" role="img" aria-label={`${done} de ${total} concluídos`}>
      <i className="d" style={{ width: `${p(done)}%` }} />
      <i className="g" style={{ width: `${p(doing)}%` }} />
    </div>
  );
}

/** Link externo de uma fonte (ou só o texto, se não tiver endereço). */
/** M70: "✓ Vista" de um material (vídeo). Marca hoje, ou desmarca. */
export function useToggleWatched() {
  const { set } = useStudy();
  return (id: string) => set((st) => ({ ...st, sources: st.sources.map((x) => (x.id === id ? { ...x, watchedAt: x.watchedAt ? null : todayISO() } : x)) }));
}

export function SourceCard({ s, onEdit, extra, big }: { s: { id?: string; title: string; url: string; kind: SourceKind; watchedAt?: string | null }; onEdit?: () => void; extra?: ReactNode; big?: boolean }) {
  const toggle = useToggleWatched();
  const k = sourceKind(s.kind);
  // M70: link do YouTube ou YT Music vira card com capa.
  const v = parseVideoLink(s.url);
  if (v) {
    const seen = s.watchedAt ? `Vista em ${formatDate(s.watchedAt, { day: '2-digit', month: '2-digit' })}` : s.id ? 'Não vista' : 'Vídeo';
    const edit = onEdit && (
      <button type="button" className="icon-btn st-res-edit" onClick={onEdit} aria-label={`Editar ${s.title}`}>
        <Icon name="edit" size={16} />
      </button>
    );
    return big ? (
      <VideoCard v={v} title={s.title} size="big" sub={`${appName(v)} · ${seen}`} watchedAt={s.watchedAt} onWatched={s.id ? () => toggle(s.id!) : undefined} extra={<>{extra}{edit}</>} />
    ) : (
      <VideoCard v={v} title={s.title} sub={`${appName(v)} · ${seen}`} extra={<>{extra}{edit}</>} />
    );
  }
  const inner = (
    <>
      <span className="st-res-icon">
        <Icon name={k.icon as IconName} size={18} />
      </span>
      <span className="st-res-text">
        <b>{s.title}</b>
        <small>
          {k.label}
          {s.url ? ` · ${s.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}` : ''}
        </small>
      </span>
    </>
  );
  return (
    <div className="st-res">
      {webUrl(s.url) ? (
        <a className="st-res-main" href={webUrl(s.url)!} target="_blank" rel="noopener noreferrer">
          {inner}
          <span className="st-res-go">
            <Icon name="ext" size={16} />
          </span>
        </a>
      ) : (
        <div className="st-res-main">{inner}</div>
      )}
      {extra}
      {onEdit && (
        <button type="button" className="icon-btn st-res-edit" onClick={onEdit} aria-label={`Editar ${s.title}`}>
          <Icon name="edit" size={16} />
        </button>
      )}
    </div>
  );
}

// ---------- Formulários ----------

/** Escolher uma trilha (opcional), agrupada por área. */
export function TrackSelect({ lib, value, onChange, archived }: { lib: Library; value: string; onChange: (v: string) => void; archived: string[] }) {
  return (
    <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Nenhuma: começar do zero</option>
      {lib.areas
        .filter((a) => !archived.includes(a.id))
        .map((a) => {
          const trs = lib.tracks.filter((t) => t.areaId === a.id && !isHidden(archived, a.id, t.id));
          if (!trs.length) return null;
          return (
            <optgroup key={a.id} label={a.name}>
              {trs.map((t) => (
                <option key={t.id} value={t.id}>
                  {[...trackPath(lib, t).slice(1), t.name].join(' › ')}
                </option>
              ))}
            </optgroup>
          );
        })}
    </select>
  );
}

/** M73: capa do notebook em miniatura (listas, atalho e a ficha). Sem cor, fica o ícone azul de sempre. */
export function NbTile({ nb, size = 20 }: { nb: Pick<StudyNotebook, 'color' | 'icon'>; size?: number }) {
  const { hex, icon } = coverOf(nb);
  return (
    <span className={hex ? 'nb-mini' : 'tile-icon st-blue'} style={hex ? { ['--nb' as string]: hex } : undefined}>
      <Icon name={icon as IconName} size={size} />
    </span>
  );
}

export function NotebookSheet({ onClose, notebook, trackId }: { onClose: () => void; notebook?: StudyNotebook; trackId?: string }) {
  const { study, lib, set } = useStudy();
  const [name, setName] = useState(notebook?.name ?? (trackId ? (lib.track(trackId)?.name ?? '') : ''));
  const [track, setTrack] = useState(notebook?.trackId ?? trackId ?? '');
  const [desc, setDesc] = useState(notebook?.desc ?? '');
  const [cat, setCat] = useState(notebook?.cat && study.nbCats.includes(notebook.cat) ? notebook.cat : '');
  const [newCat, setNewCat] = useState('');
  const [color, setColor] = useState(notebook?.color ?? '');
  const [icon, setIcon] = useState(notebook?.icon ?? '');
  const [confirm, setConfirm] = useState(false);
  function save() {
    if (!name.trim()) return notify('Dê um nome ao notebook');
    const now = nowISO();
    const look = { cat: newCat.trim() ? sameCat(study.nbCats, newCat) : cat, color, icon };
    if (notebook) {
      set((s) => ({ ...s, nbCats: addCat(s.nbCats, look.cat), notebooks: s.notebooks.map((n) => (n.id === notebook.id ? touch({ ...n, ...look, name: name.trim(), desc: desc.trim(), trackId: track || null }, 'Notebook editado', now) : n)) }));
      onClose();
      return;
    }
    const nb = { ...newNotebook(name, track ? (lib.track(track) ?? null) : null, null, now, desc), ...look };
    set((s) => ({ ...s, nbCats: addCat(s.nbCats, look.cat), notebooks: [nb, ...s.notebooks] }));
    onClose();
    notify('Notebook criado', track ? 'Cada tópico da trilha virou uma página.' : undefined);
    go(`estudos/notebook/${nb.id}`);
  }
  function del() {
    if (!notebook) return;
    if (!confirm) return setConfirm(true);
    set((s) => ({
      ...s,
      notebooks: s.notebooks.filter((n) => n.id !== notebook.id),
      cycles: s.cycles.map((c) => (c.notebookId === notebook.id ? { ...c, notebookId: null } : c)),
      sources: s.sources.map((x) => ({ ...x, notebookIds: x.notebookIds.filter((i) => i !== notebook.id) })),
      maps: s.maps.map((m) => (m.notebookId === notebook.id ? { ...m, notebookId: null, pageId: null } : m)),
    }));
    onClose();
    notify('Notebook excluído', 'Materiais, mapas e ciclos continuam guardados.');
    go('estudos/notebooks');
  }
  return (
    <Sheet
      title={notebook ? 'Editar notebook' : 'Novo notebook'}
      onClose={onClose}
      footer={
        <div className="btn-row">
          {notebook && (
            <button type="button" className="btn danger" onClick={del}>
              {confirm ? 'Confirmar exclusão' : 'Excluir'}
            </button>
          )}
          <button type="button" className="btn primary" onClick={save}>
            {notebook ? 'Salvar' : 'Criar'}
          </button>
        </div>
      }
    >
      <div className="form">
        <div className="card-form-head nb-form-head">
          <NbTile nb={{ color, icon }} size={26} />
          <Field label="Nome">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Inglês A1, Estudos de IA…" autoFocus={!notebook} />
          </Field>
        </div>
        <Field label="Descrição (opcional)">
          <input className="input" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Para que serve este notebook" />
        </Field>
        <Field label="Trilha de referência (opcional)" hint={notebook ? 'Só muda a referência; as páginas continuam as mesmas.' : 'Com uma trilha, cada tópico vira uma página. Sem trilha, você organiza do seu jeito. Depois dá para juntar tópicos de outras áreas.'}>
          <TrackSelect lib={lib} value={track} onChange={setTrack} archived={study.archived} />
        </Field>
        <div className="field">
          <span className="field-label">Categoria (opcional)</span>
          {study.nbCats.length > 0 && (
            <div className="chips wrap" role="radiogroup" aria-label="Categoria">
              {['', ...study.nbCats].map((c) => (
                <button key={c || '-'} type="button" role="radio" aria-checked={cat === c && !newCat.trim()} className={`chip-btn${cat === c && !newCat.trim() ? ' on' : ''}`} onClick={() => (setCat(c), setNewCat(''))}>
                  {c || 'Sem categoria'}
                </button>
              ))}
            </div>
          )}
          <input className="input" style={study.nbCats.length ? { marginTop: 8 } : undefined} value={newCat} onChange={(e) => setNewCat(e.target.value)} aria-label="Categoria nova" placeholder={study.nbCats.length ? 'Ou crie uma categoria nova' : 'Crie uma: Idiomas, Trabalho, Ideias…'} />
        </div>
        <div className="field">
          <span className="field-label">Cor da capa</span>
          <div className="swatches" role="radiogroup" aria-label="Cor da capa">
            <button type="button" role="radio" aria-checked={!color} aria-label="Sem cor" className={`swatch nb-none${color ? '' : ' on'}`} onClick={() => setColor('')}>
              <Icon name="x" size={18} />
            </button>
            {NB_COLORS.map((c) => (
              <button key={c.id} type="button" role="radio" aria-checked={color === c.id} aria-label={c.name} className={`swatch${color === c.id ? ' on' : ''}`} style={{ background: c.hex }} onClick={() => setColor(c.id)}>
                {color === c.id && <Icon name="check" size={18} />}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="field-label">Ícone da capa</span>
          <div className="icon-grid" role="radiogroup" aria-label="Ícone da capa">
            {NB_ICONS.map((i, k) => {
              const on = k === 0 ? !icon : icon === i.id;
              return (
                <button key={i.id} type="button" role="radio" aria-checked={on} aria-label={i.name} className={on ? 'on' : ''} onClick={() => setIcon(k === 0 ? '' : i.id)}>
                  <Icon name={i.id as IconName} size={20} />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Sheet>
  );
}

export function SourceSheet({ onClose, onSaved, source, preset, notebookId }: { onClose: () => void; onSaved?: (id: string) => void; source?: StudySource; preset?: { title: string; url: string; kind: SourceKind }; notebookId?: string }) {
  const { study, set } = useStudy();
  const [title, setTitle] = useState(source?.title ?? preset?.title ?? '');
  const [url, setUrl] = useState(source?.url ?? preset?.url ?? '');
  const [kind, setKind] = useState<SourceKind>(source?.kind ?? preset?.kind ?? 'site');
  const [note, setNote] = useState(source?.note ?? '');
  const [nbs, setNbs] = useState<string[]>(source?.notebookIds ?? (notebookId ? [notebookId] : []));
  const [confirm, setConfirm] = useState(false);
  const [watched, setWatched] = useState<string | null>(source?.watchedAt ?? null);
  // M70: link do YouTube vira card; o título vem sozinho quando o navegador deixa.
  const video = parseVideoLink(url);
  const auto = useVideoTitle(video);
  useEffect(() => {
    if (auto && !title.trim()) setTitle(auto);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto]);
  function save() {
    if (!title.trim()) return notify('Dê um título ao material');
    let link = url.trim();
    if (video) link = video.url;
    else if (link && !/^https?:\/\//i.test(link) && /\.[a-z]{2,}/i.test(link)) link = `https://${link}`;
    const item: StudySource = { id: source?.id ?? uid(), title: title.trim(), url: link, kind, note: note.trim(), notebookIds: nbs, createdAt: source?.createdAt ?? nowISO(), watchedAt: video ? watched : null };
    set((s) => ({ ...s, sources: source ? s.sources.map((x) => (x.id === item.id ? item : x)) : [item, ...s.sources] }));
    onSaved?.(item.id);
    onClose();
    if (!source) notify('Material guardado', nbs.length ? 'Ligado ao notebook.' : 'Está em Biblioteca › Materiais.');
  }
  function del() {
    if (!source) return;
    if (!confirm) return setConfirm(true);
    set((s) => ({
      ...s,
      sources: s.sources.filter((x) => x.id !== source.id),
      notebooks: s.notebooks.map((n) => ({ ...n, pages: n.pages.map((su) => ({ ...su, sourceIds: su.sourceIds.filter((i) => i !== source.id) })) })),
    }));
    onClose();
    notify('Material excluído');
  }
  return (
    <Sheet
      title={source ? 'Editar material' : 'Novo material'}
      onClose={onClose}
      footer={
        <div className="btn-row">
          {source && (
            <button type="button" className="btn danger" onClick={del}>
              {confirm ? 'Confirmar exclusão' : 'Excluir'}
            </button>
          )}
          <button type="button" className="btn primary" onClick={save}>
            {source ? 'Salvar' : 'Guardar'}
          </button>
        </div>
      }
    >
      <div className="form">
        <Field label="Título">
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Canal de pronúncia, Livro de SQL…" autoFocus={!source && !preset} />
        </Field>
        <Field label="Endereço (opcional)" hint="Link do site, vídeo ou documento. Livro físico pode ficar sem.">
          <input
            className="input"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (parseVideoLink(e.target.value)) setKind('video');
            }}
            placeholder="https://"
            inputMode="url"
          />
        </Field>
        {video && (
          <>
            <VideoCard v={video} title={title.trim() || 'Vídeo do YouTube'} />
            <div className="toggle-row">
              <span>Já vi este vídeo</span>
              <Toggle label="Já vi este vídeo" checked={!!watched} onChange={(on) => setWatched(on ? (source?.watchedAt ?? todayISO()) : null)} />
            </div>
          </>
        )}
        <div className="field">
          <span className="field-label">Tipo</span>
          <div className="chips wrap" role="radiogroup" aria-label="Tipo do material">
            {SOURCE_KINDS.map((k) => (
              <button key={k.value} type="button" role="radio" aria-checked={kind === k.value} className={`chip-btn${kind === k.value ? ' on' : ''}`} onClick={() => setKind(k.value)}>
                {k.label}
              </button>
            ))}
          </div>
        </div>
        <Field label="Observação (opcional)">
          <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ex.: capítulos 1 a 3, minuto 12…" />
        </Field>
        {study.notebooks.length > 0 && (
          <div className="field">
            <span className="field-label">Usar nos notebooks</span>
            <MultiChips options={study.notebooks.map((n) => [n.id, n.name])} value={nbs} onToggle={(id) => setNbs((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]))} label="Notebooks" />
          </div>
        )}
      </div>
    </Sheet>
  );
}

export function NewMapSheet({ onClose, notebookId, pageId, center }: { onClose: () => void; notebookId?: string; pageId?: string; center?: string }) {
  const { set } = useStudy();
  const [name, setName] = useState(center ?? '');
  function save() {
    if (!name.trim()) return notify('Dê um nome ao mapa');
    const m = newMap(name, fromBranches(name.trim(), [{ label: 'Ideia 1', leaves: [] }, { label: 'Ideia 2', leaves: [] }, { label: 'Ideia 3', leaves: [] }]), nowISO(), notebookId ?? null, pageId ?? null);
    set((s) => ({ ...s, maps: [m, ...s.maps] }));
    onClose();
    go(`estudos/mapa/${m.id}`);
  }
  return (
    <Sheet
      title="Novo mapa mental"
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" onClick={save}>
          Criar e editar
        </button>
      }
    >
      <Field label="Ideia central" hint="Fica no meio do mapa. Depois você cria ramos e sub-ramos em volta dela.">
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Front-end, Verbos irregulares…" autoFocus />
      </Field>
    </Sheet>
  );
}

/** Áreas e temas: as "categorias" da Biblioteca. A pessoa cria as suas; o catálogo do app continua igual. */
export function AreasSheet({ onClose, areaId }: { onClose: () => void; areaId?: string }) {
  const { study, lib, set } = useStudy();
  const [mode, setMode] = useState<'tema' | 'area'>(areaId ? 'tema' : 'area');
  const [name, setName] = useState('');
  const [area, setArea] = useState(areaId ?? lib.areas.find((a) => !study.archived.includes(a.id))?.id ?? '');
  function save() {
    if (!name.trim()) return notify(mode === 'area' ? 'Dê um nome à área' : 'Dê um nome ao tema');
    if (mode === 'area') {
      const a = { id: uid(), name: name.trim(), desc: 'Área criada por você.' };
      const t = { id: uid(), areaId: a.id, name: 'Geral' };
      set((s) => ({ ...s, areas: [...s.areas, a], themes: [...s.themes, t] }));
      onClose();
      notify('Área criada', 'Já tem um tema "Geral". Crie trilhas suas dentro dele.');
      go(`estudos/area/${a.id}`);
    } else {
      const t = { id: uid(), areaId: area, name: name.trim() };
      set((s) => ({ ...s, themes: [...s.themes, t] }));
      onClose();
      notify('Tema criado');
      go(`estudos/tema/${t.id}`);
    }
  }
  return (
    <Sheet
      title="Áreas e temas"
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" onClick={save}>
          {mode === 'area' ? 'Criar área' : 'Criar tema'}
        </button>
      }
    >
      <div className="form">
        <p className="muted small" style={{ margin: 0 }}>
          Suas áreas e temas ficam junto com os do app, sem mudar o catálogo. Para tirar uma área da vista, use o arquivo na Biblioteca.
        </p>
        <div className="segmented" role="tablist" aria-label="O que criar">
          {(['area', 'tema'] as const).map((m) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>
              {m === 'area' ? 'Nova área' : 'Novo tema'}
            </button>
          ))}
        </div>
        {mode === 'tema' && (
          <Field label="Na área">
            <select className="input" value={area} onChange={(e) => setArea(e.target.value)}>
              {lib.areas
                .filter((a) => !study.archived.includes(a.id))
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
            </select>
          </Field>
        )}
        <Field label={mode === 'area' ? 'Nome da área' : 'Nome do tema'}>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={mode === 'area' ? 'Ex.: Música, Finanças, Culinária' : 'Ex.: Francês, Excel, Oratória'} />
        </Field>
      </div>
    </Sheet>
  );
}

/** Trilha criada pela pessoa (tópicos um por linha). Também serve para editar uma trilha sua. */
export function TrackSheet({ onClose, themeId, trackId }: { onClose: () => void; themeId?: string; trackId?: string }) {
  const { study, lib, set } = useStudy();
  const mine = trackId ? study.tracks.find((t) => t.id === trackId) : undefined;
  const themes = lib.areas.filter((a) => !study.archived.includes(a.id)).flatMap((a) => a.themes.filter((t) => !isHidden(study.archived, a.id, t.id)).map((t) => ({ id: t.id, label: `${a.name} › ${t.name}` })));
  const [theme, setTheme] = useState(mine?.themeId ?? themeId ?? themes[0]?.id ?? '');
  const [name, setName] = useState(mine?.name ?? '');
  const [desc, setDesc] = useState(mine?.desc ?? '');
  const [topics, setTopics] = useState(mine ? mine.topics.map((t) => t.name).join('\n') : '');
  const [confirm, setConfirm] = useState(false);
  const used = mine ? study.cycles.some((c) => c.trackId === mine.id) : false;
  function save() {
    const lines = topics.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!name.trim()) return notify('Dê um nome à trilha');
    if (!lines.length) return notify('Escreva pelo menos um tópico', 'Um por linha.');
    // Tópicos que já existiam mantêm o id (os ciclos continuam valendo).
    const old = new Map((mine?.topics ?? []).map((t) => [t.name, t.id]));
    const t = { id: mine?.id ?? uid(), themeId: theme, name: name.trim(), desc: desc.trim(), topics: lines.map((l) => ({ id: old.get(l) ?? uid(), name: l })) };
    set((s) => ({ ...s, tracks: mine ? s.tracks.map((x) => (x.id === t.id ? t : x)) : [...s.tracks, t] }));
    onClose();
    if (!mine) {
      notify('Trilha criada');
      go(`estudos/trilha/${t.id}`);
    }
  }
  function del() {
    if (!mine) return;
    if (used) return notify('Esta trilha tem ciclos', 'Exclua os ciclos dela antes, em Ciclos.');
    if (!confirm) return setConfirm(true);
    set((s) => ({ ...s, tracks: s.tracks.filter((x) => x.id !== mine.id), notebooks: s.notebooks.map((n) => (n.trackId === mine.id ? { ...n, trackId: null } : n)) }));
    onClose();
    notify('Trilha excluída');
    go(`estudos/tema/${mine.themeId}`);
  }
  return (
    <Sheet
      title={mine ? 'Editar trilha' : 'Nova trilha sua'}
      onClose={onClose}
      footer={
        <div className="btn-row">
          {mine && (
            <button type="button" className="btn danger" onClick={del}>
              {confirm ? 'Confirmar exclusão' : 'Excluir'}
            </button>
          )}
          <button type="button" className="btn primary" onClick={save}>
            {mine ? 'Salvar' : 'Criar trilha'}
          </button>
        </div>
      }
    >
      <div className="form">
        <Field label="Tema">
          <select className="input" value={theme} onChange={(e) => setTheme(e.target.value)}>
            {themes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Nome da trilha">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Preparação para a certificação" />
        </Field>
        <Field label="Para que serve (opcional)">
          <input className="input" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Uma frase sobre a trilha" />
        </Field>
        <Field label="Tópicos" hint="Um por linha, na ordem que fizer sentido. Depois você escolhe quais estudar em cada ciclo.">
          <textarea className="input" rows={7} value={topics} onChange={(e) => setTopics(e.target.value)} placeholder={'Tópico 1\nTópico 2\nTópico 3'} />
        </Field>
      </div>
    </Sheet>
  );
}

// ---------- Botão + ----------

export type CreateAction = 'ciclo' | 'notebook' | 'tema' | 'livro' | 'fonte' | 'mapa' | 'trilha' | 'areas' | 'pacote';
const CREATE: { id: CreateAction; label: string; hint: string; icon: IconName }[] = [
  { id: 'ciclo', label: 'Novo ciclo', hint: 'Escolha tópicos de uma trilha', icon: 'repeat' },
  { id: 'notebook', label: 'Novo notebook', hint: 'Caderno de anotações e materiais', icon: 'notebook' },
  { id: 'tema', label: 'Novo tema', hint: 'Algo que você quer aprender', icon: 'bulb' },
  { id: 'livro', label: 'Novo livro', hint: 'PDF ou EPUB para ler no app', icon: 'book' },
  { id: 'fonte', label: 'Novo material', hint: 'Site, vídeo, PDF…', icon: 'link' },
  { id: 'mapa', label: 'Novo mapa mental', hint: 'Ideias ligadas em volta de um tema', icon: 'mindmap' },
  { id: 'trilha', label: 'Nova trilha sua', hint: 'Seu próprio roteiro de tópicos', icon: 'route' },
];

/** Menu do + em Estudos. `extra` = ações da tela aberta (ex.: novo assunto no notebook). Por último, separado: áreas e temas. */
export function CreateMenu({ onClose, onPick, extra }: { onClose: () => void; onPick: (a: CreateAction) => void; extra?: { label: string; hint: string; icon: IconName; run: () => void; cats?: boolean }[] }) {
  // M70: uma tela pode trocar as categorias do fim (ex.: Músicas de estudo).
  const cats = extra?.find((e) => e.cats);
  const tile = (key: string, label: string, hint: string, icon: IconName, run: () => void) => (
    <button
      key={key}
      type="button"
      className="tile"
      onClick={() => {
        onClose();
        run();
      }}
    >
      <span className="tile-icon">
        <Icon name={icon} />
      </span>
      <span className="tile-text">
        <strong>{label}</strong>
        <span className="muted">{hint}</span>
      </span>
      <Icon name="right" size={18} />
    </button>
  );
  return (
    <Sheet title="Criar em Estudos" onClose={onClose}>
      <div className="quick-list">
        <EscreverLinha onOpen={onClose} />
        {extra?.filter((e) => !e.cats).map((e) => tile(e.label, e.label, e.hint, e.icon, e.run))}
        {CREATE.filter((c) => !extra?.some((e) => e.label === c.label)).map((c) => tile(c.id, c.label, c.hint, c.icon, () => onPick(c.id)))}
        <hr className="st-sep" />
        {cats ? tile('cats', cats.label, cats.hint, cats.icon, cats.run) : tile('areas', 'Áreas e temas', 'As categorias da sua biblioteca', 'tag', () => onPick('areas'))}
        {tile('pacote', 'Importar um curso', 'Uma IA monta o curso; você importa o arquivo', 'download', () => onPick('pacote'))}
      </div>
    </Sheet>
  );
}

/** Abre a ficha certa para cada item do +. */
export function useCreate() {
  const [open, setOpen] = useState<CreateAction | null>(null);
  const pick = (a: CreateAction) => {
    if (a === 'ciclo') {
      notify('Escolha uma trilha', 'Marque os tópicos e toque em "Montar ciclo".');
      go('estudos/biblioteca');
    } else if (a === 'pacote') go('estudos/importar-curso');
    else setOpen(a);
  };
  const sheet =
    open === 'notebook' ? (
      <NotebookSheet onClose={() => setOpen(null)} />
    ) : open === 'tema' ? (
      <WishSheet onClose={() => setOpen(null)} onSaved={() => go('estudos/biblioteca/aprender')} />
    ) : open === 'livro' ? (
      <BookSheet onClose={() => setOpen(null)} onSaved={() => go('estudos/biblioteca/livros')} />
    ) : open === 'fonte' ? (
      <SourceSheet onClose={() => setOpen(null)} />
    ) : open === 'mapa' ? (
      <NewMapSheet onClose={() => setOpen(null)} />
    ) : open === 'trilha' ? (
      <TrackSheet onClose={() => setOpen(null)} />
    ) : open === 'areas' ? (
      <AreasSheet onClose={() => setOpen(null)} />
    ) : open === 'pacote' ? (
      <PackSheet onClose={() => setOpen(null)} />
    ) : null;
  return { pick, sheet };
}

/**
 * Importar um pacote de estudo (.json): por arquivo do aparelho ou por endereço.
 * `#/estudos/importar/<nome>` abre já com o pacote publicado em `estudos/<nome>.json`.
 */
export function PackSheet({ onClose, url: start = '' }: { onClose: () => void; url?: string }) {
  const { study, set } = useStudy();
  const [url, setUrl] = useState(start);
  const [pack, setPack] = useState<StudyPack | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<PackResult | null>(null);
  const read = (text: string) => {
    const p = readCourse(text);
    if (typeof p === 'string') {
      setPack(null);
      setError(p);
    } else {
      setError('');
      setPack(p);
    }
  };
  const fromUrl = async () => {
    if (!url.trim()) return;
    setBusy(true);
    try {
      const res = await fetch(url.trim(), { cache: 'no-store' });
      if (!res.ok) throw new Error(String(res.status));
      read(await res.text());
    } catch {
      setError('Não deu para baixar o pacote. Confira o endereço e a internet.');
    }
    setBusy(false);
  };
  const doImport = () => {
    if (!pack) return;
    const r = applyPack(study, pack, nowISO());
    set(() => r.study);
    setDone(r);
  };
  // Aberto por link (#/estudos/importar/<nome>): já baixa o pacote.
  useEffect(() => {
    if (start) void fromUrl();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  if (done) {
    const a = done.added;
    const total = Object.values(a).reduce((s, n) => s + n, done.links + done.renewed);
    return (
      <Sheet
        title="Pacote importado"
        onClose={onClose}
        footer={
          <button
            type="button"
            className="btn primary block"
            onClick={() => {
              onClose();
              if (done.notebookId) go(`estudos/notebook/${done.notebookId}`);
            }}
          >
            Abrir o notebook
          </button>
        }
      >
        {total === 0 ? (
          <p className="muted">Tudo deste pacote já estava no seu Estudos. Nada mudou.</p>
        ) : (
          <ul className="list">
            {a.trilhas > 0 && <li className="row">{count(a.trilhas, 'trilha nova', 'trilhas novas')} na Biblioteca</li>}
            {a.topicos > 0 && <li className="row">{count(a.topicos, 'tópico', 'tópicos')}</li>}
            {a.paginas > 0 && <li className="row">{count(a.paginas, 'página', 'páginas')} no notebook</li>}
            {a.fontes > 0 && <li className="row">{count(a.fontes, 'material', 'materiais')}</li>}
            {a.mapas > 0 && <li className="row">{count(a.mapas, 'mapa mental', 'mapas mentais')}</li>}
            {a.ciclos > 0 && <li className="row">{count(a.ciclos, 'ciclo pronto', 'ciclos prontos')} para começar</li>}
            {a.perguntas > 0 && <li className="row">{count(a.perguntas, 'pergunta', 'perguntas')} para revisar</li>}
            {a.questionarios > 0 && <li className="row">{count(a.questionarios, 'questionário', 'questionários')} (na folha Concluí e nas provas das trilhas)</li>}
            {a.projeto > 0 && <li className="row">Projeto do curso, no fim da página do curso</li>}
            {done.renewed > 0 && <li className="row">{count(done.renewed, 'questionário', 'questionários')} com perguntas reescritas (o que você mudou ficou igual)</li>}
            {done.links > 0 && <li className="row">{count(done.links, 'link consertado', 'links consertados')} (o site mudou o endereço)</li>}
          </ul>
        )}
        <p className="muted small" style={{ marginTop: 10 }}>
          Importar de novo nunca apaga nem muda o que você editou: acrescenta o que for novo e troca perguntas e links que o curso melhorou.
        </p>
      </Sheet>
    );
  }
  return (
    <Sheet
      title="Importar pacote de estudo"
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block quebra" disabled={!pack} onClick={doImport}>
          {pack ? `Importar "${pack.nome}"` : 'Escolha um pacote'}
        </button>
      }
    >
      <p className="muted small">Um pacote traz trilhas, um notebook com páginas, materiais, mapas e um ciclo pronto. Fica só no seu aparelho.</p>
      <Field label="Endereço do pacote">
        <input className="input" type="url" inputMode="url" value={url} placeholder="https://…/pacote.json" onChange={(e) => setUrl(e.target.value)} />
      </Field>
      <div className="btn-row">
        <button type="button" className="btn soft small" disabled={!url.trim() || busy} onClick={fromUrl}>
          {busy ? 'Baixando…' : 'Baixar'}
        </button>
        <label className="btn soft small">
          Escolher arquivo
          <input
            type="file"
            accept=".md,.markdown,.txt,.json,text/markdown,text/plain,application/json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) f.text().then(read);
            }}
          />
        </label>
      </div>
      {error && <p className="small" style={{ color: 'var(--red)', marginTop: 10 }}>{error}</p>}
      {pack && (
        <div className="info-box" style={{ marginTop: 12 }}>
          <Icon name="cap" />
          <div>
            <strong>{pack.nome}</strong>
            {pack.temas.flatMap((t) => t.trilhas).length} trilha(s) com {pack.temas.flatMap((t) => t.trilhas.flatMap((x) => x.topicos)).length} tópicos.
          </div>
        </div>
      )}
    </Sheet>
  );
}
