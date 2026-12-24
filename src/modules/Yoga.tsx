// M57: Yoga no Núcleo › Corpo. Cartão com as aulas e as posturas; a aula guiada é o YogaRun em Praticas.tsx.
import { useState } from 'react';
import { webUrl } from '../links';
import { useStore } from '../store';
import { weekPractice } from '../practices';
import { cleanVideoUrl } from '../treinos';
import { classSeconds, FIRST_CLASS, POSES, poseSearch, poseVideoKey, YOGA } from '../yoga';
import { Icon, notify, Pill, Progress, Sheet } from '../ui';
import { Boneco } from './Boneco';
import { PracticeList, type Practice } from './Praticas';

/** Meta da semana de yoga (aulas). */
const WEEK_GOAL = 3;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const classMeta = (id: string) => `${YOGA[id].minutes} min · ${YOGA[id].moves.length} posturas`;

export function YogaCard({ open }: { open: (p: Practice) => void }) {
  const { data } = useStore();
  const [cls, setCls] = useState<string | null>(null);
  const [pose, setPose] = useState<string | null>(null);
  const done = weekPractice(data.sessions).yoga;
  const first = YOGA[FIRST_CLASS];
  const others = Object.keys(YOGA).filter((k) => k !== FIRST_CLASS);
  return (
    <section className="card">
      {cls && (
        <ClassSheet
          id={cls}
          onClose={() => setCls(null)}
          onStart={() => {
            setCls(null);
            open({ kind: 'yoga', id: cls });
          }}
        />
      )}
      {pose && <PoseSheet id={pose} onClose={() => setPose(null)} />}
      <div className="card-head">
        <h2>Yoga</h2>
        <span className="muted small">
          {Math.min(done, WEEK_GOAL)} de {WEEK_GOAL} aulas na semana
        </span>
      </div>
      <Progress pct={(Math.min(done, WEEK_GOAL) / WEEK_GOAL) * 100} />
      <button type="button" className="yoga-first" onClick={() => setCls(FIRST_CLASS)}>
        <span className="yoga-first-text">
          <Pill tone="green">Comece por aqui</Pill>
          <strong>{first.title}</strong>
          <span className="muted small">
            {classMeta(FIRST_CLASS)} · {first.sub}
          </span>
        </span>
        <Boneco fig="montanha" label="Montanha" slow className="yoga-first-fig" />
      </button>
      <PracticeList>
        {others.map((k) => (
          <button key={k} type="button" className="practice-row" onClick={() => setCls(k)}>
            <span className="yoga-mini" aria-hidden="true">
              <Boneco fig={POSES[YOGA[k].moves[Math.min(2, YOGA[k].moves.length - 1)][0]].fig} label="" play={false} />
            </span>
            <span className="row-body">
              <span className="row-title">{YOGA[k].title}</span>
              <span className="row-meta">
                {classMeta(k)}
                {YOGA[k].hint ? ` · ${YOGA[k].hint}` : ''}
              </span>
            </span>
            <Icon name="right" size={16} />
          </button>
        ))}
      </PracticeList>
      <h3 className="yoga-sub">Posturas</h3>
      <div className="yoga-grid">
        {Object.entries(POSES).map(([k, p]) => (
          <button key={k} type="button" className="yoga-pose" onClick={() => setPose(k)}>
            <Boneco fig={p.fig} label={p.name} play={false} />
            <span>{p.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function ClassSheet({ id, onClose, onStart }: { id: string; onClose: () => void; onStart: () => void }) {
  const c = YOGA[id];
  return (
    <Sheet
      title={c.title}
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" onClick={onStart}>
          <Icon name="play" size={18} /> Começar aula
        </button>
      }
    >
      <p className="muted">
        {Math.round(classSeconds(c) / 60)} min · {c.moves.length} posturas · nível iniciante
      </p>
      <p className="muted small">{c.sub} Use o apoio de cada postura sempre que precisar; ele aparece durante a aula.</p>
      <ol className="yoga-steps">
        {c.moves.map(([p, s], i) => (
          <li key={i}>
            <span>{POSES[p].name}</span>
            <span className="muted tabular">{mmss(s)}</span>
          </li>
        ))}
      </ol>
    </Sheet>
  );
}

/** Como fazer a postura, com respiração, apoio e o link de vídeo (opcional). */
export function PoseSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const { data, update } = useStore();
  const p = POSES[id];
  const key = poseVideoKey(id);
  const saved = webUrl(data.exerciseVideos[key]) ?? '';
  const [link, setLink] = useState(saved);
  function save() {
    const url = cleanVideoUrl(link);
    if (link.trim() && !url) return notify('Link não reconhecido', 'Cole o endereço do vídeo (ex.: youtube.com/…).');
    if (url === saved) return;
    update((d) => {
      const v = { ...d.exerciseVideos };
      if (url) v[key] = url;
      else delete v[key];
      return { ...d, exerciseVideos: v };
    });
    setLink(url);
    notify(url ? 'Vídeo salvo' : 'Vídeo removido', p.name);
  }
  return (
    <Sheet title={p.name} onClose={onClose}>
      <div className="tc-hero small">
        <Boneco fig={p.fig} label={p.name} slow />
      </div>
      <dl className="yoga-how">
        <dt>Como fazer</dt>
        <dd>{p.how}</dd>
        <dt>Respiração</dt>
        <dd>{p.breath}</dd>
        <dt>Apoio</dt>
        <dd>{p.support}</dd>
        {p.sides && (
          <>
            <dt>Lados</dt>
            <dd>Faça um lado e, na metade do tempo, troque.</dd>
          </>
        )}
      </dl>
      <label className="field">
        <span className="field-label">Link do vídeo</span>
        <input className="input" inputMode="url" value={link} placeholder="Cole aqui o link (YouTube, Instagram…)" onChange={(e) => setLink(e.target.value)} onBlur={save} />
      </label>
      <div className="tc-links">
        {saved ? (
          <a className="btn soft" href={saved} target="_blank" rel="noreferrer">
            <Icon name="play" size={16} /> Abrir vídeo
          </a>
        ) : (
          <a className="btn soft" href={poseSearch(p)} target="_blank" rel="noreferrer">
            <Icon name="search" size={16} /> Procurar no YouTube
          </a>
        )}
      </div>
      <p className="muted small">O vídeo abre fora do app e precisa de internet. O boneco funciona sem internet.</p>
    </Sheet>
  );
}
