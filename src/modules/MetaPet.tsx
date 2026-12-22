/**
 * N13 Metamorfose, pacote 4: cartão do pet borboleta na Jornada (só com a edição Ativa).
 * Fase pelos marcos; presença deixa ativo, sem ela descansa (nunca triste). Regras em `src/metaPet.ts`.
 */
import { useStore } from '../store';
import { go } from '../router';
import { formatDMY, todayISO } from '../utils';
import { eggWaiting, metaPet, petLine, PHASE_LABEL, PHASES, type MetaPetPhase } from '../metaPet';
import ovo from '../assets/meta-pet-ovo.png';
import lagarta from '../assets/meta-pet-lagarta.png';
import casulo from '../assets/meta-pet-casulo.png';
import borboleta from '../assets/meta-pet-borboleta.png';
import dormindo from '../assets/meta-pet-borboleta-dormindo.png';

const ART: Record<MetaPetPhase, string> = { ovo, lagarta, casulo, borboleta };

export function MetaPetCard() {
  const { data } = useStore();
  const p = metaPet(data, todayISO());
  const waiting = eggWaiting(data);
  if (waiting !== null) {
    return (
      <button type="button" className="card jn-campcard meta-pet" onClick={() => go('eventos/passo')} aria-label="Metamorfose: o ovo espera o primeiro passo">
        <span className="meta-pet-art rest"><img alt="" src={ovo} /></span>
        <div>
          <span className="jn-boxeye" style={{ color: '#c4a7ff' }}>Metamorfose {waiting}</span>
          <strong>O ovo espera você</strong>
          <span className="muted small">Ele nasce com o seu primeiro passo, de até 5 minutos.</span>
        </div>
      </button>
    );
  }
  if (!p) return null;
  const rest = !p.active;
  const src = rest && p.phase === 'borboleta' ? dormindo : ART[p.phase];
  const idx = PHASES.indexOf(p.phase);
  return (
    <button type="button" className="card jn-campcard meta-pet" onClick={() => go('eventos')} aria-label={`Metamorfose: ${PHASE_LABEL[p.phase]}`}>
      <span className={`meta-pet-art${rest ? ' rest' : ''}`}>
        <img alt="" src={src} />
        {rest && <span className="meta-pet-z" aria-hidden="true">z z</span>}
      </span>
      <div>
        <span className="jn-boxeye" style={{ color: '#c4a7ff' }}>
          Metamorfose {p.year} · fase {idx + 1} de 4
        </span>
        <strong>{PHASE_LABEL[p.phase]}</strong>
        <span className="muted small">{petLine(p)}</span>
        {p.next && <span className="muted small">Próxima fase em {formatDMY(p.next)}</span>}
      </div>
    </button>
  );
}
