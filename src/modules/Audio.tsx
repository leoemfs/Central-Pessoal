/**
 * M56.1: áudio nas Notas, no Diário e nas páginas de notebook: gravar, ouvir antes de salvar e o player.
 * O microfone só fica aberto com a janela de gravar na tela. As regras ficam em `audio.ts`; os arquivos, em `files.ts`.
 */
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { upsert } from '../actions';
import { AUDIO_BITS, audioTitle, baseType, clock, MAX_SECS, nextSpeed, pickMime, speedLabel, summarizeWave } from '../audio';
import { saveFile, useFileUrl } from '../files';
import { newNote } from '../notas';
import { PageMenuButton } from '../PageMenu';
import { useStore } from '../store';
import type { AudioRef, Note } from '../types';
import { ask, Field, Icon, IconButton, keepOpenAfterBack, notify, Sheet } from '../ui';
import { useAwake } from '../useAwake';
import { uid } from '../utils';

/** Um áudio recém-gravado: a referência que vai para os dados e o arquivo, ainda por guardar. */
export interface Gravado {
  ref: AudioRef;
  blob: Blob;
}

const SEM_ESPACO = 'Não deu para guardar o áudio. Pode faltar espaço no aparelho.';

/** Triângulo de tocar (o ícone `play` do app é o de vídeo). */
const Tocar = ({ size = 20 }: { size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.600-6.800a.8.8 0 0 0 0-1.400L9.200 4.500A.8.8 0 0 0 8 5.200z" />
  </svg>
);

export function Onda({ wave, done = 0 }: { wave: number[]; done?: number }) {
  const bars = wave.length ? wave : Array.from({ length: 40 }, () => 0);
  return (
    <span className="au-wave" aria-hidden="true">
      {bars.map((h, i) => (
        <i key={i} className={i < done * bars.length ? 'on' : undefined} style={{ height: `${Math.max(12, h)}%` }} />
      ))}
    </span>
  );
}

// ---------- Player ----------

/** Só um áudio toca por vez. */
let tocando: HTMLAudioElement | null = null;
export const pausarAudio = () => tocando?.pause();

/** `src`: áudio que ainda não foi guardado (acabou de ser gravado). */
export function AudioPlayer({ audio, src, label = 'Áudio' }: { audio: AudioRef; src?: string; label?: string }) {
  const stored = useFileUrl(audio.id);
  const url = src ?? stored;
  const el = useRef<HTMLAudioElement>(null);
  /** O Chrome grava sem a duração no arquivo: ao abrir, vai até o fim e volta, para dar para avançar. */
  const medindo = useRef(false);
  const [on, setOn] = useState(false);
  const [t, setT] = useState(0);
  const [total, setTotal] = useState(audio.secs);
  const [speed, setSpeed] = useState(1);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    setFalhou(false);
    const a = el.current;
    return () => {
      if (tocando === a) tocando = null;
      a?.pause();
    };
  }, [url]);

  const pronto = () => {
    const a = el.current;
    if (!a) return;
    if (Number.isFinite(a.duration)) {
      if (a.duration > 0) setTotal(a.duration);
      if (medindo.current) {
        medindo.current = false;
        a.currentTime = 0;
        setT(0);
      }
    } else if (!medindo.current) {
      medindo.current = true;
      a.currentTime = 1e7;
    }
  };

  const toca = async () => {
    const a = el.current;
    if (!a) return;
    if (!a.paused) return a.pause();
    if (tocando && tocando !== a) tocando.pause();
    tocando = a;
    a.playbackRate = speed;
    try {
      await a.play();
    } catch {
      if (a.error) setFalhou(true);
    }
  };
  const vai = (s: number) => {
    if (!el.current) return;
    el.current.currentTime = s;
    setT(s);
  };
  const troca = () => {
    const v = nextSpeed(speed);
    setSpeed(v);
    if (el.current) el.current.playbackRate = v;
  };

  if (!url || falhou)
    return (
      <div className="au-player wait">
        <Icon name="mic" size={18} />
        <span className="muted small">
          {falhou ? 'Este aparelho não conseguiu abrir o áudio.' : url === null ? 'O áudio ainda não está neste aparelho. Ele chega pela sincronização com o Google.' : 'Abrindo…'}
        </span>
      </div>
    );
  return (
    <div className="au-player" role="group" aria-label={`${label}, ${clock(audio.secs)}`}>
      <audio
        ref={el}
        src={url}
        preload="metadata"
        onLoadedMetadata={pronto}
        onDurationChange={pronto}
        onTimeUpdate={(e) => !medindo.current && setT(e.currentTarget.currentTime)}
        onPlay={() => setOn(true)}
        onPause={() => setOn(false)}
        onEnded={() => vai(0)}
        onError={() => setFalhou(true)}
      />
      <button type="button" className="au-play" onClick={() => void toca()} aria-label={on ? 'Pausar' : 'Tocar'}>
        {on ? <Icon name="pause" size={20} /> : <Tocar />}
      </button>
      <span className="au-mid">
        <span className="au-track">
          <Onda wave={audio.wave} done={total ? t / total : 0} />
          <input type="range" min={0} max={Math.max(0.1, total)} step={0.1} value={Math.min(t, total)} onChange={(e) => vai(Number(e.target.value))} aria-label="Posição do áudio" aria-valuetext={`${clock(t)} de ${clock(total)}`} />
        </span>
        <span className="au-times">
          <span>{clock(t)}</span>
          <span>{clock(total)}</span>
        </span>
      </span>
      <button type="button" className="au-speed" onClick={troca} aria-label={`Velocidade ${speedLabel(speed)}`}>
        {speedLabel(speed)}
      </button>
    </div>
  );
}

