/**
 * N14 (parte 2): janela "Tornar lembrete" de um toque do dia (texto, repetir, horários e Google Agenda).
 * Abre pelo sino, por Configurações › Notificações e pela Agenda › Próximos. Regras em `toques.ts`.
 */
import { useState } from 'react';
import { useStore } from './store';
import { go } from './router';
import { Icon, notify, Sheet, Toggle } from './ui';
import { activeReminder, cleanTimes, draftReminder, EVERY_DAY, nextReminderTime, REMIND_MAX_TEXT, REMIND_MAX_TIMES, reminderLabel, repeatLabel, setReminder, TOQUES, WORK_DAYS } from './toques';
import type { ToqueId, ToqueReminder } from './types';
import { todayISO, WEEKDAYS } from './utils';

type Repeat = 'hoje' | 'todo' | 'uteis' | 'dias';
const REPEAT: [Repeat, string][] = [['hoje', 'Só hoje'], ['todo', 'Todo dia'], ['uteis', 'Dias úteis'], ['dias', 'Escolher dias']];
/** Segunda primeiro (0 = domingo). */
const WEEK = [1, 2, 3, 4, 5, 6, 0];

const repeatOf = (r: ToqueReminder): Repeat => (r.date ? 'hoje' : repeatLabel(r) === 'Todo dia' ? 'todo' : repeatLabel(r) === 'Dias úteis' ? 'uteis' : 'dias');
const nowHM = () => new Date().toTimeString().slice(0, 5);

export function LembreteSheet({ id, onClose, onLeave }: { id: ToqueId; onClose: () => void; onLeave?: () => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const [saved] = useState(() => activeReminder(data.settings.notices.toques, id, today));
  const [start] = useState(() => saved ?? draftReminder(data, id));
  const [text, setText] = useState(start.text);
  const [repeat, setRepeat] = useState<Repeat>(repeatOf(start));
  const [days, setDays] = useState<number[]>(start.days.length ? start.days : [new Date().getDay()]);
  const [times, setTimes] = useState<string[]>(start.times);
  const [google, setGoogle] = useState(start.google);
  const googleOn = data.settings.googleCalendar.on;

  const clean = cleanTimes(times);
  const problem = !text.trim()
    ? 'Escreva o texto do lembrete.'
    : !clean.length
      ? 'Ponha pelo menos um horário.'
      : repeat === 'dias' && !days.length
        ? 'Escolha pelo menos um dia.'
        : repeat === 'hoje' && clean.every((t) => t <= nowHM())
          ? 'Esse horário já passou hoje. Mude o horário ou a repetição.'
          : '';

  function commit(remind: ToqueReminder | null) {
    const before = data.settings.notices.toques.items[id];
    const undo = () =>
      update((d) => {
        const toques = d.settings.notices.toques;
        return { ...d, settings: { ...d.settings, notices: { ...d.settings.notices, toques: { ...toques, items: { ...toques.items, [id]: before } } } } };
      });
    update((d) => setReminder(d, id, remind));
    notify(remind ? '🔔 Lembrete salvo' : 'Lembrete tirado', remind ? reminderLabel(remind) : 'Volta a ser só um toque do dia.', { action: { label: 'Desfazer', fn: undo } });
    onClose();
  }
  function save() {
    if (problem) return;
    commit({ text: text.trim(), date: repeat === 'hoje' ? today : null, days: repeat === 'hoje' ? [] : repeat === 'todo' ? EVERY_DAY : repeat === 'uteis' ? WORK_DAYS : [...days].sort(), times: clean, google });
  }
  function openGoogle() {
    onClose();
    onLeave?.();
    // Espera as janelas fecharem (elas tiram a própria entrada do histórico) antes de mudar de tela.
    window.setTimeout(() => go('ajustes/conta'), 280);
  }

  return (
    <Sheet
      title={saved ? 'Editar lembrete' : 'Tornar lembrete'}
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" onClick={save} disabled={!!problem}>
          Salvar lembrete
        </button>
      }
    >
      <p className="muted small lt-from">Toque: {TOQUES.find((t) => t.id === id)?.label}</p>
      <label className="field">
        <span>Texto do lembrete</span>
        <input className="input" value={text} maxLength={REMIND_MAX_TEXT} onChange={(e) => setText(e.target.value)} />
      </label>
      <div className="field">
        <span>Repetir</span>
        <div className="chips wrap" role="radiogroup" aria-label="Repetir">
          {REPEAT.map(([v, label]) => (
            <button key={v} type="button" role="radio" aria-checked={repeat === v} className={`chip-btn${repeat === v ? ' on' : ''}`} onClick={() => setRepeat(v)}>
              {label}
            </button>
          ))}
        </div>
        {repeat === 'dias' && (
          <div className="chips wrap lt-days" role="group" aria-label="Dias da semana">
            {WEEK.map((x) => (
              <button key={x} type="button" aria-pressed={days.includes(x)} className={`chip-btn${days.includes(x) ? ' on' : ''}`} onClick={() => setDays(days.includes(x) ? days.filter((y) => y !== x) : [...days, x])}>
                {WEEKDAYS[x]}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="field">
        <span>Horários</span>
        <div className="nf-times">
          {times.map((t, i) => (
            <span key={i} className="nf-more">
              <input type="time" className="nf-time" value={t} aria-label={`Horário ${i + 1}`} onChange={(e) => e.target.value && setTimes(times.map((x, j) => (j === i ? e.target.value : x)))} />
              {times.length > 1 && (
                <button type="button" className="nf-x" aria-label={`Tirar o horário ${t}`} onClick={() => setTimes(times.filter((_, j) => j !== i))}>
                  <Icon name="x" size={14} />
                </button>
              )}
            </span>
          ))}
          {times.length < REMIND_MAX_TIMES && (
            <button type="button" className="nf-add" onClick={() => setTimes([...times, nextReminderTime(times)])}>
              + horário
            </button>
          )}
        </div>
      </div>
      <div className="toggle-row">
        <div>
          <strong>Avisar pelo Google Agenda</strong>
          <span className="muted small">{googleOn ? 'O celular avisa pelo app Google Agenda, mesmo com este app fechado.' : 'O Google Agenda está desligado: por enquanto, o lembrete aparece só no sino.'}</span>
        </div>
        {googleOn && <Toggle checked={google} onChange={setGoogle} label="Avisar pelo Google Agenda" />}
      </div>
      {!googleOn && (
        <button type="button" className="btn block" onClick={openGoogle}>
          <Icon name="calendar" size={18} /> Ligar o Google Agenda
        </button>
      )}
      <p className={`small lt-note${problem ? ' warn' : ' muted'}`} role="status">
        {problem || 'Aparece em Agenda › Próximos. O que você já fez no dia não é lembrado.'}
      </p>
      {saved && (
        <button type="button" className="btn ghost block" onClick={() => commit(null)}>
          Tirar lembrete
        </button>
      )}
    </Sheet>
  );
}
