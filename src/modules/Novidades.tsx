import { Fragment, useState } from 'react';
import { useStore } from '../store';
import { Sheet } from '../ui';
import { LATEST, NOVIDADES, pendingNews } from '../novidades';

/** Texto com **negrito** simples. */
function Rich({ text }: { text: string }) {
  return <>{text.split('**').map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : <Fragment key={i}>{t}</Fragment>))}</>;
}

function NewsList({ items, className = '' }: { items: string[]; className?: string }) {
  return (
    <ul className={`news-list ${className}`.trim()}>
      {items.map((it, i) => <li key={i}><span><Rich text={it} /></span></li>)}
    </ul>
  );
}

/** Quantas novidades o cartão do Início mostra (cada uma em até 2 linhas); o resto fica em "Ver todas". */
const CARD_MAX = 3;

/** Todas as novidades, por versão (⋮ › Novidades e "Ver todas"). */
export function NewsSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="Novidades" onClose={onClose}>
      {NOVIDADES.map((n) => (
        <section key={n.version} className="news-version">
          <p className="muted small">v{n.version.replace(/\.0$/, '')} · {n.date}</p>
          <NewsList items={n.items} />
        </section>
      ))}
    </Sheet>
  );
}

/** Cartão do Início, sempre pequeno: as 3 mais novas desde a última visita; "Ok, entendi" guarda a versão vista. */
export function NewsCard() {
  const { data, update } = useStore();
  const [all, setAll] = useState(false);
  const list = pendingNews(data.settings.newsSeen);
  if (!list.length) return all ? <NewsSheet onClose={() => setAll(false)} /> : null;
  const items = list.flatMap((n) => n.items);
  return (
    <section className="card raised news-card" aria-label="Novidades">
      <span className="news-tag">✨ Novidades · v{LATEST.replace(/\.0$/, '')}</span>
      <NewsList items={items.slice(0, CARD_MAX)} className="short" />
      <div className="btn-row">
        <button type="button" className="btn soft" onClick={() => setAll(true)}>Ver todas{items.length > CARD_MAX ? ` (${items.length})` : ''}</button>
        <button type="button" className="btn" onClick={() => update((d) => ({ ...d, settings: { ...d.settings, newsSeen: LATEST } }))}>Ok, entendi</button>
      </div>
      {all && <NewsSheet onClose={() => setAll(false)} />}
    </section>
  );
}
