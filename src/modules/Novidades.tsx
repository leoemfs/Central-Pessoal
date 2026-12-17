import { Fragment, useState } from 'react';
import { useStore } from '../store';
import { Sheet } from '../ui';
import { LATEST, NOVIDADES, pendingNews, type Novidade } from '../novidades';

/** Texto com **negrito** simples. */
function Rich({ text }: { text: string }) {
  return <>{text.split('**').map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : <Fragment key={i}>{t}</Fragment>))}</>;
}

function NewsList({ list, max }: { list: Novidade[]; max?: number }) {
  const all = list.flatMap((n) => n.items.map((it, i) => ({ key: n.version + i, it })));
  const shown = max ? all.slice(0, max) : all;
  return (
    <>
      <ul className="news-list">
        {shown.map((x) => <li key={x.key}><Rich text={x.it} /></li>)}
      </ul>
      {all.length > shown.length && <p className="muted small">E mais {all.length - shown.length} em Ver todas.</p>}
    </>
  );
}

/** Todas as novidades, por versão (⋮ › Novidades e "Ver todas"). */
export function NewsSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="Novidades" onClose={onClose}>
      {NOVIDADES.map((n) => (
        <section key={n.version} className="news-version">
          <p className="muted small">v{n.version.replace(/\.0$/, '')} · {n.date}</p>
          <NewsList list={[n]} />
        </section>
      ))}
    </Sheet>
  );
}

/** Cartão do Início: o que mudou desde a última visita; "Ok, entendi" guarda a versão vista. */
export function NewsCard() {
  const { data, update } = useStore();
  const [all, setAll] = useState(false);
  const list = pendingNews(data.settings.newsSeen);
  if (!list.length) return all ? <NewsSheet onClose={() => setAll(false)} /> : null;
  return (
    <section className="card raised news-card" aria-label="Novidades">
      <span className="news-tag">✨ Novidades · v{LATEST.replace(/\.0$/, '')}</span>
      <h2>O que mudou no app</h2>
      <NewsList list={list} max={5} />
      <p className="muted small">Aparece uma vez só. Depois fica em ⋮ › Novidades.</p>
      <div className="btn-row">
        <button type="button" className="btn soft" onClick={() => setAll(true)}>Ver todas</button>
        <button type="button" className="btn" onClick={() => update((d) => ({ ...d, settings: { ...d.settings, newsSeen: LATEST } }))}>Ok, entendi</button>
      </div>
      {all && <NewsSheet onClose={() => setAll(false)} />}
    </section>
  );
}