/** Uma linha só, para os cartões da lista: microfone e duração (o player fica dentro da nota). */
export function AudioLinha({ audio }: { audio: AudioRef }) {
  return (
    <span className="au-line">
      <Icon name="mic" size={14} />
      <Onda wave={audio.wave.filter((_, i) => i % 2 === 0)} />
      <span>{clock(audio.secs)}</span>
    </span>
  );
}

// ---------- Gravação ----------

type Fase = 'pedindo' | 'gravando' | 'pausado' | 'fechando' | 'pronto' | 'erro';

const ERROS: Record<string, string> = {
  NotAllowedError: 'Microfone bloqueado. Libere o microfone para este site nas permissões do navegador.',
  SecurityError: 'Microfone bloqueado. Libere o microfone para este site nas permissões do navegador.',
  NotFoundError: 'Não encontrei um microfone neste aparelho.',
  NotReadableError: 'Não deu para abrir o microfone. Outro app pode estar usando.',
};
const RITMO = 100;
const NA_TELA = 46;

/** O microfone e o gravador do navegador. Começa sozinho; ao sair da tela, solta o microfone. */
function useGravacao() {
  const [fase, setFase] = useState<Fase>('pedindo');
  const [erro, setErro] = useState('');
  const [secs, setSecs] = useState(0);
  const [niveis, setNiveis] = useState<number[]>([]);
  const [gravado, setGravado] = useState<Gravado | null>(null);
  const ctl = useRef({ pausar: () => {}, continuar: () => {}, terminar: () => {} });
  const [vez, setVez] = useState(0);

  useEffect(() => {
    let vivo = true;
    let stream: MediaStream | null = null;
    let ctx: AudioContext | null = null;
    let timer = 0;
    let rec: MediaRecorder | null = null;
    const partes: Blob[] = [];
    const volume: number[] = [];
    let feito = 0; // segundos já gravados antes da última pausa
    let desde = 0;
    const agora = () => feito + (rec?.state === 'recording' ? (performance.now() - desde) / 1000 : 0);
    const solta = () => {
      window.clearInterval(timer);
      stream?.getTracks().forEach((x) => x.stop());
      void ctx?.close().catch(() => undefined);
      ctx = null;
    };
    const falha = (msg: string) => {
      solta();
      if (!vivo) return;
      setErro(msg);
      setFase('erro');
    };
    setFase('pedindo');
    setErro('');
    setSecs(0);
    setNiveis([]);
    setGravado(null);

    const terminar = () => {
      if (!rec || rec.state === 'inactive') return;
      feito = agora();
      desde = performance.now();
      setFase('fechando');
      rec.stop();
    };
    ctl.current = {
      pausar: () => {
        if (rec?.state !== 'recording') return;
        feito = agora();
        rec.pause();
        setFase('pausado');
      },
      continuar: () => {
        if (rec?.state !== 'paused') return;
        desde = performance.now();
        rec.resume();
        setFase('gravando');
      },
      terminar,
    };

    void (async () => {
      if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) return falha('Este navegador não grava áudio. Use o Chrome.');
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (e) {
        return falha(ERROS[(e as DOMException).name] ?? 'Não deu para abrir o microfone agora.');
      }
      if (!vivo) return solta();
      const mime = pickMime((m) => MediaRecorder.isTypeSupported(m));
      try {
        rec = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), audioBitsPerSecond: AUDIO_BITS });
      } catch {
        return falha('Este navegador não grava áudio. Use o Chrome.');
      }
      rec.ondataavailable = (e) => e.data.size > 0 && partes.push(e.data);
      rec.onstop = () => {
        solta();
        if (!vivo) return;
        const type = baseType(rec?.mimeType || mime);
        const blob = new Blob(partes, { type });
        if (!blob.size) return falha('Não gravou nada. Tente de novo.');
        setGravado({ blob, ref: { id: uid(), name: '', type, size: blob.size, secs: Math.round(Math.min(feito, MAX_SECS) * 10) / 10, wave: summarizeWave(volume) } });
        setFase('pronto');
      };
      // Ligação ou outro app tomou o microfone: guarda o que já foi gravado.
      stream.getAudioTracks()[0]?.addEventListener('ended', terminar);

      // O desenho da voz é só enfeite: se não der, grava do mesmo jeito.
      let mede: () => number = () => 0;
      try {
        ctx = new AudioContext();
        const an = ctx.createAnalyser();
        an.fftSize = 1024;
        ctx.createMediaStreamSource(stream).connect(an);
        const buf = new Uint8Array(an.fftSize);
        mede = () => {
          an.getByteTimeDomainData(buf);
          let top = 0;
          for (const v of buf) top = Math.max(top, Math.abs(v - 128));
          return top / 128;
        };
      } catch {
        /* sem desenho */
      }
      desde = performance.now();
      rec.start(1000);
      setFase('gravando');
      timer = window.setInterval(() => {
        if (rec?.state !== 'recording') return;
        const s = agora();
        volume.push(mede());
        setSecs(Math.min(s, MAX_SECS));
        setNiveis(volume.slice(-NA_TELA));
        if (s >= MAX_SECS) terminar();
      }, RITMO);
    })();

    return () => {
      vivo = false;
      if (rec && rec.state !== 'inactive') rec.stop();
      solta();
    };
  }, [vez]);

  return {
    fase, erro, secs, niveis, gravado,
    pausar: useCallback(() => ctl.current.pausar(), []),
    continuar: useCallback(() => ctl.current.continuar(), []),
    terminar: useCallback(() => ctl.current.terminar(), []),
    recomecar: useCallback(() => setVez((n) => n + 1), []),
  };
}

