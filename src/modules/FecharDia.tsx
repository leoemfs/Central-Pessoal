import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../store';
import { useLocked } from '../Cadeado';
import { hideLocked } from '../trancados';
import { closeDay, closingDay, dayClosed, dayFacts, gratitudeOn, reviewToDo } from '../fecharDia';
import { dailyPrompt } from '../journal';
import { applyAutoTags, moodInfo, moodText, onlyInJournal } from '../mood';
import { go } from '../router';
import { formatDate, nowTime, todayISO } from '../utils';
import { Icon, notify, Segmented, Sheet, type IconName } from '../ui';
import { MoodFaces, MoodTagsField, NotedInJournal } from './Humor';

/** Os dados sem os módulos trancados com o PIN (o Diário aberto não pode mostrar gastos ou sono trancados). */
export function useVisible() {
  const { data } = useStore();
  const locked = useLocked();
  return useMemo(() => hideLocked(data, locked), [data, locked]);
}

/** "Seu dia" (I8): o dia em números que o app já tem. Sem nada registrado, não aparece. */
export function DayFacts({ day }: { day: string }) {
  const data = useVisible();
  const facts = dayFacts(data, day);
  if (!facts.length) return null;
  return (
    <div className="fd-box">
      <h3>Seu dia</h3>
      <div className="fd-day">
        {facts.map((f) => (
          <span key={f.id}>
            <Icon name={f.icon as IconName} size={17} /> {f.text}
          </span>
        ))}
      </div>
    </div>
  );
}

const HINTS = ['Ex.: o café da manhã com calma', 'Ex.: terminei aquela tarefa', 'Ex.: conversei com alguém querido'];

/**
 * E79: Fechar o dia. Humor, uma linha (ou Três coisas boas) e o resumo pronto, numa folha só.
 * O rosto e as fichas gravam ao tocar, como no Humor; o texto, ao fechar o dia.
 */
export function FecharDia({ onClose }: { onClose: () => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  // Aberta antes da meia-noite, a folha continua no mesmo dia.
  const [day] = useState(() => closingDay(today, nowTime()));
  const m = data.moods[day];
  const [mode, setMode] = useState<'texto' | 'boas'>('texto');
  const [text, setText] = useState(() => moodText(data, day));
  const [good, setGood] = useState(['', '', '']);
  const [error, setError] = useState('');
  const rich = onlyInJournal(data, day);
  const saved = gratitudeOn(data, day);
  const week = reviewToDo(data, day);
  const again = dayClosed(data, day);
  // Noite ou treino que chegou de outro aparelho: as fichas se acertam ao abrir.
  useEffect(() => update((d) => applyAutoTags(d, day)), [update, day]);

  function close(then?: string) {
    if (!m) return setError('Escolha um rosto: como foi o dia?');
    const wrote = (!rich && text.trim() !== moodText(data, day).trim()) || good.some((g) => g.trim());
    update(closeDay({ day, today: todayISO(), text: rich ? null : text, good, now: new Date().toISOString() }));
    const info = moodInfo(m.v);
    notify(again ? 'Dia atualizado' : 'Dia fechado', `${info.emoji} ${info.label}${wrote ? ' · salvo no Diário' : ''}`);
    onClose();
    if (then) go(then);
  }

  return (
    <Sheet
      title="Fechar o dia"
      badge={<span className="muted small">{day === today ? '' : 'ontem, '}{formatDate(day, { weekday: 'short', day: '2-digit', month: '2-digit' })}</span>}
      onClose={onClose}
      footer={
        <>
          {error && !m && <p className="form-error">{error}</p>}
          <button type="button" className="btn primary block" onClick={() => close()}>
            {again ? 'Salvar' : 'Fechar o dia'}
          </button>
          {week && (
            <button type="button" className="btn soft block" onClick={() => close(`objetivos/revisoes/${week}`)}>
              <span className="green">Fechar e fazer a Revisão da semana</span>
            </button>
          )}
        </>
      }
    >
      <div className="field">
        <span className="field-label">Como foi o dia?</span>
        <MoodFaces day={day} value={m?.v ?? null} />
      </div>
      {m && <MoodTagsField day={day} />}
      <div className="field">
        <span className="field-label">
          Quer escrever? <span className="muted">(opcional)</span>
        </span>
        <Segmented label="O que escrever" value={mode} onChange={setMode} options={[{ value: 'texto', label: 'Escrever' }, { value: 'boas', label: 'Três coisas boas' }]} />
        {mode === 'texto' ? (
          rich ? (
            <NotedInJournal day={day} />
          ) : (
            <textarea className="input" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={dailyPrompt(day, 0)} aria-label="Sobre o seu dia" />
          )
        ) : saved ? (
          <p className="fd-noted">Já estão no Diário: {saved.summary || saved.content}</p>
        ) : (
          <div className="stack-sm">
            {HINTS.map((ph, i) => (
              <input key={i} className="input" value={good[i]} placeholder={ph} aria-label={`Coisa boa ${i + 1}`} onChange={(e) => setGood(good.map((g, j) => (j === i ? e.target.value : g)))} />
            ))}
          </div>
        )}
      </div>
      <DayFacts day={day} />
    </Sheet>
  );
}
