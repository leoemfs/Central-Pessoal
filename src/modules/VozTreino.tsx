/**
 * M88: tutorial da voz. `TreinoVoz` (tela cheia): a pessoa segura o +, fala e vê o cartão "O que entendi", sem salvar nada;
 * sem microfone ou sem internet, escreve. `VozPage` (`#/ajuda/voz`): "Frases que eu entendo", com os nomes dela.
 * As frases e a conferência ficam em `vozTreino.ts`; quem ouve é o `VozHost` (`VozMais.tsx`), que entrega a frase por `vozHold.treino`.
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Cols } from '../Cols';
import { TIPOS } from '../falar';
import { faltaComando } from '../falarMarcar';
import { OUVE_NO_IPHONE } from '../falaIPhone';
import { noIPhone } from '../iphone';
import { motor } from '../motorFala';
import { go } from '../router';
import { useStore } from '../store';
import { Fullscreen, Icon, PageHeader, Sheet, type IconName } from '../ui';
import { todayISO } from '../utils';
import { CARA, linhas, linhasComando } from '../vozCartao';
import { abrirTreino, vozHold, type PedidoTreino, type SemVoz } from '../vozHold';
import { assunto, confere, frasesDaVoz, frasesDoTreino, lerFala, type FraseVoz, type GrupoVoz, type Lido } from '../vozTreino';
import { Rich } from './Guia';

const agoraMin = () => new Date().getHours() * 60 + new Date().getMinutes();
/** Terminou as frases do treino: a tela de Voz abre com o "Pronto". */
let terminou = false;
const FIM = 'cp-treino-fim';

const AVISO: Record<SemVoz, string> = {
  microfone: 'O microfone está bloqueado.',
  mudo: 'O microfone não respondeu.',
  internet: 'Sem internet agora, e a fala precisa dela.',
  navegador: 'Este navegador não entende a fala.',
  iphone: 'No iPhone, a fala é pelo teclado: toque no campo e no microfone do teclado.',
};

const NadaSalvo = ({ children = 'Treino: nada é salvo' }: { children?: ReactNode }) => (
  <p className="treino-nota">
    <Icon name="shield" size={18} /> {children}
  </p>
);

/** A frase com o nome da pessoa em destaque. */
function Frase({ f }: { f: FraseVoz }) {
  const i = f.nome ? f.texto.lastIndexOf(f.nome) : -1;
  if (i < 0) return <>“{f.texto}”</>;
  return (
    <>
      “{f.texto.slice(0, i)}
      <b>{f.nome}</b>
      {f.texto.slice(i + f.nome!.length)}”
    </>
  );
}

/** O que o app entendeu, igual ao cartão de verdade, mais o que faltou para dar certo. */
function Cartao({ lido, frase, erro }: { lido: Lido; frase?: string; erro: string | null }) {
  const { data } = useStore();
  const { cmd, e } = lido;
  const t = cmd ? CARA[cmd.acao] : TIPOS.find((x) => x.id === e.tipo)!;
  const aviso = cmd && faltaComando(cmd);
  return (
    <>
      <div className="voz-got">
        <Icon name={t.icon as IconName} size={20} />
        <strong>{t.label}</strong>
      </div>
      {frase && <p className="voz-heard">"{frase}"</p>}
      {erro ? (
        <p className="treino-erro" role="status">
          <Rich text={erro} />
        </p>
      ) : (
        <dl className="voz-rows">
          {(cmd ? linhasComando(data, cmd) : linhas(data, e)).map(([k, v], i) => (
            <div key={`${i}-${k}`}>
              <dt>{k}</dt>
              <dd className={v ? undefined : 'miss'}>{v || 'Falta'}</dd>
            </div>
          ))}
        </dl>
      )}
      {!erro && aviso && <p className="muted small treino-p">{aviso}</p>}
      {!erro && lido.falta && <p className="muted small treino-p">No uso normal, o que falta você completa no próprio cartão.</p>}
    </>
  );
}

function Grupos({ grupos, onPick }: { grupos: GrupoVoz[]; onPick: (f: FraseVoz) => void }) {
  return grupos.map((g) => (
    <section key={g.id} className="treino-grupo" aria-label={g.label}>
      <h3>
        <Icon name={g.icon as IconName} size={18} /> {g.label}
      </h3>
      <div className="set-group">
        {g.frases.map((f) => (
          <button key={f.id} type="button" className="set-row help-row" onClick={() => onPick(f)}>
            <span className="treino-frase">
              <Frase f={f} />
            </span>
            <Icon name="right" size={18} />
          </button>
        ))}
      </div>
    </section>
  ));
}
const PRIMEIRA = 'A primeira palavra manda: Gastei, Compra, Tarefa, Nota, Água…';
const PRONTO = 'Pronto, você já sabe falar com o app';

// ---------- O treino ----------