/**
 * Fechar sem perder: com um áudio ainda não salvo, o ✕, o voltar do celular, o toque fora e o puxar para baixo
 * perguntam antes. `box`: algum elemento de dentro da janela. `ficou`: desistiu de fechar (ex.: voltar a gravar).
 */
export function useNaoPerder(box: RefObject<HTMLElement | null>, onClose: () => void, pergunta = { titulo: 'Descartar o áudio?', texto: 'Ele ainda não foi salvo.' }) {
  const perguntando = useRef(false);
  return async (tem: boolean, ficou?: () => void) => {
    if (!tem) return onClose();
    keepOpenAfterBack();
    if (perguntando.current) return;
    perguntando.current = true;
    const sair = await ask(pergunta.titulo, { text: pergunta.texto, yes: 'Descartar', no: 'Continuar aqui' });
    perguntando.current = false;
    if (sair) return onClose();
    // Puxou a janela para baixo e desistiu: ela volta para o lugar.
    const sheet = box.current?.closest<HTMLElement>('.sheet');
    if (sheet) {
      sheet.style.transition = '';
      sheet.style.transform = '';
      if (sheet.parentElement) sheet.parentElement.style.backgroundColor = '';
    }
    ficou?.();
  };
}

/** Objeto URL de um áudio ainda não guardado. */
function useBlobUrl(blob: Blob | undefined): string | undefined {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!blob) return setUrl(undefined);
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  return url;
}

