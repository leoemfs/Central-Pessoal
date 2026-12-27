/**
 * M56.1: a janela de gravar áudio, a mesma em Notas, no Diário e no notebook: gravar, pausar, ouvir e salvar.
 * O microfone só fica aberto com esta janela na tela. Nada é guardado antes do Salvar.
 */
import { useEffect, useRef, useState } from 'react';
import { upsert } from './actions';
import { audioName, BITRATE, MAX_SECS, peaksOf, pickMime, relogio } from './audios';
import { useAwake } from './awake';
import { saveFile } from './files';
import { newNote } from './notas';
import { Onda, Player } from './Player';
import { useStore } from './store';
import type { AudioRef } from './types';
import { ask, Field, Icon, keepOpenAfterBack, notify, Sheet } from './ui';
import { uid } from './utils';

export interface Gravado {
  ref: AudioRef;
  blob: Blob;
}

export const podeGravar = () => typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;

/** Guarda o arquivo no aparelho (avisa se não der). */
export async function guardarAudio(g: Gravado): Promise<boolean> {
  try {
    await saveFile(g.ref.id, g.blob);
    return true;
  } catch {
    notify('Não deu para guardar o áudio', 'Pode faltar espaço no aparelho. Libere espaço e tente de novo.');
    return false;
  }
}

/** Uma gravação em andamento: o microfone, os pedaços já gravados e os volumes para a onda. */
interface Sessao {
  stream: MediaStream;
  rec: MediaRecorder;
  ctx: AudioContext | null;
  pedacos: Blob[];
  niveis: number[];
  /** Milissegundos já contados, sem as pausas, e quando voltou a contar (0 = parado). */
  antes: number;
  desde: number;
  timer: number;
}
const tempo = (s: Sessao) => (s.antes + (s.desde ? performance.now() - s.desde : 0)) / 1000;

function desliga(s: Sessao | null) {
  if (!s) return;
  window.clearInterval(s.timer);
  s.stream.getTracks().forEach((t) => t.stop());
  void s.ctx?.close().catch(() => undefined);
}

const ERROS: Record<string, [string, string]> = {
  NotAllowedError: ['Microfone bloqueado', 'Libere o microfone para este site nas permissões do navegador e tente de novo.'],
  NotFoundError: ['Microfone não encontrado', 'Este aparelho não tem um microfone ligado.'],
  NotReadableError: ['O microfone está ocupado', 'Outro app pode estar usando. Feche-o e tente de novo.'],
};

type Fase = 'abrindo' | 'gravando' | 'pausado' | 'fechando' | 'ouvir' | 'erro';

