import { useMemo, useState } from 'react';
import type { ViewProps } from '../App';
import { carga, CARGA_LIMIT } from '../carga';
import { careNote, isRead, isSaved, readMarked, readMinutes, readToday, TEMAS, temaLabel, textoById, textOfDay, toggleRead, toggleSaved } from '../crescer';
import { TEXTOS, type TemaId, type Texto } from '../crescerTextos';
import { chooseText, chosenNow } from '../destravar';
import { kindLabel } from '../metaDesafios';
import { acceptMetodo, eventoDoMetodo, metodoResumo, pecasDoMetodo } from '../metodoDesafio';
import { GRUPOS, METODOS, metodoById, type GrupoId, type Metodo } from '../metodos';
import { usePageMenu } from '../PageMenu';
import { usePageTitle } from '../pageTitle';
import { go } from '../router';
import { isHidden } from '../setup';
import { useStore } from '../store';
import { Chips, Empty, Icon, IconButton, notify, PageHeader, Sheet, type IconName } from '../ui';
import { todayISO, uid } from '../utils';
import { useCargaGuard } from './Carga';
import { CrescerGuideCard, CrescerGuideSheet } from './CrescerGuia';
import { useRun } from './estudos/Foco';
import { DURACOES } from './EventosProprios';
import { Cols } from '../Cols';

/**
 * Crescer (N20A): um texto por dia, a Biblioteca de textos e os métodos para ler. N20B: o método vira desafio
 * (evento com peças prontas), com Aplicando agora na casa e o selo na lista. Endereços:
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

function MetodoLink({ m, meta, applying }: { m: Metodo; meta: string; applying?: boolean }) {
  return (
    <a className="card cr-link" href={`#/metodos/${m.id}`}>
      <span className="tile-icon">
        <Icon name={m.icone as IconName} size={22} />
      </span>
      <span className="row-body">
        <span className="row-title">{m.nome}</span>
        <span className="row-meta">{meta}</span>
      </span>
      {applying && <span className="cr-applying">Aplicando</span>}
      <Icon name="right" size={18} />
    </a>
  );
}

export function CrescerPage(_: ViewProps) {
  const { data } = useStore();
  const guide = useCrescerMenu();
  const t = textOfDay(todayISO());
  const m = metodoById(t.metodo)!;
  const applying = METODOS.flatMap((x) => {
    const r = eventoDoMetodo(data, x.id, todayISO());
    return r?.situacao === 'aplicando' ? [{ m: x, r }] : [];
  });
  return (
    <>
      <PageHeader title="Crescer" />
      <CrescerGuideCard />
      <Cols>
      <section className="card cr-today">
        <p className="cr-theme">Hoje · {temaLabel(t.tema)}</p>
        <h2>{t.titulo}</h2>
        <p className="cr-lead">{t.abertura}</p>
        <div className="cr-actions">
          <a className="btn primary" href={`#/leituras/${t.id}`}>
            {readToday(data.crescer, todayISO()) ? 'Ler de novo' : 'Ler tudo'} · {readMinutes(t)} min
          </a>
          <SaveButton id={t.id} />
        </div>
      </section>
      {applying.length > 0 && (
        <div className="cols-group">
          <h2 className="section-title">Aplicando agora</h2>
          {applying.map((x) => (
            <MetodoLink key={x.m.id} m={x.m} meta={metodoResumo(x.r, todayISO())} />
          ))}
        </div>
      )}
      {!applying.some((x) => x.m.id === m.id) && (
        <div className="cols-group">
          <h2 className="section-title">Para conhecer</h2>
          <MetodoLink m={m} meta="Combina com o cartão de hoje" />
        </div>
      )}
      </Cols>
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
              filter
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
          <ul className="duas list">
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
  const read = readMarked(data.crescer, t.id, todayISO());
  const note = careNote(t.tema);
  const todo = (
    <>
      <strong>Para fazer hoje</strong>
      <p>{t.hoje}</p>
      {!isHidden(data, 'destravar') && <DoNow t={t} />}
    </>
  );
  const actions = (
    <>
      <button type="button" className={`btn ${read ? 'soft' : 'primary'}`} aria-pressed={read} onClick={() => update((d) => toggleRead(d, t.id, todayISO()))}>
        {read && <Icon name="check" size={18} />} {read ? 'Lido' : 'Marcar como lido'}
      </button>
      <SaveButton id={t.id} />
    </>
  );
  // E93: em tela grande, o texto fica com largura de leitura e o resto vai para o lado; no celular, um cartão só.
  return (
    <Cols apoio min={800}>
      {(side) => (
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
        {!side && <div className="cr-do">{todo}</div>}
        {note && <p className="muted small">{note}</p>}
        {!side && <div className="cr-actions">{actions}</div>}
      </article>
      <div className="cols-group" data-apoio>
        {side && (
          <>
            <div className="cr-actions">{actions}</div>
            <section className="card cr-do">{todo}</section>
          </>
        )}
        <MetodoLink m={metodoById(t.metodo)!} meta="Método que combina com este texto" />
      </div>
    </>
      )}
    </Cols>
  );
}

/** Fazer agora: leva a frase do texto para o Destravar (Agora só isso). Já havia uma coisa lá, pergunta antes de trocar. */
function DoNow({ t }: { t: Texto }) {
  const { data, update } = useStore();
  const run = useRun();
  const [ask, setAsk] = useState(false);
  const now = chosenNow(data);
  const put = () => {
    update((d) => chooseText(d, t.titulo, uid(), new Date().toISOString(), t.hoje));
    setAsk(false);
    go('destravar');
  };
  const start = () => {
    // No meio dos 2 minutos, nada troca a coisa que está andando.
    if (run?.unlock) return notify('Você já começou uma coisa', 'Termine ou pare o cronômetro para trocar.', { action: { label: 'Ver', fn: () => go('destravar') } });
    if (now && !now.taskId && now.title === t.titulo) return go('destravar');
    if (now) return setAsk(true);
    put();
  };
  return (
    <>
      <button type="button" className="btn soft cr-now" onClick={start}>
        <Icon name="bolt" size={18} /> Fazer agora
      </button>
      {ask && now && (
        <Sheet
          title="Trocar a coisa de agora?"
          onClose={() => setAsk(false)}
          footer={
            <div className="btn-row">
              <button type="button" className="btn soft" onClick={() => setAsk(false)}>Deixar como está</button>
              <button type="button" className="btn primary" onClick={put}>Trocar</button>
            </div>
          }
        >
          <p style={{ margin: 0 }}>Em Agora está <b>{now.title}</b>.</p>
          <p className="muted small">{now.taskId ? 'Se trocar, ela continua na Agenda.' : 'Se trocar, ela volta para Despejar.'}</p>
        </Sheet>
      )}
    </>
  );
}

