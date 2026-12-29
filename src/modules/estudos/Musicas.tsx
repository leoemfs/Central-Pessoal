import { useEffect, useState } from 'react';
import type { StudyMusic } from '../../types';
import { Chips, Field, Icon, notify, PageHeader, Sheet } from '../../ui';
import { addMusic, musicChips, musicGroups } from '../../musicas';
import { appName, parseVideoLink } from '../../videoLink';
import { useVideoTitle, VideoCard } from '../../VideoCard';
import { putBack, uid } from '../../utils';
import { Path, useStudy } from './shared';

type Extra = { label: string; hint: string; icon: 'music' | 'tag'; run: () => void; cats?: boolean };

/**
 * M70: Músicas de estudo (#/estudos/musicas). Playlists e músicas soltas do YouTube / YT Music,
 * com fichas de categoria. Sem player: tocar abre no app do YouTube/YT Music.
 */
export function MusicasPage({ setExtra }: { setExtra: (x: Extra[] | undefined) => void }) {
  const { study } = useStudy();
  const [cat, setCat] = useState('todas');
  const [edit, setEdit] = useState<StudyMusic | 'new' | null>(null);
  const [cats, setCats] = useState(false);
  const cur = cat === 'todas' || study.musicCats.includes(cat) ? cat : 'todas';
  const { playlists, tracks } = musicGroups(study.music, cur);

  // O + desta tela: "Música ou playlist" primeiro e, por último, as categorias.
  useEffect(() => {
    setExtra([
      { label: 'Música ou playlist', hint: 'Cole o link do YouTube ou YT Music', icon: 'music', run: () => setEdit('new') },
      { label: 'Categorias das músicas', hint: 'Foco, Leitura, Aulas e as suas', icon: 'tag', run: () => setCats(true), cats: true },
    ]);
    return () => setExtra(undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const card = (m: StudyMusic) => {
    const v = parseVideoLink(m.url);
    if (!v) return null;
    return (
      <VideoCard
        key={m.id}
        v={v}
        title={m.title}
        play
        sub={`${v.kind === 'playlist' ? 'Playlist · ' : ''}${appName(v)}${m.cat ? ` · ${m.cat}` : ''}`}
        extra={
          <button type="button" className="icon-btn" onClick={() => setEdit(m)} aria-label={`Editar ${m.title}`}>
            <Icon name="edit" size={16} />
          </button>
        }
      />
    );
  };

  return (
    <>
      <Path items={[{ label: 'Estudos', to: 'estudos' }, { label: 'Músicas de estudo' }]} />
      <PageHeader
        title="Músicas de estudo"
        tabs={study.music.length > 0 && study.musicCats.length > 0 ? <Chips<string> filter label="Categoria" value={cur} onChange={setCat} options={musicChips(study)} /> : undefined}
      />
      {study.music.length === 0 && (
        <section className="card">
          <p className="muted" style={{ margin: 0 }}>
            Guarde aqui as playlists e músicas que você usa para estudar. Toque no <b>+</b> e cole o link do YouTube ou do YT Music. Tocar no card abre no app do YouTube.
          </p>
          <button type="button" className="btn primary" style={{ marginTop: 12 }} onClick={() => setEdit('new')}>
            Colar um link
          </button>
        </section>
      )}
      {playlists.length > 0 && (
        <>
          <h2 className="mu-label">Playlists</h2>
          <div className="mu-list">{playlists.map(card)}</div>
        </>
      )}
      {tracks.length > 0 && (
        <>
          <h2 className="mu-label">Músicas soltas</h2>
          <div className="mu-list">{tracks.map(card)}</div>
        </>
      )}
      {study.music.length > 0 && !playlists.length && !tracks.length && <p className="muted">Nada nesta categoria ainda.</p>}
      {edit && <MusicSheet item={edit === 'new' ? undefined : edit} preset={cur === 'todas' ? null : cur} onClose={() => setEdit(null)} />}
      {cats && <MusicCatsSheet onClose={() => setCats(false)} />}
    </>
  );
}

/** Nova música ou playlist (colar link) e edição. */
export function MusicSheet({ item, preset, onClose }: { item?: StudyMusic; preset?: string | null; onClose: () => void }) {
  const { study, set } = useStudy();
  const [url, setUrl] = useState(item?.url ?? '');
  const [title, setTitle] = useState(item?.title ?? '');
  const [cat, setCat] = useState<string | null>(item ? item.cat : (preset ?? null));
  const [newCat, setNewCat] = useState('');
  const [confirm, setConfirm] = useState(false);
  const v = parseVideoLink(url);
  const auto = useVideoTitle(item ? null : v);
  function save() {
    if (!v) return notify('Cole um link do YouTube ou do YT Music');
    const name = title.trim() || auto;
    const c = newCat.trim() || cat;
    if (item) {
      set((s) => ({ ...s, music: s.music.map((m) => (m.id === item.id ? { ...m, url: v.url, title: name || m.title, cat: c } : m)), musicCats: c && !s.musicCats.includes(c) ? [...s.musicCats, c] : s.musicCats }));
      notify('Música salva');
    } else {
      if (study.music.some((m) => parseVideoLink(m.url)?.url === v.url)) return notify('Este link já está em Músicas de estudo');
      set((s) => addMusic(s, { id: uid(), title: name, url: v.url, cat: c, createdAt: new Date().toISOString() }));
      notify('Guardado em Músicas de estudo');
    }
    onClose();
  }
  function del() {
    if (!item) return;
    if (!confirm) return setConfirm(true);
    set((s) => ({ ...s, music: s.music.filter((m) => m.id !== item.id) }));
    onClose();
    notify('Música excluída');
  }
  return (
    <Sheet
      title={item ? 'Editar música' : 'Nova música ou playlist'}
      onClose={onClose}
      footer={
        <div className="btn-row">
          {item && (
            <button type="button" className="btn danger" onClick={del}>
              {confirm ? 'Confirmar exclusão' : 'Excluir'}
            </button>
          )}
          <button type="button" className="btn primary" onClick={save}>
            {item ? 'Salvar' : 'Guardar'}
          </button>
        </div>
      }
    >
      <div className="form">
        <Field label="Link" hint="YouTube ou YT Music: música, vídeo ou playlist.">
          <input className="input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Cole o link aqui" inputMode="url" autoFocus={!item} />
        </Field>
        {v && <VideoCard v={v} title={title.trim() || auto || (v.kind === 'playlist' ? 'Playlist' : 'Música')} />}
        {url.trim() && !v && <p className="muted small">Este link não é do YouTube nem do YT Music.</p>}
        <Field label="Título" hint={auto ? 'Veio do YouTube; dá para trocar.' : 'Se o título não vier sozinho, escreva aqui.'}>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={auto || 'Ex.: Lo-fi para leitura'} />
        </Field>
        <div className="field">
          <span className="field-label">Categoria</span>
          <div className="chips wrap" role="radiogroup" aria-label="Categoria">
            {[null, ...study.musicCats].map((c) => (
              <button key={c ?? '-'} type="button" role="radio" aria-checked={cat === c && !newCat} className={`chip-btn${cat === c && !newCat ? ' on' : ''}`} onClick={() => (setCat(c), setNewCat(''))}>
                {c ?? 'Sem categoria'}
              </button>
            ))}
          </div>
          <input className="input" style={{ marginTop: 8 }} value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Ou crie uma categoria nova" />
        </div>
      </div>
    </Sheet>
  );
}

/** Categorias das músicas: criar e apagar (as músicas da categoria apagada ficam sem categoria). */
function MusicCatsSheet({ onClose }: { onClose: () => void }) {
  const { study, set } = useStudy();
  const [name, setName] = useState('');
  function add() {
    const n = name.trim();
    if (!n) return;
    if (study.musicCats.includes(n)) return notify('Essa categoria já existe');
    set((s) => ({ ...s, musicCats: [...s.musicCats, n] }));
    setName('');
  }
  function drop(c: string) {
    const at = study.musicCats.indexOf(c);
    const ids = study.music.filter((m) => m.cat === c).map((m) => m.id);
    set((s) => ({ ...s, musicCats: s.musicCats.filter((x) => x !== c), music: s.music.map((m) => (m.cat === c ? { ...m, cat: null } : m)) }));
    notify('Categoria apagada', ids.length ? 'As músicas dela continuam, sem categoria.' : undefined, {
      action: {
        label: 'Desfazer',
        fn: () => set((s) => ({ ...s, musicCats: s.musicCats.includes(c) ? s.musicCats : putBack(s.musicCats, at, c), music: s.music.map((m) => (ids.includes(m.id) && !m.cat ? { ...m, cat: c } : m)) })),
      },
    });
  }
  return (
    <Sheet title="Categorias das músicas" onClose={onClose}>
      <div className="form">
        <ul className="list">
          {study.musicCats.map((c) => (
            <li key={c} className="row">
              <span style={{ flex: 1 }}>{c}</span>
              <span className="muted small">{study.music.filter((m) => m.cat === c).length}</span>
              <button
                type="button"
                className="icon-btn"
                aria-label={`Apagar ${c}`}
                onClick={() => drop(c)}
              >
                <Icon name="trash" size={16} />
              </button>
            </li>
          ))}
        </ul>
        <Field label="Nova categoria">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="Ex.: Relaxar" />
        </Field>
        <button type="button" className="btn soft" onClick={add}>
          Criar categoria
        </button>
      </div>
    </Sheet>
  );
}
