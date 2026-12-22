import { useState } from 'react';
import type { ViewProps } from '../App';
import { careNote, isRead, isSaved, readMinutes, TEMAS, temaLabel, textoById, textOfDay, toggleRead, toggleSaved } from '../crescer';
import { TEXTOS, type TemaId, type Texto } from '../crescerTextos';
import { GRUPOS, METODOS, metodoById, type GrupoId, type Metodo } from '../metodos';
import { usePageMenu } from '../PageMenu';
import { usePageTitle } from '../pageTitle';
import { isHidden } from '../setup';
import { useStore } from '../store';
import { Chips, Empty, Icon, IconButton, PageHeader, type IconName } from '../ui';
import { todayISO } from '../utils';
import { CrescerGuideCard, CrescerGuideSheet } from './CrescerGuia';

/**
 * Crescer (N20A): um texto por dia, a Biblioteca de textos e os métodos para ler. Endereços:
 * #/crescer (casa) · #/leituras[/:texto] (Biblioteca) · #/metodos[/:método].
 * Nada de IA: textos em `crescerTextos.ts` e métodos em `metodos.ts`; a pessoa guarda só salvos e lidos.
 */

/** Texto com **negrito**, sem marcação nenhuma além disso. */
function Rich({ text }: { text: string }) {
  return <>{text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}</>;
}

/** O mesmo ⋮ nas telas do módulo: Como usar (a busca entra sozinha por último). */
function useCrescerMenu() {
  const { data, update } = useStore();
  const [guide, setGuide] = useState(false);
  usePageMenu([
    { id: 'guia', label: 'Como usar Crescer', icon: 'info', run: () => setGuide(true) },
    data.settings.guidesOff.includes('crescer') && {
      id: 'guia-card',
      label: 'Mostrar o cartão "Como usar"',
      icon: 'info',
      run: () => update((d) => ({ ...d, settings: { ...d.settings, guidesOff: d.settings.guidesOff.filter((x) => x !== 'crescer'), guidesSeen: d.settings.guidesSeen.filter((x) => x !== 'crescer') } })),
    },
  ]);
  return guide && <CrescerGuideSheet onClose={() => setGuide(false)} />;
}

function SaveButton({ id }: { id: string }) {
  const { data, update } = useStore();
  const on = isSaved(data.crescer, id);
  return (
    <button type="button" className={`btn soft cr-save${on ? ' on' : ''}`} aria-pressed={on} onClick={() => update((d) => toggleSaved(d, id, todayISO()))}>
      <Icon name="bookmark" size={18} /> {on ? 'Salvo' : 'Salvar'}
    </button>
  );
}

function MetodoLink({ m, meta }: { m: Metodo; meta: string }) {
  return (
    <a className="card cr-link" href={`#/metodos/${m.id}`}>
      <span className="tile-icon">
        <Icon name={m.icone as IconName} size={22} />
      </span>
      <span className="row-body">
        <span className="row-title">{m.nome}</span>
        <span className="row-meta">{meta}</span>
      </span>
      <Icon name="right" size={18} />
    </a>
  );
}

export function CrescerPage(_: ViewProps) {
  const { data } = useStore();
  const guide = useCrescerMenu();
  const t = textOfDay(todayISO());
  const m = metodoById(t.metodo)!;
  return (
    <>
      <PageHeader title="Crescer" />
      <CrescerGuideCard />
      <section className="card cr-today">
        <p className="cr-theme">Hoje · {temaLabel(t.tema)}</p>
        <h2>{t.titulo}</h2>
        <p className="cr-lead">{t.abertura}</p>
        <div className="cr-actions">
          <a className="btn primary" href={`#/leituras/${t.id}`}>
            {isRead(data.crescer, t.id) ? 'Ler de novo' : 'Ler tudo'} · {readMinutes(t)} min
          </a>
          <SaveButton id={t.id} />
        </div>
      </section>
      <h2 className="section-title">Para conhecer</h2>
      <MetodoLink m={m} meta="Combina com o cartão de hoje" />
      {guide}
    </>
  );
}

function TextoRow({ t, today }: { t: Texto; today: boolean }) {
  const { data, update } = useStore();
  const saved = isSaved(data.crescer, t.id);
  const state = [today && 'Hoje', isRead(data.crescer, t.id) && 'Lido', `${readMinutes(t)} min`].filter(Boolean).join(' · ');
  return (
    <li className="cr-row">
      <a className="row" href={`#/leituras/${t.id}`}>
        <span className="row-body">
          <span className="row-title">{t.titulo}</span>
          <span className="row-meta">{state}</span>
        </span>
      </a>
      <span className={`cr-mark${saved ? ' on' : ''}`}>
        <IconButton icon="bookmark" label={saved ? `Tirar dos salvos: ${t.titulo}` : `Salvar: ${t.titulo}`} active={saved} onClick={() => update((d) => toggleSaved(d, t.id, todayISO()))} />
      </span>
    </li>
  );
}