/** Métodos (lista com fichas) e um método por dentro. */
export function MetodosPage({ route }: ViewProps) {
  const { data } = useStore();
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
            filter
            label="Tipo de método"
            value={grupo}
            onChange={setGrupo}
            options={[{ value: 'todos', label: 'Todos', count: METODOS.length }, ...GRUPOS.map((g) => ({ value: g.id, label: g.label, count: METODOS.filter((m) => m.grupo === g.id).length }))]}
          />
        }
      />
      <Cols>
      {METODOS.filter((m) => grupo === 'todos' || m.grupo === grupo).map((m) => (
        <MetodoLink key={m.id} m={m} meta={m.frase} applying={eventoDoMetodo(data, m.id, todayISO())?.situacao === 'aplicando'} />
      ))}
      </Cols>
      {guide}
    </>
  );
}

function MetodoView({ m }: { m: Metodo }) {
  const { data } = useStore();
  const [open, setOpen] = useState(false);
  const r = eventoDoMetodo(data, m.id, todayISO());
  const running = !!r && r.situacao !== 'terminou';
  const atalhos = (m.atalhos ?? []).filter((a) => !isHidden(data, a.to));
  usePageTitle(m.nome);
  return (
    <Cols apoio min={800}>
      <header className="cr-method-head" data-full>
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
      <div className="cols-group" data-apoio>
      <section className="card">
        <h2>Erro comum</h2>
        <p className="cr-error">{m.erro}</p>
      </section>
      {r && (
        <section className="card cr-event">
          <span className="row-body">
            <span className="row-title">{r.situacao === 'aplicando' ? 'Aplicando agora' : 'Evento deste método'}</span>
            <span className="row-meta">{metodoResumo(r, todayISO())}</span>
          </span>
          <a className={`btn ${running ? 'primary' : 'soft'}`} href="#/eventos">Ver evento</a>
        </section>
      )}
      {!running && (
        <button type="button" className="btn primary block" onClick={() => setOpen(true)}>
          {r ? 'Virar desafio de novo' : 'Virar desafio'}
        </button>
      )}
      {open && <DesafioSheet m={m} onClose={() => setOpen(false)} />}
      {atalhos.length > 0 && (
        <div className="btn-row cr-tools">
          {atalhos.map((a) => (
            <a key={a.to} className="btn soft" href={`#/${a.to}`}>
              {a.label} {atalhos.length === 1 && <Icon name="right" size={16} />}
            </a>
          ))}
        </div>
      )}
      </div>
    </Cols>
  );
}

