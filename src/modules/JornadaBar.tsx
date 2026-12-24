/**
 * N2.11: barra própria do jogo, em pixel art, no lugar da barra do app dentro da Jornada.
 * Puxar a barra para cima continua abrindo o menu do app (PullToMais, em App.tsx).
 * O que ainda não existe (Codex, Campanha) aparece apagado, com cadeado.
 */
import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../store';
import { journeyStats } from '../journey';
import { todayISO } from '../utils';
import { notify } from '../ui';
import { pendingChests } from '../jornada/rules';
import { GAME_TABS, type JourneyTab } from '../jornada/tabs';

/** Os desenhos chegam junto com a Jornada: a barra faz parte do app inicial, que fica leve sem eles. */
type Kit = typeof import('../jornada/imagens');
let kit: Kit | null = null;
function useKit(): Kit | null {
  const [k, setK] = useState(kit);
  useEffect(() => {
    if (!k) void import('../jornada/imagens').then((m) => setK((kit = m)));
  }, [k]);
  return k;
}

export function GameBarItems({ current }: { current: JourneyTab }) {
  const { data } = useStore();
  const today = todayISO();
  const pet = data.journey.equipped.pet;
  const petStyle = pet ? data.journey.petStyle[pet] : undefined;
  // O ícone do Pet é o rosto do seu pet, com a pelagem escolhida.
  const k = useKit();
  const face = useMemo(() => k?.petFace(pet ?? 'gato', petStyle), [k, pet, petStyle]);
  const chests = pendingChests(data, data.journey, today, journeyStats(data, today).level).length;
  // Barra encolhida (ao rolar): fica só a fileira da tela atual, sem os nomes.
  const activeRow = GAME_TABS.findIndex((t) => !t.locked && t.id === current) >= 5 ? 2 : 1;
  return (
    <>
      {GAME_TABS.map((t, idx) => {
        const active = !t.locked && t.id === current;
        const label = t.locked ? `${t.label} (em breve)` : t.id === 'baus' && chests ? `${t.label}: ${chests} esperando` : t.label;
        return [
          idx === 5 ? <span key="sep" className="jn-gsep" aria-hidden="true" /> : null,
          <a
            key={t.id}
            href={`#/${t.to}`}
            data-nav="switch"
            className={`jn-gtab${active ? ' active' : ''}${t.locked ? ' locked' : ''}${(idx >= 5 ? 2 : 1) === activeRow ? ' jn-rowon' : ''}`}
            aria-label={label}
            aria-current={active ? 'page' : undefined}
            aria-disabled={t.locked ? true : undefined}
            onClick={(e) => {
              if (!t.locked) return;
              e.preventDefault();
              notify(`${t.label}: em breve`, t.locked);
            }}
          >
            <span className="jn-gicon">
              <img alt="" src={t.id === 'pet' ? face : k?.navIcon(t.id)} />
              {t.locked && <img className="jn-glock" alt="" src={k?.LOCK_ICON} />}
              {t.id === 'baus' && chests > 0 && <b className="jn-gbadge">{chests}</b>}
            </span>
            <span className="jn-glabel">{t.label}</span>
          </a>,
        ];
      })}
    </>
  );
}
