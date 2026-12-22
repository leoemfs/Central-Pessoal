/**
 * N21C: trava de sobrecarga. Medidor da carga (Eventos › Em andamento) e a janela "Pause algo antes".
 * `useCargaGuard` confere a mudança antes de salvar: se passa do limite, abre a janela com o que dá para pausar.
 * Regras em `src/carga.ts`.
 */
import { useState, type ReactNode } from 'react';
import { useStore } from '../store';
import { notify, Progress, Sheet } from '../ui';
import { todayISO } from '../utils';
import { carga, CARGA_LIMIT, cargaItems, overload, overloadText, pauseCarga, type CargaItem, type CargaKind } from '../carga';
import type { AppData } from '../types';

const GROUP: Record<CargaKind, string> = { evento: 'Eventos', rotina: 'Rotinas', desafio: 'Desafios', habito: 'Hábitos' };
const tone = (n: number) => (n > CARGA_LIMIT ? 'red' : n >= CARGA_LIMIT - 1 ? 'orange' : 'green');

/** Medidor "Carga 7 de 10"; tocar abre a lista. */
export function CargaCard() {
  const { data } = useStore();
  const [open, setOpen] = useState(false);
  const n = carga(data, todayISO());
  return (
    <>
      <button type="button" className="card carga-card" onClick={() => setOpen(true)} aria-label={`Carga ${n} de ${CARGA_LIMIT}. Ver o que ocupa`}>
        <span className="carga-top">
          <strong>Carga</strong>
          <span className={`carga-num ${tone(n)}`}>{n} de {CARGA_LIMIT}</span>
        </span>
        <Progress pct={(n / CARGA_LIMIT) * 100} tone={tone(n)} />
        <span className="muted small">{n > CARGA_LIMIT ? 'Acima do limite: pause algo antes de pôr mais.' : n === CARGA_LIMIT ? 'No limite: para pôr mais, pause algo antes.' : `Cabe${CARGA_LIMIT - n === 1 ? '' : 'm'} mais ${CARGA_LIMIT - n}.`}</span>
      </button>
      {open && <CargaSheet onClose={() => setOpen(false)} />}
    </>
  );
}

/** Lista do que ocupa a carga, com Pausar. Com `blocked` (pontos que a mudança soma), abre como a trava ("Pause algo antes"). */
export function CargaSheet({ blocked, onClose }: { blocked?: number; onClose: () => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const items = cargaItems(data, today);
  const n = items.length;
  const pause = (i: CargaItem) => {
    update((d) => pauseCarga(d, i, today));
    notify(`${i.name} pausado`, i.kind === 'evento' ? 'Os hábitos e a rotina dele pausam junto. Nada se perde.' : 'Volta quando você retomar. Nada se perde.');
  };
  const groups = (Object.keys(GROUP) as CargaKind[]).map((k) => [k, items.filter((i) => i.kind === k)] as const).filter(([, l]) => l.length);
  return (
    <Sheet title={blocked ? 'Pause algo antes' : 'Carga'} badge={`${n} de ${CARGA_LIMIT}`} onClose={onClose}>
      {blocked ? (
        <p style={{ margin: 0 }}><strong>{n + blocked <= CARGA_LIMIT ? 'Pronto, agora cabe. Feche e tente de novo.' : overloadText(n + blocked)}</strong></p>
      ) : null}
      <p className="muted small">Cada hábito, rotina, desafio aberto e evento ativo vale 1 ponto. Sono e água são a base e não contam. Acima de {CARGA_LIMIT}, o app não deixa pôr mais.</p>
      {groups.length === 0 && <p className="muted small">Nada ativo agora.</p>}
      {groups.map(([k, list]) => (
        <div key={k} className="carga-group">
          <span className="field-label">{GROUP[k]} · {list.length}</span>
          <ul className="carga-list">
            {list.map((i) => (
              <li key={i.id}>
                <span>
                  <strong>{i.name}</strong>
                  <span className="muted small">{i.note}</span>
                </span>
                {i.canPause ? (
                  <button type="button" className="btn ghost small" onClick={() => pause(i)}>Pausar</button>
                ) : i.kind === 'rotina' ? (
                  <a className="btn ghost small" href="#/rotinas/modelos" onClick={onClose}>Abrir</a>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Sheet>
  );
}

/**
 * Confere a mudança antes de salvar. `guard(fn)` devolve true se salvou; false se travou (abre "Pause algo antes").
 * Ponha `sheet` na tela.
 */
export function useCargaGuard(): { guard: (fn: (d: AppData) => AppData) => boolean; sheet: ReactNode } {
  const { data, update } = useStore();
  const [blocked, setBlocked] = useState<number | null>(null);
  const guard = (fn: (d: AppData) => AppData) => {
    const n = overload(data, fn(data), todayISO());
    if (n !== null) {
      setBlocked(n - carga(data, todayISO()));
      return false;
    }
    update(fn);
    return true;
  };
  return { guard, sheet: blocked !== null ? <CargaSheet blocked={blocked} onClose={() => setBlocked(null)} /> : null };
}