/** Biblioteca (lista) e a leitura de um texto. O filtro fica guardado ao abrir um texto e voltar. */
export function LeiturasPage({ route }: ViewProps) {
  const { data } = useStore();
  const [tema, setTema] = useState<TemaId | 'todos'>('todos');
  const [onlySaved, setOnlySaved] = useState(false);
  const guide = useCrescerMenu();
  if (route.sub) {
    const t = textoById(decodeURIComponent(route.sub));
    return (
      <>
        {t ? <TextoView key={t.id} t={t} /> : <NotFound what="texto" to="leituras" back="Ver a Biblioteca" />}
        {guide}
      </>
    );
  }
  const todayId = textOfDay(todayISO()).id;
  const base = onlySaved ? TEXTOS.filter((t) => isSaved(data.crescer, t.id)) : TEXTOS;
  const count = (id: TemaId) => base.filter((t) => t.tema === id).length;
  const groups = TEMAS.filter((g) => (tema === 'todos' || tema === g.id) && count(g.id) > 0);
  return (
    <>
      <PageHeader
        title="Biblioteca"
        tabs={
          <div className="cr-filter">
            <Chips<TemaId | 'todos'>
              label="Tema"
              value={tema}
              onChange={setTema}
              options={[{ value: 'todos', label: 'Todos', count: base.length }, ...TEMAS.map((g) => ({ value: g.id, label: g.label, count: count(g.id) }))]}
            />
            <button type="button" className={`chip-btn${onlySaved ? ' on' : ''}`} aria-pressed={onlySaved} onClick={() => setOnlySaved((v) => !v)}>
              Salvos<span className="chip-count">{TEXTOS.filter((t) => isSaved(data.crescer, t.id)).length}</span>
            </button>
          </div>
        }
      />
      {groups.map((g) => (
        <section key={g.id} className="card">
          <p className="cr-theme">{g.label}</p>
          <ul className="list">
            {base.filter((t) => t.tema === g.id).map((t) => (
              <TextoRow key={t.id} t={t} today={t.id === todayId} />
            ))}
          </ul>
        </section>
      ))}
      {groups.length === 0 && (
        <section className="card">
          <Empty>{tema === 'todos' ? 'Nenhum texto salvo ainda. Toque no marcador ao lado de um texto para guardar aqui.' : `Nenhum texto salvo em ${temaLabel(tema)}.`}</Empty>
        </section>
      )}
      {guide}
    </>
  );
}

function NotFound({ what, to, back }: { what: string; to: string; back: string }) {
  return (
    <section className="card">
      <Empty>Este {what} não existe mais.</Empty>
      <a className="btn soft block" href={`#/${to}`}>{back}</a>
    </section>
  );
}

function TextoView({ t }: { t: Texto }) {
  const { data, update } = useStore();
  usePageTitle(t.titulo);
  const read = isRead(data.crescer, t.id);
  const note = careNote(t.tema);
  return (
    <>
      <article className="card cr-text">
        <p className="cr-theme">{temaLabel(t.tema)} · {readMinutes(t)} min</p>
        <h2>{t.titulo}</h2>
        <p className="cr-lead">{t.abertura}</p>
        {t.corpo.map((p) => (
          <p key={p}>
            <Rich text={p} />
          </p>
        ))}
        <div className="cr-do">
          <strong>Para fazer hoje</strong>
          <p>{t.hoje}</p>
        </div>
        {note && <p className="muted small">{note}</p>}
        <div className="cr-actions">
          <button type="button" className={`btn ${read ? 'soft' : 'primary'}`} aria-pressed={read} onClick={() => update((d) => toggleRead(d, t.id, todayISO()))}>
            {read && <Icon name="check" size={18} />} {read ? 'Lido' : 'Marcar como lido'}
          </button>
          <SaveButton id={t.id} />
        </div>
      </article>
      <MetodoLink m={metodoById(t.metodo)!} meta="Método que combina com este texto" />
    </>
  );
}

/** Métodos (lista com fichas) e um método por dentro. */
export function MetodosPage({ route }: ViewProps) {
  const [grupo, setGrupo] = useState<GrupoId | 'todos'>('todos');
  const guide = useCrescerMenu();
  if (route.sub) {
    const m = metodoById(decodeURIComponent(route.sub));
    return (
      <>
        {m ? <MetodoView key={m.id} m={m} /> : <NotFound what="método" to="metodos" back="Ver os métodos" />}
        {guide}
      </>
    );
  }
  return (
    <>
      <PageHeader
        title="Métodos"
        tabs={
          <Chips<GrupoId | 'todos'>
            label="Tipo de método"
            value={grupo}
            onChange={setGrupo}
            options={[{ value: 'todos', label: 'Todos', count: METODOS.length }, ...GRUPOS.map((g) => ({ value: g.id, label: g.label, count: METODOS.filter((m) => m.grupo === g.id).length }))]}
          />
        }
      />
      {METODOS.filter((m) => grupo === 'todos' || m.grupo === grupo).map((m) => (
        <MetodoLink key={m.id} m={m} meta={m.frase} />
      ))}
      {guide}
    </>
  );
}

function MetodoView({ m }: { m: Metodo }) {
  const { data } = useStore();
  usePageTitle(m.nome);
  return (
    <>
      <header className="cr-method-head">
        <span className="tile-icon">
          <Icon name={m.icone as IconName} size={22} />
        </span>
        <div>
          <h2>{m.nome}</h2>
          <p className="muted small">{m.frase}</p>
        </div>
      </header>
      <div className="cr-text">
        {m.resumo.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <section className="card">
        <h2>Como aplicar</h2>
        <ol className="cr-steps">
          {m.passos.map((p, i) => (
            <li key={p.titulo}>
              <span className="cr-num" aria-hidden="true">{i + 1}</span>
              <div>
                <strong>{p.titulo}</strong>
                <p className="muted small">{p.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="card">
        <h2>Erro comum</h2>
        <p className="cr-error">{m.erro}</p>
      </section>
      {m.atalho && !isHidden(data, m.atalho.to) && (
        <a className="btn soft block" href={`#/${m.atalho.to}`}>
          {m.atalho.label} <Icon name="right" size={16} />
        </a>
      )}
    </>
  );
}