export function TreinoVoz({ pedido, onClose }: { pedido: PedidoTreino; onClose: () => void }) {
  const { data } = useStore();
  const [agora] = useState(agoraMin);
  const today = todayISO();
  const [grupos] = useState(() => frasesDaVoz(data, today, agora));
  const [lista] = useState(() => frasesDoTreino(grupos));
  const achar = (id?: string) => grupos.flatMap((g) => g.frases).find((f) => f.id === id) ?? null;
  const [i, setI] = useState(0);
  const [fim, setFim] = useState(false);
  /** Uma frase só, tocada na lista. */
  const [uma, setUma] = useState<FraseVoz | null>(() => achar(pedido.frase));
  const [semVoz, setSemVoz] = useState<SemVoz | null>(() => (noIPhone() && !OUVE_NO_IPHONE ? 'iphone' : !motor() ? 'navegador' : navigator.onLine ? null : 'internet'));
  const [escreve, setEscreve] = useState(semVoz !== null);
  const [ouvida, setOuvida] = useState<string | null>(null);
  const [texto, setTexto] = useState('');
  /** Tocou no + sem segurar: a dica aparece na tela (um aviso flutuando cobriria a fala). */
  const [tocou, setTocou] = useState(false);

  useEffect(() => {
    vozHold.treino = {
      ouvi: (t) => {
        setTocou(false);
        setOuvida(t);
      },
      semVoz: (m) => {
        setSemVoz(m);
        setEscreve(true);
      },
    };
    return () => void (vozHold.treino = null);
  }, []);

  const f = uma ?? lista[i];
  const frase = ouvida ?? texto;
  const lido = useMemo(() => (frase.trim() ? lerFala(data, frase, today, agora) : null), [data, frase, today, agora]);
  const erro = lido && confere(f.espera, lido);

  // Escrevendo, a correção só aparece quando a pessoa para: no meio da palavra tudo parece nota.
  const [parou, setParou] = useState('');
  useEffect(() => {
    const t = window.setTimeout(() => setParou(texto), 900);
    return () => window.clearTimeout(t);
  }, [texto]);

  const limpa = () => {
    setOuvida(null);
    setTexto('');
  };
  /** Sai do treino. Com o cartão aberto, ele fecha antes: os dois juntos deixariam uma entrada a mais no voltar do celular. */
  const fecha = (depois?: () => void) => {
    const sai = () => {
      onClose();
      depois?.();
    };
    if (ouvida === null) return sai();
    setOuvida(null);
    window.setTimeout(sai, 140);
  };
  /** `segue`: no tutorial, passa para o próximo passo. */
  const sair = (segue: boolean) => fecha(segue ? pedido.seguir : undefined);
  const volta = () => {
    if ((uma && pedido.frase) || (!uma && i === 0)) return sair(false);
    limpa();
    if (uma) setUma(null); // tocada na lista do fim do tutorial
    else setI(i - 1);
  };
  const proxima = () => {
    if (uma) return volta();
    if (i + 1 < lista.length || pedido.seguir) {
      limpa();
      return i + 1 < lista.length ? setI(i + 1) : setFim(true);
    }
    fecha(() => {
      terminou = true;
      window.dispatchEvent(new Event(FIM));
      // Espera a tela cheia sair do histórico antes de ir para a lista.
      window.setTimeout(() => go('ajuda/voz'), 140);
    });
  };
  const ultima = uma ? 'Pronto' : i + 1 < lista.length ? 'Próxima frase' : 'Concluir';

  const noFim = fim && !uma;
  // Uma tela cheia só, do começo ao fim: trocar por outra atrapalharia o voltar do celular.
  const tela = noFim ? (
      <>
        <div className="iv-body treino-fim">
          <h2>{PRONTO}</h2>
          <p className="muted">{PRIMEIRA} Esta lista fica em Como usar o app.</p>
          <NadaSalvo>Toque numa frase para treinar. Nada é salvo.</NadaSalvo>
          <Grupos grupos={grupos} onPick={setUma} />
        </div>
        <div className="iv-foot">
          <button type="button" className="btn primary" onClick={() => sair(true)}>
            Continuar o tutorial
          </button>
        </div>
      </>
    ) : (
      <>
        <div className="iv-top">
          <button type="button" className="icon-btn" aria-label="Voltar" onClick={volta}>
            <Icon name="left" />
          </button>
          {!uma && (
            <>
              <div className="progress" role="progressbar" aria-label="Frases do treino" aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={lista.length}>
                <div className="green" style={{ width: `${((i + 1) / (lista.length + 1)) * 100}%` }} />
              </div>
              <button type="button" className="btn ghost small" onClick={() => sair(true)}>
                Pular
              </button>
            </>
          )}
        </div>
        <div className="iv-body" key={`${f.id}-${escreve}`}>
          <span className="iv-step">{uma ? assunto(f) : `${i + 1} de ${lista.length} · ${assunto(f)}`}</span>
          <h2>{!escreve ? 'Segure o + e diga' : semVoz === 'iphone' ? 'Diga pelo teclado' : 'Escreva'}</h2>
          {escreve && semVoz && <p className={semVoz === 'iphone' ? 'esc-aviso dica' : 'treino-erro'}>{AVISO[semVoz]} {semVoz === 'iphone' ? 'No dia a dia, segure o + e solte: o teclado abre.' : 'Dá para treinar escrevendo: o app entende do mesmo jeito.'}</p>}
          <p className={`treino-diga${escreve ? ' small' : ''}`}>
            <Frase f={f} />
          </p>
          {!escreve && <p className="muted treino-p">{f.ajuda}</p>}
          {escreve && (
            <input
              className="input"
              value={texto}
              autoFocus={!semVoz}
              autoComplete="off"
              enterKeyHint="done"
              aria-label="Escreva a frase"
              placeholder="Escreva a frase…"
              onChange={(ev) => setTexto(ev.target.value)}
              onKeyDown={(ev) => ev.key === 'Enter' && lido && !erro && proxima()}
            />
          )}
          {escreve && lido && <Cartao lido={lido} erro={parou === texto ? erro : null} />}
          <NadaSalvo />
          {!escreve && tocou && (
            <p className="treino-erro" role="status">
              <b>Segure</b> o dedo no + enquanto fala e solte no fim.
            </p>
          )}
        </div>
        {escreve ? (
          <div className="iv-foot">
            {semVoz !== 'navegador' && semVoz !== 'iphone' && (
              <button type="button" className="btn ghost" onClick={() => (setSemVoz(null), setEscreve(false), limpa())}>
                Prefiro falar
              </button>
            )}
            <button type="button" className={`btn ${lido && !erro ? 'primary' : 'soft'}`} onClick={proxima}>
              {lido && !erro ? ultima : 'Pular esta'}
            </button>
          </div>
        ) : (
          <div className="iv-foot treino-pe">
            <button type="button" className="btn ghost" onClick={() => setEscreve(true)}>
              Prefiro escrever
            </button>
            {/* Mesmo lugar e tamanho do + da barra. Só o toque rápido chega aqui: segurar é com o `VozHost`. */}
            <button type="button" className="voz-plus" aria-label="Segure para falar" onClick={() => setTocou(true)}>
              <Icon name="plus" size={28} />
            </button>
          </div>
        )}
      </>
    );

  return (
    <>
      <Fullscreen onClose={noFim ? () => sair(true) : volta} label={noFim ? 'Frases que eu entendo' : 'Treinar a voz'} className="iv treino">
        {tela}
      </Fullscreen>
      {ouvida !== null && lido && (
        <Sheet
          title="O que entendi"
          onClose={() => setOuvida(null)}
          footer={
            <div className="btn-row">
              <button type="button" className="btn soft" onClick={erro ? proxima : () => setOuvida(null)}>
                {erro ? (uma ? 'Sair' : 'Pular esta') : 'Falar de novo'}
              </button>
              <button type="button" className="btn primary" onClick={erro ? () => setOuvida(null) : proxima}>
                {erro ? 'Falar de novo' : ultima}
              </button>
            </div>
          }
        >
          <NadaSalvo />
          <Cartao lido={lido} frase={ouvida} erro={erro} />
          {!erro && <p className="muted small treino-p">Fora do treino, aqui você toca em Salvar ou em Corrigir.</p>}
        </Sheet>
      )}
    </>
  );
}

