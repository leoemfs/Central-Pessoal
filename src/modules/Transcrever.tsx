/** M56.3: "Transcrever" embaixo do áudio da nota, só no computador: o texto aparece, a pessoa corrige e coloca na nota. */
import { useEffect, useRef, useState } from 'react';
import { clock } from '../audio';
import { loadFile } from '../files';
import { transcrever } from '../transcreverAudio';
import type { AudioRef } from '../types';
import { Icon, Progress, Sheet } from '../ui';
import { useAwake } from '../useAwake';
import { pausarAudio, useNaoPerder } from './Audio';

type Fase = 'ouvindo' | 'fechando' | 'pronto' | 'erro';

export function TranscreverSheet({ audio, onClose, onSave }: { audio: AudioRef; onClose: () => void; onSave: (texto: string) => void }) {
  const [fase, setFase] = useState<Fase>('ouvindo');
  const [texto, setTexto] = useState('');
  const [segundos, setSegundos] = useState(0);
  const [erro, setErro] = useState('');
  const [vez, setVez] = useState(0);
  const parar = useRef(() => {});
  const box = useRef<HTMLDivElement>(null);
  const sair = useNaoPerder(box, onClose, { titulo: 'Descartar a transcrição?', texto: 'O texto ainda não foi para a nota. O áudio continua guardado.' });
  const ouvindo = fase === 'ouvindo' || fase === 'fechando';
  useAwake(ouvindo);

  useEffect(() => {
    let vivo = true;
    let t: ReturnType<typeof transcrever> | null = null;
    const falha = (motivo: string) => {
      if (!vivo) return;
      setErro(motivo);
      setFase('erro');
    };
    setFase('ouvindo');
    setTexto('');
    setSegundos(0);
    setErro('');
    pausarAudio();
    void (async () => {
      if (!navigator.onLine) return falha('Sem internet agora. Para transcrever, o navegador precisa dela.');
      const blob = await loadFile(audio.id);
      if (!vivo) return;
      if (!blob) return falha('O áudio ainda não está neste aparelho. Ele chega pela sincronização com o Google.');
      try {
        t = transcrever(blob, { onTexto: (x) => vivo && setTexto(x), onAvanco: (s) => vivo && setSegundos(s), onFim: () => vivo && setFase('pronto'), onErro: falha });
      } catch {
        return falha('Não deu para transcrever agora. Tente de novo daqui a pouco.');
      }
      parar.current = () => {
        setFase('fechando');
        t?.parar();
      };
    })();
    return () => {
      vivo = false;
      t?.cancelar();
    };
  }, [audio.id, vez]);

  const tem = Boolean(texto.trim());
  const denovo = <button type="button" className="btn soft" onClick={() => setVez((n) => n + 1)}>Tentar de novo</button>;
  return (
    <Sheet
      title="Transcrever"
      onClose={() => void sair(tem)}
      footer={
        <div className="btn-row">
          {ouvindo ? (
            <button type="button" className="btn soft" disabled={fase === 'fechando'} onClick={() => parar.current()}>Parar aqui</button>
          ) : (
            <>
              {tem && fase === 'pronto' ? <button type="button" className="btn soft" onClick={() => void sair(tem)}>Cancelar</button> : denovo}
              {tem && (
                <button type="button" className="btn primary" data-salvar="" onClick={() => { onSave(texto.trim()); onClose(); }}>
                  <Icon name="check" size={18} /> Colocar na nota
                </button>
              )}
            </>
          )}
        </div>
      }
    >
      <div ref={box} className="au-trans">
        {ouvindo && (
          <>
            <Progress pct={audio.secs ? (segundos / audio.secs) * 100 : 0} />
            <p className="muted small">{fase === 'fechando' ? 'Só um instante…' : `Ouvindo ${clock(segundos)} de ${clock(audio.secs)}. Leva o tempo do áudio: deixe esta janela aberta.`}</p>
          </>
        )}
        {fase === 'erro' && <p className="form-error">{erro}{tem ? ' O que já foi transcrito está aqui embaixo.' : ''}</p>}
        {fase === 'pronto' && <p className="muted small">{tem ? 'Confira e corrija antes de colocar na nota. O áudio continua lá.' : 'Não deu para entender nenhuma fala neste áudio.'}</p>}
        {ouvindo ? (
          <p className="au-text" aria-live="polite">{texto || <span className="muted">O texto aparece aqui…</span>}</p>
        ) : (
          tem && <textarea className="input" rows={9} value={texto} aria-label="Texto da transcrição" onChange={(e) => setTexto(e.target.value)} />
        )}
        <p className="muted small">O áudio passa pelo serviço de fala do navegador (no Chrome, o do Google) para virar texto.</p>
      </div>
    </Sheet>
  );
}
