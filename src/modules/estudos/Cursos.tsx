import { useRef, useState } from 'react';
import { go } from '../../router';
import { ALL_INCLUDES, coursePrompt, fixRequest, formPrompt, INCLUDES, LEVELS, listCourses, readCourse, SIZES, type CourseInclude, type CourseLevel, type CourseSize } from '../../curso';
import { applyPack, slug, type PackResult, type StudyPack } from '../../studyPack';
import { CATALOG, type CatTrack } from '../../estudosCatalogo';
import { CURSOS_DO_APP, situacaoDoCurso, type CursoDoApp } from '../../cursosDoApp';
import { Field, Icon, notify, PageHeader, Sheet, type IconName } from '../../ui';
import { nowISO, Path, useStudy } from './shared';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Copia para a área de transferência; se o navegador não deixar, seleciona o texto para copiar à mão. */
async function copy(text: string, fallback?: HTMLTextAreaElement | null): Promise<boolean> {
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

/** Cartão "Deseja importar um curso?" (Estudos e Biblioteca). */
export function CourseCta() {
  return (
    <section className="card st-course-cta">
      <div className="st-course-cta-text">
        <span className="tile-icon st-green">
          <Icon name="download" />
        </span>
        <div>
          <h2>Deseja importar um curso?</h2>
          <p className="muted small">Peça para uma IA montar o curso com o nosso prompt e importe o arquivo: trilhas, notebook, links e mapas de uma vez.</p>
        </div>
      </div>
      <div className="btn-row">
        <a className="btn primary small" href="#/estudos/importar-curso">
          Importar curso
        </a>
      </div>
    </section>
  );
}

/** M79: curso escrito no projeto, para todos. O arquivo só é baixado ao tocar em Adicionar. */
function AppCourseCard({ curso, onLoad }: { curso: CursoDoApp; onLoad: (pack: StudyPack) => void }) {
  const { study } = useStudy();
  const [busy, setBusy] = useState(false);
  const { estado, faltam } = situacaoDoCurso(study, curso);
  const trilhas = curso.partes.reduce((s, p) => s + p.trilhas.length, 0);
  const topicos = curso.partes.reduce((s, p) => s + p.topicos, 0);
  const add = async () => {
    setBusy(true);
    try {
      const res = await fetch(new URL(`estudos/${curso.id}.json`, document.baseURI).href, { cache: 'no-store' });
      if (!res.ok) throw new Error(String(res.status));
      const pack = readCourse(await res.text());
      if (typeof pack === 'string') throw new Error(pack);
      onLoad(pack);
    } catch {
      notify('Não deu para baixar o curso', 'Confira a internet e toque de novo.');
      setBusy(false);
    }
  };
  return (
    <section className="card st-course-cta st-app-course" aria-label={`Curso do app: ${curso.nome}`}>
      <div className="st-course-cta-text">
        <span className="tile-icon st-green">
          <Icon name={curso.icon} />
        </span>
        <div>
          <div className="st-app-course-top">
            <span className="muted small">Curso do app</span>
            {estado === 'completo' && <span className="pill green">Adicionado</span>}
            {estado === 'parte-nova' && <span className="pill orange">Parte nova</span>}
          </div>
          <h2>{curso.nome}</h2>
          {estado === 'parte-nova' ? (
            <p className="muted small">
              Tem {faltam.length === 1 ? 'parte nova' : 'partes novas'}: <b>{faltam.join(', ')}</b>. O que você já fez e anotou fica igual.
            </p>
          ) : (
            <p className="muted small">
              Do zero ao <b>{curso.partes[curso.partes.length - 1].nivel}</b> · {curso.partes.length} de {curso.total} partes prontas
            </p>
          )}
          {estado === 'novo' && (
            <p className="muted small">
              {plural(trilhas, 'trilha', 'trilhas')} · {plural(topicos, 'tópico', 'tópicos')}
            </p>
          )}
        </div>
      </div>
      <div className="btn-row">
        {estado !== 'completo' && (
          <button type="button" className="btn primary small" disabled={busy} onClick={add}>
            {busy ? 'Adicionando…' : estado === 'novo' ? 'Adicionar' : faltam.length === 1 ? 'Adicionar parte nova' : 'Adicionar partes novas'}
          </button>
        )}
        {estado !== 'novo' && (
          <a className="btn soft small" href={`#/estudos/curso/${slug(curso.id)}`}>
            Abrir o curso
          </a>
        )}
      </div>
    </section>
  );
}

/** #/estudos/importar-curso: 1) copiar o prompt, 2) trazer o arquivo da IA, 3) conferir e importar. */
export function ImportCoursePage({ wishId = '' }: { wishId?: string }) {
  const { study, set } = useStudy();
  // M83: vindo de Quero aprender, o pedido já abre com o tema.
  const wish = study.wishes.find((w) => w.id === wishId);
  const [tema, setTema] = useState(wish?.title ?? '');
  const [nivel, setNivel] = useState<CourseLevel>('iniciante');
  const [tamanho, setTamanho] = useState<CourseSize>('medio');
  const [inc, setInc] = useState<CourseInclude[]>(ALL_INCLUDES);
  const [showPrompt, setShowPrompt] = useState(false);
  const [ideas, setIdeas] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [pasted, setPasted] = useState('');
  const [paste, setPaste] = useState(false);
  const [fileName, setFileName] = useState('');
  const [pack, setPack] = useState<StudyPack | null>(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState<PackResult | null>(null);
  const [fromApp, setFromApp] = useState(false);
  const prompt = coursePrompt(tema, nivel, tamanho, inc);
  const promptBox = useRef<HTMLTextAreaElement>(null);

  const read = (text: string, name = '') => {
    setFileName(name);
    const r = readCourse(text);
    if (typeof r === 'string') {
      setPack(null);
      setError(r);
    } else {
      setError('');
      setPack(r);
    }
  };
  const doImport = (p: StudyPack) => {
    const now = nowISO();
    setDone(applyPack(study, p, now));
    // Aplica sobre o estudo de agora: o curso do app leva um instante para baixar, e algo pode ter mudado nesse meio-tempo.
    set((cur) => applyPack(cur, p, now).study);
    window.scrollTo({ top: 0 });
  };
  const existing = pack ? listCourses(study).find((c) => c.id === pack.id.toLowerCase() || `pk-${c.id}-nb` === `pk-${pack.id}-nb`) : undefined;
  const count = pack
    ? {
        temas: pack.temas.length,
        trilhas: pack.temas.flatMap((t) => t.trilhas).length,
        topicos: pack.temas.flatMap((t) => t.trilhas.flatMap((x) => x.topicos)).length,
        fontes: pack.fontes?.length ?? 0,
        mapas: pack.mapas?.length ?? 0,
        perguntas: pack.temas.flatMap((t) => t.trilhas.flatMap((x) => x.topicos.flatMap((y) => y.perguntas ?? []))).length,
        questionarios: pack.temas.flatMap((t) => t.trilhas.flatMap((x) => x.topicos.filter((y) => y.questionario?.length))).length,
        provas: pack.temas.flatMap((t) => t.trilhas.filter((x) => x.prova?.length)).length,
      }
    : null;

  if (done) {
    const a = done.added;
    const nothing = a.trilhas + a.topicos + a.paginas + a.fontes + a.mapas + a.ciclos + a.perguntas + a.questionarios + a.projeto + done.links + done.renewed === 0;
    return (
      <>
        <Path items={[{ label: 'Biblioteca', to: 'estudos/biblioteca' }, { label: 'Importar curso' }]} />
        <PageHeader title="Curso importado" />
        <section className="card">
          {nothing ? (
            <p className="muted" style={{ margin: 0 }}>
              Tudo deste curso já estava no seu Estudos. Nada mudou.
            </p>
          ) : (
            <ul className="list">
              {a.trilhas > 0 && <li className="row">{plural(a.trilhas, 'trilha nova', 'trilhas novas')} na Biblioteca</li>}
              {a.topicos > 0 && <li className="row">{plural(a.topicos, 'tópico', 'tópicos')}</li>}
              {a.paginas > 0 && <li className="row">{plural(a.paginas, 'página', 'páginas')} no notebook</li>}
              {a.fontes > 0 && <li className="row">{plural(a.fontes, 'material', 'materiais')}</li>}
              {a.mapas > 0 && <li className="row">{plural(a.mapas, 'mapa mental', 'mapas mentais')}</li>}
              {a.ciclos > 0 && <li className="row">{plural(a.ciclos, 'ciclo pronto', 'ciclos prontos')} para começar</li>}
              {a.perguntas > 0 && <li className="row">{plural(a.perguntas, 'pergunta', 'perguntas')} para revisar (entram no Revisar ao concluir cada tópico)</li>}
              {a.questionarios > 0 && <li className="row">{plural(a.questionarios, 'questionário', 'questionários')} (na folha Concluí e nas provas das trilhas)</li>}
              {a.projeto > 0 && <li className="row">Projeto do curso, no fim da página do curso</li>}
              {done.renewed > 0 && <li className="row">{plural(done.renewed, 'questionário', 'questionários')} com perguntas reescritas (o que você mudou ficou igual)</li>}
              {done.links > 0 && <li className="row">{plural(done.links, 'link consertado', 'links consertados')} (o site mudou o endereço)</li>}
            </ul>
          )}
        </section>
        <div className="btn-row">
          <a className="btn soft" href="#/estudos/biblioteca">
            Ver na Biblioteca
          </a>
          <button type="button" className="btn primary" onClick={() => pack && go(`estudos/curso/${slug(pack.id)}`)} disabled={!pack}>
            Abrir o curso
          </button>
        </div>
        <p className="muted small">
          {fromApp
            ? CURSOS_DO_APP.some((c) => c.id === pack?.id && c.partes.length === c.total)
              ? 'O curso está completo. O que você já fez e anotou fica igual.'
              : 'Quando sair uma parte nova, ela aparece no cartão do curso, em Importar curso. O que você já fez e anotou fica igual.'
            : 'Curso grande em partes? Peça a próxima parte para a IA (com o mesmo id) e importe aqui de novo: só entra o que for novo.'}
        </p>
      </>
    );
  }

  return (
    <>
      <Path items={[{ label: 'Biblioteca', to: 'estudos/biblioteca' }, { label: 'Importar curso' }]} />
      <PageHeader title="Importar um curso" subtitle="Uma IA monta o curso; o app transforma em trilhas, notebook, links e mapas." />

      {!wish && CURSOS_DO_APP.map((c) => (
        <AppCourseCard
          key={c.id}
          curso={c}
          onLoad={(p) => {
            setFromApp(true);
            setPack(p);
            setError('');
            doImport(p);
          }}
        />
      ))}

      <section className="card st-step">
        <div className="card-head">
          <h2>
            <span className="st-step-n">1</span> Peça o curso para uma IA
          </h2>
        </div>
        <div className="form">
          <Field label="Sobre o que é o curso?">
            <input className="input" value={tema} onChange={(e) => setTema(e.target.value)} placeholder="Ex.: Excel do básico ao avançado" />
          </Field>
          <button type="button" className="btn soft small st-ideas-btn" onClick={() => setIdeas(true)}>
            <Icon name="bulb" size={16} /> Ideias de curso
          </button>
          <div className="field">
            <span className="field-label">Nível</span>
            <div className="chips wrap" role="radiogroup" aria-label="Nível">
              {LEVELS.map((l) => (
                <button key={l.value} type="button" role="radio" aria-checked={nivel === l.value} className={`chip-btn${nivel === l.value ? ' on' : ''}`} onClick={() => setNivel(l.value)}>
                  {l.label}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <span className="field-label">Tamanho</span>
            <div className="chips wrap" role="radiogroup" aria-label="Tamanho">
              {SIZES.map((s) => (
                <button key={s.value} type="button" role="radio" aria-checked={tamanho === s.value} className={`chip-btn${tamanho === s.value ? ' on' : ''}`} onClick={() => setTamanho(s.value)}>
                  {s.label}
                </button>
              ))}
            </div>
            <span className="field-hint">{SIZES.find((s) => s.value === tamanho)!.rule}.</span>
          </div>
          <div className="field">
            <span className="field-label">O que incluir</span>
            <div className="chips wrap" role="group" aria-label="O que incluir">
              {INCLUDES.map((x) => {
                const on = inc.includes(x.value);
                return (
                  <button key={x.value} type="button" role="checkbox" aria-checked={on} className={`chip-btn${on ? ' on' : ''}`} onClick={() => setInc((v) => (on ? v.filter((y) => y !== x.value) : ALL_INCLUDES.filter((y) => y === x.value || v.includes(y))))}>
                    {x.label}
                  </button>
                );
              })}
            </div>
            <span className="field-hint">{inc.length ? 'Tudo vem no mesmo arquivo. Perguntas vão para o Revisar; o questionário aparece ao concluir o tópico; o projeto, no fim do curso.' : 'Só as trilhas e os textos dos tópicos.'}</span>
          </div>
          <div className="btn-row">
            <button
              type="button"
              className="btn primary"
              disabled={!tema.trim()}
              onClick={async () => {
                if (await copy(prompt, promptBox.current)) notify('Prompt copiado', 'Cole numa IA (Claude, ChatGPT, Gemini…) e baixe o arquivo curso.md que ela criar.');
                else {
                  setShowPrompt(true);
                  notify('Selecione e copie o texto do prompt');
                }
              }}
            >
              <Icon name="note" size={16} /> Copiar prompt
            </button>
            <button type="button" className="btn soft" onClick={() => setShowPrompt((v) => !v)}>
              {showPrompt ? 'Esconder' : 'Ver prompt'}
            </button>
          </div>
          {showPrompt && <textarea ref={promptBox} className="input st-prompt" readOnly value={prompt} rows={12} onFocus={(e) => e.target.select()} aria-label="Prompt para a IA" />}
          <p className="muted small" style={{ margin: 0 }}>
            A IA vai criar um arquivo <b>curso.md</b> para baixar. Se ela não conseguir criar arquivo, mostra o curso num bloco de texto: aí use "Colar o texto".
          </p>
          <button type="button" className="link" onClick={() => setFormOpen(true)}>
            Tem um formulário pronto (texto, print ou PDF)? Converter um formulário
          </button>
        </div>
      </section>

      <section className="card st-step">
        <div className="card-head">
          <h2>
            <span className="st-step-n">2</span> Traga o arquivo da IA
          </h2>
        </div>
        <div className="btn-row">
          <label className="btn primary">
            <Icon name="download" size={16} /> Escolher arquivo
            <input
              type="file"
              accept=".md,.markdown,.txt,.json,text/markdown,text/plain,application/json"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) f.text().then((t) => read(t, f.name));
                e.target.value = '';
              }}
            />
          </label>
          <button type="button" className="btn soft" onClick={() => setPaste((v) => !v)}>
            Colar o texto
          </button>
        </div>
        {paste && (
          <div className="form" style={{ marginTop: 12 }}>
            <textarea className="input" rows={8} value={pasted} onChange={(e) => setPasted(e.target.value)} placeholder="Cole aqui a resposta inteira da IA (o app acha o curso sozinho)." aria-label="Texto do curso" />
            <button type="button" className="btn soft small" disabled={!pasted.trim()} onClick={() => read(pasted)}>
              Conferir o texto colado
            </button>
          </div>
        )}
        {fileName && !error && pack && <p className="muted small" style={{ margin: '10px 0 0' }}>Arquivo: {fileName}</p>}
      </section>

      {(error || pack) && (
        <section className={`card st-step${error ? ' st-step-error' : ''}`}>
          <div className="card-head">
            <h2>
              <span className="st-step-n">3</span> {error ? 'Não deu para importar' : 'Conferir e importar'}
            </h2>
          </div>
          {error ? (
            <>
              <p style={{ marginTop: 0 }}>{error}</p>
              <button
                type="button"
                className="btn soft"
                onClick={async () => {
                  if (await copy(fixRequest(error))) notify('Pedido de correção copiado', 'Cole na mesma conversa com a IA.');
                  else notify('Não deu para copiar', fixRequest(error));
                }}
              >
                Copiar pedido de correção para a IA
              </button>
            </>
          ) : (
            pack &&
            count && (
              <>
                <p style={{ marginTop: 0 }}>
                  <b>{pack.nome}</b>
                  <br />
                  <span className="muted small">
                    Área: {pack.area.nome} · {plural(count.temas, 'tema', 'temas')}, {plural(count.trilhas, 'trilha', 'trilhas')}, {plural(count.topicos, 'tópico', 'tópicos')}, {plural(count.fontes, 'material', 'materiais')} e {plural(count.mapas, 'mapa', 'mapas')}.
                    {count.perguntas + count.questionarios + count.provas > 0 && (
                      <>
                        {' '}
                        {[count.perguntas && plural(count.perguntas, 'pergunta para revisar', 'perguntas para revisar'), count.questionarios && plural(count.questionarios, 'questionário', 'questionários'), count.provas && plural(count.provas, 'prova', 'provas')].filter(Boolean).join(', ')}.
                      </>
                    )}
                    {pack.projeto && ` Projeto: ${pack.projeto.nome}.`}
                  </span>
                </p>
                <ul className="st-course-tree">
                  {pack.temas.map((t) => (
                    <li key={t.nome}>
                      <b>{t.nome}</b>
                      <ul>
                        {t.trilhas.map((tr) => (
                          <li key={tr.nome}>
                            {tr.nome} <span className="muted">({plural(tr.topicos.length, 'tópico', 'tópicos')})</span>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
                {existing && <p className="muted small">Você já tem este curso. Importar de novo só acrescenta o que for novo (bom para a Parte 2); nada do que você editou muda.</p>}
                <button
                  type="button"
                  className="btn primary block quebra"
                  onClick={() => doImport(pack)}
                >
                  Importar "{pack.nome}"
                </button>
              </>
            )
          )}
        </section>
      )}
      {formOpen && <FormSheet onClose={() => setFormOpen(false)} />}
      {ideas && (
        <IdeasSheet
          onClose={() => setIdeas(false)}
          onPick={(t) => {
            setTema(t);
            setIdeas(false);
          }}
        />
      )}
    </>
  );
}

/** M72c: "Converter um formulário": prompt para a IA transformar um formulário num questionário importável. */
function FormSheet({ onClose }: { onClose: () => void }) {
  const [nome, setNome] = useState('');
  const box = useRef<HTMLTextAreaElement>(null);
  const [show, setShow] = useState(false);
  const text = formPrompt(nome);
  return (
    <Sheet
      title="Converter um formulário"
      onClose={onClose}
      footer={
        <button
          type="button"
          className="btn primary block"
          onClick={async () => {
            if (await copy(text, box.current)) {
              notify('Prompt copiado', 'Cole na IA junto com o formulário e importe aqui o arquivo que ela criar.');
              onClose();
            } else {
              setShow(true);
              notify('Selecione e copie o texto do prompt');
            }
          }}
        >
          <Icon name="note" size={16} /> Copiar prompt
        </button>
      }
    >
      <div className="form">
        <p className="muted small" style={{ margin: 0 }}>
          Cole o prompt numa IA junto com o formulário (texto, print ou PDF). Ela devolve um arquivo que você importa aqui, no passo 2: o formulário vira um questionário que você preenche ao concluir o tópico.
        </p>
        <Field label="Nome do formulário">
          <input className="input" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Avaliação de Excel" />
        </Field>
        <button type="button" className="link" onClick={() => setShow((v) => !v)}>
          {show ? 'Esconder o prompt' : 'Ver o prompt'}
        </button>
        {show && <textarea ref={box} className="input st-prompt" readOnly value={text} rows={10} onFocus={(e) => e.target.select()} aria-label="Prompt do formulário" />}
      </div>
    </Sheet>
  );
}

/**
 * Confirmação de excluir (M38), para curso importado ou para área, tema e trilha da pessoa.
 * "Só …" mantém os notebooks; "Tudo" também apaga os notebooks e pede um segundo toque quando há páginas escritas.
 */
export function DeleteSheet({ name, what, keep, all, pages, onClose, onConfirm }: { name: string; what: string; keep: string | null; all: string | null; pages: number; onClose: () => void; onConfirm: (tudo: boolean) => void }) {
  const [tudo, setTudo] = useState(keep === null);
  const [confirm, setConfirm] = useState(false);
  return (
    <Sheet
      title={`Excluir "${name}"`}
      onClose={onClose}
      footer={
        <button
          type="button"
          className="btn danger block"
          onClick={() => {
            if (tudo && all && pages > 0 && !confirm) return setConfirm(true);
            onConfirm(tudo);
          }}
        >
          {tudo && all && confirm ? `Confirmar: apagar ${plural(pages, 'página', 'páginas')} de notebook` : 'Excluir'}
        </button>
      }
    >
      {all ? (
        <div className="st-choice" role="radiogroup" aria-label="O que excluir">
          {keep && (
            <button type="button" role="radio" aria-checked={!tudo} className={`st-choice-opt${!tudo ? ' on' : ''}`} onClick={() => (setTudo(false), setConfirm(false))}>
              <b>Só {what}</b>
              <span className="muted small">{keep}</span>
            </button>
          )}
          <button type="button" role="radio" aria-checked={tudo} className={`st-choice-opt${tudo ? ' on' : ''}`} onClick={() => setTudo(true)}>
            <b>Tudo, inclusive o notebook</b>
            <span className="muted small">{all}</span>
          </button>
        </div>
      ) : (
        <p className="muted">{keep}</p>
      )}
    </Sheet>
  );
}

/** Trilhas de uma área do catálogo do app, com ou sem níveis. */
const areaTracks = (a: (typeof CATALOG)[number]): CatTrack[] => a.themes.flatMap((t) => [...(t.tracks ?? []), ...(t.levels ?? []).flatMap((l) => l.tracks)]);

/** M71a: o catálogo do app (antes "Referência" na Biblioteca) vira ideias de tema para o prompt. */
function IdeasSheet({ onClose, onPick }: { onClose: () => void; onPick: (tema: string) => void }) {
  return (
    <Sheet title="Ideias de curso" onClose={onClose}>
      <p className="muted small" style={{ marginTop: 0 }}>
        Toque numa ideia para usar como tema do curso. Depois é só copiar o prompt.
      </p>
      {CATALOG.map((a) => (
        <div key={a.id} className="field">
          <span className="field-label st-ideas-area">
            <Icon name={a.icon as IconName} size={16} /> {a.name}
          </span>
          <div className="chips wrap">
            {areaTracks(a).map((t) => (
              <button key={t.id} type="button" className="chip-btn" onClick={() => onPick(t.name)}>
                {t.name}
              </button>
            ))}
          </div>
        </div>
      ))}
    </Sheet>
  );
}