/** `semTitulo`: no Diário, o registro já tem o título dele. `onSave` devolve false se não deu para guardar. */
export function Gravador({ title = 'Nota em áudio', semTitulo, saveLabel = 'Salvar', onSave, onClose }: { title?: string; semTitulo?: boolean; saveLabel?: string; onSave: (g: Gravado) => Promise<boolean> | boolean; onClose: () => void }) {
  const [fase, setFase] = useState<Fase>('abrindo');
  const [vez, setVez] = useState(0);
  const [secs, setSecs] = useState(0);
  const [ultimos, setUltimos] = useState<number[]>([]);
  const [feito, setFeito] = useState<(Gravado & { url: string }) | null>(null);
  const [erro, setErro] = useState<[string, string]>(['', '']);
  const [nome, setNome] = useState('');
  const [busy, setBusy] = useState(false);
  const ses = useRef<Sessao | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const perguntando = useRef(false);
  useAwake(fase === 'gravando');

  useEffect(() => {
    let vivo = true;
    let minha: Sessao | null = null;
    setFase('abrindo');
    setSecs(0);
    setUltimos([]);
    const comeca = async () => {
      if (!podeGravar()) {
        setErro(['Este navegador não grava áudio', 'Use o Chrome ou atualize o navegador.']);
        return setFase('erro');
      }
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      } catch (e) {
        if (!vivo) return;
        setErro(ERROS[(e as Error).name] ?? ['Não deu para abrir o microfone', 'Tente de novo.']);
        return setFase('erro');
      }
      // Fechou a janela enquanto o navegador pedia a permissão: solta o microfone na hora.
      if (!vivo) return stream.getTracks().forEach((t) => t.stop());
      const mime = pickMime((t) => MediaRecorder.isTypeSupported(t));
      const rec = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), audioBitsPerSecond: BITRATE });
      const s: Sessao = { stream, rec, ctx: null, pedacos: [], niveis: [], antes: 0, desde: performance.now(), timer: 0 };
      minha = ses.current = s;
      // A onda é enfeite: sem ela, a gravação segue igual.
      let volume = () => 0;
      try {
        s.ctx = new AudioContext();
        const an = s.ctx.createAnalyser();
        an.fftSize = 1024;
        s.ctx.createMediaStreamSource(stream).connect(an);
        const buf = new Float32Array(an.fftSize);
        volume = () => {
          an.getFloatTimeDomainData(buf);
          return Math.sqrt(buf.reduce((t, x) => t + x * x, 0) / buf.length);
        };
      } catch {
        /* sem onda */
      }
      rec.ondataavailable = (e) => e.data.size && s.pedacos.push(e.data);
      rec.onstop = () => {
        desliga(s);
        if (!vivo) return;
        para();
        const blob = new Blob(s.pedacos, { type: (rec.mimeType || mime || 'audio/webm').split(';')[0] });
        if (!blob.size) {
          setErro(['O áudio veio vazio', 'Tente gravar de novo.']);
          return setFase('erro');
        }
        const agora = audioName(new Date());
        setNome((n) => n || agora);
        setFeito({ ref: { id: uid(), name: agora, type: blob.type, size: blob.size, secs: Math.max(1, Math.round(s.antes / 1000)), peaks: peaksOf(s.niveis) }, blob, url: URL.createObjectURL(blob) });
        setFase('ouvir');
      };
      // Uma ligação ou outro app tomou o microfone: o que já foi gravado fica.
      stream.getAudioTracks()[0]?.addEventListener('ended', () => vivo && concluir());
      rec.start(1000);
      s.timer = window.setInterval(() => {
        if (!s.desde) return;
        s.niveis.push(volume());
        setUltimos(s.niveis.slice(-ONDA));
        setSecs(tempo(s));
        if (tempo(s) >= MAX_SECS) {
          concluir();
          notify('Chegou a 10 minutos', 'O áudio parou aqui. Ouça e salve.');
        }
      }, 100);
      setFase('gravando');
    };
    void comeca();
    return () => {
      vivo = false;
      if (minha && minha.rec.state !== 'inactive') minha.rec.stop();
      desliga(minha);
      ses.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vez]);

  // O endereço do áudio gravado sai da memória ao trocar ou fechar.
  useEffect(() => () => void (feito && URL.revokeObjectURL(feito.url)), [feito]);

  function para() {
    const s = ses.current;
    if (!s?.desde) return;
    s.antes += performance.now() - s.desde;
    s.desde = 0;
  }
  function pausar() {
    const s = ses.current;
    if (s?.rec.state !== 'recording') return;
    s.rec.pause();
    para();
    setFase('pausado');
  }
  function continuar() {
    const s = ses.current;
    if (s?.rec.state !== 'paused') return;
    s.rec.resume();
    s.desde = performance.now();
    setFase('gravando');
  }
  function concluir() {
    const s = ses.current;
    if (!s || s.rec.state === 'inactive') return;
    para();
    setFase('fechando');
    s.rec.stop();
  }
  async function deNovo() {
    if (!(await ask('Gravar de novo?', { text: 'O áudio de agora é jogado fora.', yes: 'Gravar de novo' }))) return;
    setFeito(null);
    setVez((n) => n + 1);
  }

  /** Fechar (✕, voltar do celular, tocar fora ou puxar para baixo) com algo gravado pergunta antes. */
  async function fechar() {
    if (busy || perguntando.current || fase === 'fechando') return keepOpenAfterBack();
    const tem = feito || (ses.current && (fase === 'gravando' || fase === 'pausado') && tempo(ses.current) >= 1);
    if (!tem) return onClose();
    perguntando.current = true;
    keepOpenAfterBack();
    // Puxou a janela para baixo: ela volta para o lugar enquanto a pergunta aparece.
    const sheet = box.current?.closest<HTMLElement>('.sheet');
    if (sheet) sheet.style.transform = '';
    if (sheet?.parentElement) sheet.parentElement.style.backgroundColor = '';
    const gravava = fase === 'gravando';
    if (gravava) pausar();
    const joga = await ask('Jogar fora este áudio?', { text: 'Ele ainda não foi salvo.', yes: 'Jogar fora', no: 'Voltar' });
    perguntando.current = false;
    if (joga) onClose();
    else if (gravava) continuar();
  }

  async function salvar() {
    if (!feito || busy) return;
    setBusy(true);
    const ok = await onSave({ ref: { ...feito.ref, name: nome.trim() || feito.ref.name }, blob: feito.blob });
    if (!ok) setBusy(false);
  }

  const gravando = fase === 'gravando';
  return (
    <Sheet
      title={title}
      onClose={() => void fechar()}
      footer={
        fase === 'ouvir' ? (
          <div className="btn-row">
            <button type="button" className="btn soft" onClick={() => void deNovo()} disabled={busy}>Gravar de novo</button>
            <button type="button" className="btn primary" data-salvar="" onClick={() => void salvar()} disabled={busy}>{busy ? 'Guardando…' : saveLabel}</button>
          </div>
        ) : fase === 'erro' ? (
          <button type="button" className="btn primary block" onClick={() => setVez((n) => n + 1)}>Tentar de novo</button>
        ) : (
          <div className="btn-row">
            <button type="button" className="btn soft" onClick={gravando ? pausar : continuar} disabled={!gravando && fase !== 'pausado'}>
              <Icon name={fase === 'pausado' ? 'mic' : 'pause'} size={18} /> {fase === 'pausado' ? 'Continuar' : 'Pausar'}
            </button>
            <button type="button" className="btn primary" onClick={concluir} disabled={secs < 1 || fase === 'fechando' || fase === 'abrindo'}>Concluir</button>
          </div>
        )
      }
    >
      <div ref={box} className="gv">
        {fase === 'ouvir' && feito ? (
          <>
            <Player audio={feito.ref} src={feito.url} />
            {!semTitulo && (
              <Field label="Título">
                <input className="input" value={nome} maxLength={80} onChange={(e) => setNome(e.target.value)} placeholder={feito.ref.name} />
              </Field>
            )}
          </>
        ) : fase === 'erro' ? (
          <div className="gv-erro" role="alert">
            <strong>{erro[0]}</strong>
            <p className="muted">{erro[1]}</p>
          </div>
        ) : (
          <>
            <p className={`gv-fase${gravando ? ' on' : ''}`} role="status">
              <span className="gv-dot" aria-hidden="true" />
              {fase === 'abrindo' ? 'Abrindo o microfone…' : gravando ? 'Gravando' : fase === 'pausado' ? 'Em pausa' : 'Só um instante…'}
            </p>
            <p className="gv-tempo">{relogio(secs)}</p>
            <p className="muted small gv-max">de até {relogio(MAX_SECS)}</p>
            <Onda bars={aoVivo(ultimos)} done={1} className="gv-onda" />
            <p className="muted small gv-max">O app só ouve com esta janela aberta.</p>
          </>
        )}
      </div>
    </Sheet>
  );
}

/** Barrinhas da onda ao vivo; a mais nova entra pela direita. */
const ONDA = 56;
function aoVivo(niveis: number[]): number[] {
  const bars = niveis.map((x) => Math.min(9, Math.round(Math.sqrt(x) * 18)));
  return [...Array<number>(ONDA - bars.length).fill(0), ...bars];
}

/** Grava e guarda como uma nota nova (Notas › + e o + segurado sem internet). */
export function GravarNota({ category = '', onSaved, onClose }: { category?: string; onSaved: (id: string) => void; onClose: () => void }) {
  const { update } = useStore();
  return (
    <Gravador
      onClose={onClose}
      onSave={async (g) => {
        if (!(await guardarAudio(g))) return false;
        const id = uid();
        update(upsert('notes', newNote(id, 'nota', new Date().toISOString(), { title: g.ref.name, category, audios: [g.ref] })));
        onClose();
        onSaved(id);
        return true;
      }}
    />
  );
}