interface GravadorProps {
  title: string;
  /** Título sugerido e etiquetas (M92), na conferência antes de salvar. Sem `revisar`, o "Pronto" já entrega (Diário). */
  revisar?: { campo: string; nome: string; etiquetas?: string[]; marcadas?: string[] };
  onClose: () => void;
  /** Devolve o motivo quando não deu para salvar. */
  onSave: (g: Gravado, extra: { nome: string; etiquetas: string[] }) => Promise<string | void> | string | void;
}

export function Gravador({ title, revisar, onClose, onSave }: GravadorProps) {
  const g = useGravacao();
  const box = useRef<HTMLDivElement>(null);
  const [nome, setNome] = useState(revisar?.nome ?? '');
  const [etiquetas, setEtiquetas] = useState(revisar?.marcadas ?? []);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const url = useBlobUrl(g.gravado?.blob);
  const sair = useNaoPerder(box, onClose);
  const gravando = g.fase === 'gravando' || g.fase === 'pausado';
  useAwake(g.fase === 'gravando');

  // Sem conferência (Diário): entrega assim que o arquivo fica pronto.
  const entregue = useRef(false);
  useEffect(() => {
    if (revisar || !g.gravado || entregue.current) return;
    entregue.current = true;
    void onSave(g.gravado, { nome: '', etiquetas: [] });
    onClose();
  }, [g.gravado, revisar, onSave, onClose]);

  const fechar = () => {
    const rodando = g.fase === 'gravando';
    if (rodando) g.pausar();
    void sair((gravando && g.secs >= 1) || !!g.gravado || g.fase === 'fechando', () => rodando && g.continuar());
  };
  const recomecar = async () => {
    const rodando = g.fase === 'gravando';
    if (rodando) g.pausar();
    if (g.secs >= 3 && !(await ask('Gravar de novo?', { text: 'O que você gravou até aqui é descartado.', yes: 'Gravar de novo' }))) return void (rodando && g.continuar());
    setErro('');
    g.recomecar();
  };
  const salvar = async () => {
    if (!g.gravado || salvando) return;
    setSalvando(true);
    const motivo = await onSave(g.gravado, { nome: nome.trim(), etiquetas });
    if (motivo) {
      setSalvando(false);
      return setErro(motivo);
    }
    onClose();
  };

  if (revisar && g.gravado)
    return (
      <Sheet
        title="Ouvir e salvar"
        onClose={fechar}
        footer={
          <>
            {erro && <p className="form-error">{erro}</p>}
            <div className="btn-row">
              <button type="button" className="btn soft" onClick={() => void recomecar()} disabled={salvando}>Recomeçar</button>
              <button type="button" className="btn primary" data-salvar="" onClick={() => void salvar()} disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar'}</button>
            </div>
          </>
        }
      >
        <div ref={box}>{url && <AudioPlayer audio={g.gravado.ref} src={url} label="Áudio gravado" />}</div>
        <Field label={revisar.campo}>
          <input className="input" value={nome} maxLength={120} onChange={(e) => setNome(e.target.value)} />
        </Field>
        {!!revisar.etiquetas?.length && (
          <div className="field">
            <span className="field-label">Etiquetas (opcional)</span>
            <div className="chips wrap" role="group" aria-label="Etiquetas">
              {revisar.etiquetas.map((t) => (
                <button key={t} type="button" aria-pressed={etiquetas.includes(t)} className={`chip-btn${etiquetas.includes(t) ? ' on' : ''}`} onClick={() => setEtiquetas((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t]))}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}
      </Sheet>
    );
  return (
    <Sheet title={title} onClose={fechar}>
      <div ref={box} className="au-rec">
        {g.fase === 'erro' ? (
          <>
            <p className="form-error">{g.erro}</p>
            <button type="button" className="btn primary" onClick={g.recomecar}>Tentar de novo</button>
          </>
        ) : (
          <>
            <strong className="au-time" role="timer">{clock(g.secs)}</strong>
            <p className="muted au-state" aria-live="polite">
              {g.fase === 'gravando' && <i className="au-dot" aria-hidden="true" />}
              {g.fase === 'pedindo' ? 'Abrindo o microfone…' : g.fase === 'fechando' ? 'Só um instante…' : `${g.fase === 'pausado' ? 'Pausado' : 'Gravando'} · até ${clock(MAX_SECS)}`}
            </p>
            <span className={`au-live${g.fase === 'gravando' ? '' : ' off'}`} aria-hidden="true">
              {Array.from({ length: NA_TELA }, (_, i) => g.niveis[i - (NA_TELA - g.niveis.length)] ?? 0).map((v, i) => (
                <i key={i} style={{ height: `${Math.max(6, Math.min(100, v * 160))}%` }} />
              ))}
            </span>
            <div className="au-ctl">
              <button type="button" onClick={() => void recomecar()} disabled={!gravando}>
                <span><Icon name="repeat" /></span>
                Recomeçar
              </button>
              <button type="button" onClick={g.fase === 'pausado' ? g.continuar : g.pausar} disabled={!gravando}>
                <span>{g.fase === 'pausado' ? <Icon name="mic" /> : <Icon name="pause" />}</span>
                {g.fase === 'pausado' ? 'Continuar' : 'Pausar'}
              </button>
              <button type="button" className="ok" onClick={g.terminar} disabled={!gravando || g.secs < 1}>
                <span><Icon name="check" /></span>
                Pronto
              </button>
            </div>
          </>
        )}
      </div>
    </Sheet>
  );
}

/** Nota em áudio: grava, confere e cria a nota (em Notas › + e no + segurado sem internet). */
export function NotaEmAudio({ tag = '', onClose, onSaved }: { tag?: string; onClose: () => void; onSaved: (n: Note) => void }) {
  const { data, update } = useStore();
  const [revisar] = useState(() => ({ campo: 'Título', nome: audioTitle(new Date()), etiquetas: data.settings.noteTags, marcadas: tag ? [tag] : [] }));
  return (
    <Gravador
      title="Nota em áudio"
      revisar={revisar}
      onClose={onClose}
      onSave={async ({ ref, blob }, { nome, etiquetas }) => {
        try {
          await saveFile(ref.id, blob);
        } catch {
          return SEM_ESPACO;
        }
        const note = newNote(uid(), 'nota', new Date().toISOString(), { title: nome, tags: etiquetas, audios: [ref] });
        update(upsert('notes', note));
        onSaved(note);
      }}
    />
  );
}

// ---------- Página de notebook ----------

type Change = (fn: (audios: AudioRef[]) => AudioRef[], log: string) => void;

/** Cartão na página do notebook, igual ao de Arquivos: vários áudios, cada um com nome. */
export function AudiosCard({ audios, onChange }: { audios: AudioRef[]; onChange: Change }) {
  const [gravar, setGravar] = useState(false);
  const [nome, setNome] = useState<{ id: string; name: string } | null>(null);
  const [revisar, setRevisar] = useState({ campo: 'Nome', nome: '' });
  const abre = () => {
    setRevisar({ campo: 'Nome', nome: audioTitle(new Date()) });
    setGravar(true);
  };
  function tira(a: AudioRef) {
    onChange((l) => l.filter((x) => x.id !== a.id), `Áudio excluído: ${a.name || 'Áudio'}`);
  }
  return (
    <section className="card">
      <div className="card-head">
        <h2>Áudios desta página</h2>
        <button type="button" className="link" onClick={abre}>Gravar</button>
      </div>
      {audios.length ? (
        <ul className="au-list">
          {audios.map((a) => (
            <li key={a.id}>
              <div className="au-name">
                <span>{a.name || 'Áudio'}</span>
                <PageMenuButton
                  label={`Mais opções de ${a.name || 'Áudio'}`}
                  items={[{ id: 'nome', label: 'Mudar o nome', icon: 'edit' }, { id: 'excluir', label: 'Excluir', icon: 'trash', danger: true, ask: { title: `Excluir "${a.name || 'Áudio'}"?`, text: 'O áudio some deste aparelho e do seu Google Drive.' } }]}
                  onPick={(id) => (id === 'nome' ? setNome({ id: a.id, name: a.name }) : tira(a))}
                />
              </div>
              <AudioPlayer audio={a} label={a.name || 'Áudio'} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted small" style={{ margin: 0 }}>Explique o assunto com as suas palavras, em até 10 minutos.</p>
      )}
      {gravar && (
        <Gravador
          title="Áudio da página"
          revisar={revisar}
          onClose={() => setGravar(false)}
          onSave={async ({ ref, blob }, x) => {
            try {
              await saveFile(ref.id, blob);
            } catch {
              return SEM_ESPACO;
            }
            const name = x.nome || 'Áudio';
            onChange((l) => [...l, { ...ref, name }], `Áudio gravado: ${name}`);
            notify('Áudio guardado', name);
          }}
        />
      )}
      {nome && (
        <Sheet
          title="Mudar o nome"
          onClose={() => setNome(null)}
          footer={
            <button
              type="button"
              className="btn primary block"
              data-salvar=""
              disabled={!nome.name.trim()}
              onClick={() => {
                onChange((l) => l.map((x) => (x.id === nome.id ? { ...x, name: nome.name.trim() } : x)), `Áudio renomeado: ${nome.name.trim()}`);
                setNome(null);
              }}
            >
              Salvar
            </button>
          }
        >
          <Field label="Nome">
            <input className="input" value={nome.name} maxLength={120} autoFocus onChange={(e) => setNome({ ...nome, name: e.target.value })} />
          </Field>
        </Sheet>
      )}
    </section>
  );
}

// ---------- Diário ----------

/**
 * Campo "Áudio" do registro. O áudio novo fica só na tela até publicar, como as fotos.
 * `solto` (E97): só o áudio que já existe, sem nome de campo nem botão; no Diário em tela cheia, gravar fica no ⋮.
 */
export function AudioField({ audios, novo, onNovo, onTirar, solto }: { audios: AudioRef[]; novo: Gravado | null; onNovo: (g: Gravado) => void; onTirar: (id: string) => void; solto?: boolean }) {
  const [gravar, setGravar] = useState(false);
  const url = useBlobUrl(novo?.blob);
  return (
    <div className="field" role="group" aria-label="Áudio">
      {!solto && <span className="field-label">Áudio (opcional)</span>}
      {audios.map((a) => (
        <div key={a.id} className="au-edit">
          {novo?.ref.id === a.id ? url && <AudioPlayer audio={a} src={url} /> : <AudioPlayer audio={a} />}
          <IconButton icon="trash" label="Excluir o áudio" tone="danger" onClick={() => onTirar(a.id)} />
        </div>
      ))}
      {!solto && !audios.length && (
        <button type="button" className="btn block" onClick={() => setGravar(true)}>
          <Icon name="mic" size={18} /> Gravar áudio
        </button>
      )}
      {gravar && <Gravador title="Áudio do registro" onClose={() => setGravar(false)} onSave={onNovo} />}
    </div>
  );
}
