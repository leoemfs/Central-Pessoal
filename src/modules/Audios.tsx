/** M56.1: os áudios de uma página de notebook, num cartão próprio. */
import { useState } from 'react';
import { guardarAudio, Gravador } from '../Gravador';
import { Player } from '../Player';
import type { AudioRef } from '../types';
import { ask, IconButton, notify } from '../ui';

/** Pergunta antes de tirar um áudio guardado. */
export const tirarAudio = (a: AudioRef) => ask(`Tirar "${a.name}"?`, { text: 'O áudio é apagado deste aparelho e do seu Google Drive.', yes: 'Tirar' });

type Change = (fn: (list: AudioRef[]) => AudioRef[], log: string) => void;

/** Cartão na página do notebook, igual ao dos arquivos. */
export function AudiosCard({ audios, onChange }: { audios: AudioRef[]; onChange: Change }) {
  const [gravar, setGravar] = useState(false);
  return (
    <section className="card">
      <div className="card-head">
        <h2>Áudios desta página</h2>
        <button type="button" className="link" onClick={() => setGravar(true)}>
          Gravar
        </button>
      </div>
      {audios.length ? (
        <ul className="audios">
          {audios.map((a) => (
            <li key={a.id}>
              <div className="audio-nome">
                <b>{a.name}</b>
                <IconButton icon="x" label={`Tirar ${a.name}`} onClick={async () => (await tirarAudio(a)) && onChange((l) => l.filter((x) => x.id !== a.id), `Áudio tirado: ${a.name}`)} />
              </div>
              <Player audio={a} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted small" style={{ margin: 0 }}>
          Explique esta página com as suas palavras, como se ensinasse alguém, e ouça depois.
        </p>
      )}
      {gravar && (
        <Gravador
          title="Áudio da página"
          onClose={() => setGravar(false)}
          onSave={async (g) => {
            if (!(await guardarAudio(g))) return false;
            onChange((l) => [...l, g.ref], `Áudio gravado: ${g.ref.name}`);
            setGravar(false);
            notify('Áudio guardado');
            return true;
          }}
        />
      )}
    </section>
  );
}
