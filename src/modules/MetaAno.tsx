/**
 * N13.2 (pacote B): a nova versão durante o ano, na casa do evento. Regras em `src/metaAno.ts`.
 * Hábitos que pararam (Recomeçar menor · Pausar · Deixar ir), retomadas e votos "Eu sou alguém que…".
 */
import { useStore } from '../store';
import { Icon, notify } from '../ui';
import { todayISO } from '../utils';
import { archiveHabit, pauseHabit, resumeHabit } from '../habits';
import { comebackList, comebacks, comebackText, MAX_STOPPED, phraseVotes, restartSmaller, stoppedHabits, toggleVote, undoRestart, type StoppedHabit } from '../metaAno';
import type { Metamorfose } from '../types';

export function MetaYear({ ed }: { ed: Metamorfose }) {
  const { data, update } = useStore();
  const today = todayISO();
  const stopped = stoppedHabits(data, ed, today).slice(0, MAX_STOPPED);
  const back = comebacks(data, ed, today);
  const votes = phraseVotes(data, ed, today);

  const restart = (s: StoppedHabit) => {
    const old = data.habits.find((h) => h.id === s.id);
    if (!old) return;
    update((d) => restartSmaller(d, ed.id, s.id, today));
    notify('Bom recomeço', `Agora é: ${s.smaller}.`, { action: { label: 'Desfazer', fn: () => update((d) => undoRestart(d, ed.id, old, today)) } });
  };
  const pause = (s: StoppedHabit) => {
    update(pauseHabit(s.id, today, null));
    notify(`${s.name} em pausa`, 'Volta quando você quiser, em Corpo e mente › Hábitos.', { action: { label: 'Desfazer', fn: () => update(resumeHabit(s.id, today)) } });
  };
  const letGo = (s: StoppedHabit) => {
    update(archiveHabit(s.id, today));
    notify(`${s.name} arquivado`, 'O histórico fica guardado.', { action: { label: 'Desfazer', fn: () => update(archiveHabit(s.id, null)) } });
  };

  return (
    <>
      {stopped.map((s) => (
        <section key={s.id} className="card meta-lost" aria-label={`${s.name}: recomeçar`}>
          <strong>{s.name} {s.tried ? `parou há ${s.days} dias` : `ainda não começou (${s.days} dias)`}</strong>
          <span className="muted small">Acontece. Quer recomeçar menor? O que vale é voltar.</span>
          <span className="small meta-lost-new">Volta menor: {s.smaller}</span>
          <div className="btn-row">
            <button type="button" className="btn primary small" onClick={() => restart(s)}>Recomeçar menor</button>
            <button type="button" className="btn small" onClick={() => pause(s)}>Pausar</button>
            <button type="button" className="btn ghost small" onClick={() => letGo(s)}>Deixar ir</button>
          </div>
        </section>
      ))}
      {back.total > 0 && (
        <section className="card meta-back">
          <span className="meta-back-n">{back.total}</span>
          <strong>{comebackText(back.total)}</strong>
          <span className="muted small">{comebackList(back)}</span>
        </section>
      )}
      {votes.length > 0 && (
        <section className="card meta-diag">
          <h2>Eu sou alguém que…</h2>
          <ul className="meta-votes">
            {votes.map((v) => (
              <li key={v.phrase}>
                <button type="button" className={`meta-vote${v.today ? ' on' : ''}`} aria-pressed={!!v.today} disabled={v.today === 'auto'} onClick={() => update((d) => toggleVote(d, ed.id, v.phrase, today))}>
                  <span className="meta-first-check" aria-hidden="true">{v.today && <Icon name="check" size={18} />}</span>
                  <span className="row-body">
                    <strong>…{v.phrase}</strong>
                    <span className="muted small">Conta: {v.hint}</span>
                  </span>
                  <span className="meta-vote-n">{v.days} {v.days === 1 ? 'dia' : 'dias'}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="muted small">Cada dia é um voto na nova versão. Ninguém precisa de todos. Viveu isso hoje e o app não viu? Toque na frase.</p>
        </section>
      )}
    </>
  );
}