// ---------- Como usar o app / Voz ----------

export function VozPage() {
  const { data } = useStore();
  const [agora] = useState(agoraMin);
  const today = todayISO();
  const grupos = useMemo(() => frasesDaVoz(data, today, agora), [data, today, agora]);
  const n = frasesDoTreino(grupos).length;
  const [pronto, setPronto] = useState(terminou);
  useEffect(() => {
    const f = () => {
      setPronto(true);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener(FIM, f);
    return () => {
      window.removeEventListener(FIM, f);
      terminou = false; // ao voltar outro dia, a tela abre sem o "Pronto"
    };
  }, []);
  return (
    <>
      <PageHeader title="Voz" />
      <section className="card">
        <div className="card-head">
          <h2>{pronto ? PRONTO : 'Falar com o app'}</h2>
        </div>
        <p className="muted small">{pronto ? PRIMEIRA : `${noIPhone() && !OUVE_NO_IPHONE ? 'Segure o +, solte e fale pelo microfone do teclado.' : 'Segure o +, fale e solte.'} ${PRIMEIRA}`}</p>
        <button type="button" className={`btn ${pronto ? 'soft' : 'primary'} block`} style={{ marginTop: 12 }} onClick={() => abrirTreino()}>
          <Icon name="mic" size={18} /> {n === 1 ? (pronto ? 'Treinar de novo' : 'Treinar com 1 frase') : pronto ? `Treinar as ${n} frases de novo` : `Treinar com ${n} frases`}
        </button>
      </section>
      <NadaSalvo>Toque numa frase para treinar. Nada é salvo.</NadaSalvo>
      <Cols>
        <Grupos grupos={grupos} onPick={(f) => abrirTreino({ frase: f.id })} />
      </Cols>
    </>
  );
}