/** Virar desafio: peças prontas, duração e a carga antes e depois. Passou do limite, abre "Pause algo antes". */
function DesafioSheet({ m, onClose }: { m: Metodo; onClose: () => void }) {
  const { data } = useStore();
  const today = todayISO();
  const pecas = pecasDoMetodo(data, m);
  const [picked, setPicked] = useState(() => pecas.filter((p) => p.marcada).map((p) => p.desafio.id));
  const [days, setDays] = useState('21');
  const { guard, sheet } = useCargaGuard();
  const accept = (d: typeof data) => acceptMetodo(d, m, picked, Number(days) || null, today);
  const before = useMemo(() => carga(data, today), [data, today]);
  const after = useMemo(() => carga(acceptMetodo(data, m, picked, null, today), today), [data, m, picked, today]);
  const over = after > CARGA_LIMIT;
  const pct = (n: number) => `${Math.min(100, (n / CARGA_LIMIT) * 100)}%`;
  const save = () => {
    if (!guard(accept)) return;
    notify(`${m.nome} virou desafio`, 'O evento está em Eventos; os hábitos e tarefas já foram criados.');
    onClose();
  };
  return (
    <Sheet
      title={`${m.nome} vira desafio`}
      onClose={onClose}
      footer={
        <div className="btn-row">
          <button type="button" className="btn soft" onClick={onClose}>Agora não</button>
          <button type="button" className="btn primary" disabled={!picked.length} onClick={save}>Aceitar desafio</button>
        </div>
      }
    >
      <p className="muted small" style={{ margin: 0 }}>Cria um evento em Eventos. Escolha as peças:</p>
      <div className="cr-pieces">
        {pecas.map(({ desafio: c, repetida }) => (
          <label key={c.id}>
            <input type="checkbox" checked={picked.includes(c.id)} onChange={() => setPicked((l) => (l.includes(c.id) ? l.filter((x) => x !== c.id) : [...l, c.id]))} />
            <span>
              {c.text}
              <span className="muted small">
                {kindLabel(c.kind)} · {c.kind === 'unico' ? 'vira tarefa' : 'vira hábito'}
              </span>
              {repetida && <span className="cr-repeat small">{c.kind === 'unico' ? 'Você já tem esta tarefa' : 'Você já tem este hábito'}</span>}
            </span>
          </label>
        ))}
      </div>
      <span className="field-label">Por quanto tempo</span>
      <Chips label="Por quanto tempo" value={days} onChange={setDays} options={DURACOES} />
      <div className="cr-do cr-load">
        <span className="carga-top">
          <span>Sua carga</span>
          <span className={`carga-num${over ? ' red' : ''}`}>
            {picked.length ? `${before} + ${after - before} = ${after} de ${CARGA_LIMIT}` : `${before} de ${CARGA_LIMIT}`}
          </span>
        </span>
        <span className={`cr-load-bar${over ? ' over' : ''}`} aria-hidden="true">
          <span style={{ width: pct(after) }} />
          <span style={{ width: pct(before) }} />
        </span>
        <span className="muted small">
          {!picked.length ? 'Marque pelo menos uma peça.' : over ? 'Passa do limite. Tire uma peça ou pause algo antes.' : 'O evento vale 1 ponto e cada peça vale 1.'}
        </span>
      </div>
      {sheet}
    </Sheet>
  );
}
