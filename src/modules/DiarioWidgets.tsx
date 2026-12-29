import { useState, type FormEvent } from 'react';
import { useStore } from '../store';
import { useLocked } from '../Cadeado';
import { MOODS, moodInfo } from '../mood';
import { entriesThisWeek, lastEntries, lastNotes, moodDays, moodSnap, moodToday, quickNote, restoreMood, tapMood, undoQuickNote } from '../diarioWidgets';
import { fromISO, nowTime, relativeDay, toISO, todayISO, uid } from '../utils';
import { Icon, notify, Sheet } from '../ui';
import { go } from '../router';
import { W, WBig, WBtns, WHead, WMeta, WRow } from '../widgetUi';
import { offerClose } from '../fecharDia';
import { FecharDia } from './FecharDia';
import { useNow } from './Rotinas';
import { MoodCard } from './Humor';
import { SaveToListMenu } from './ListWidgets';
import { entryTitle } from './Diario';
import type { MoodEntry, NoteKind } from '../types';

/**
 * E81, Diário: widgets do Início em P, M e G (catálogo https://claude.ai/artifact/FAEvNGSdtx54kGGYq5pZgf, jeito A).
 * - Humor do dia (id `humor`, era o cartão "Como você está hoje?"): os rostos num toque; marcado, "Hoje: Ótimo" e Editar; G com a semana.
 *   E90: com o Diário trancado pelo PIN, só os rostos e, marcado, "Anotado" (`LockedMood`).
 * - Meu diário (id `diario`): os últimos registros e "Nova atualização".
 * - Anotar (id `anotar`, novo, começa fora da grade): uma linha que vira Nota, item de Lista (menu "Salvar em") ou Ideia.
 * Tudo com Desfazer. Tocar fora dos botões abre o módulo.
 */
type Z = 'P' | 'M' | 'G';

const LETTERS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

// ---------- Humor do dia ----------

export function MoodWidget({ size }: { size: Z }) {
  return useLocked().includes('diario') ? <LockedMood size={size} /> : <OpenMood size={size} />;
}

/** Os 5 rostos; `on` = o marcado (trancado, nenhum aparece marcado). */
function Faces({ labels, on, onPick }: { labels: boolean; on?: MoodEntry['v']; onPick: (v: MoodEntry['v']) => void }) {
  return (
    <div className={`wd-moods${labels ? '' : ' compact'}`} role="group" aria-label="Humor de hoje">
      {MOODS.map((x) => (
        <button key={x.v} type="button" aria-label={x.label} aria-pressed={on === x.v} className={on === x.v ? 'on' : ''} onClick={() => onPick(x.v)}>
          <span aria-hidden="true">{x.emoji}</span>
          {labels && <small>{x.label}</small>}
        </button>
      ))}
    </div>
  );
}

/**
 * E90: o Diário está trancado. Dá para marcar, mas nada do que foi registrado aparece (nem no aviso do Desfazer).
 * `data` vem sem os humores: saber se já marcou hoje e a fotografia do Desfazer saem de `full`, senão ele apagaria o humor que já havia.
 */
function LockedMood({ size }: { size: Z }) {
  const { full, update } = useStore();
  const [change, setChange] = useState(false);
  useNow(); // vira o dia com o app aberto: os rostos voltam
  const today = todayISO();

  const pick = (v: MoodEntry['v']) => {
    const snap = moodSnap(full, today);
    update((d) => tapMood(d, today, v));
    setChange(false);
    notify('Anotado', 'Salvo no Humor do Diário', { action: { label: 'Desfazer', fn: () => update((d) => restoreMood(d, snap)) } });
  };

  const lock = <Icon name="lock" size={13} />;
  if (full.moods[today] && !change) {
    return (
      <W to="humor" label="Humor do dia" size={size} className="wd-moodlock">
        <WHead right={lock}>HUMOR</WHead>
        <div className="wd-noted">
          <i aria-hidden="true">
            <Icon name="check" size={size === 'G' ? 32 : size === 'M' ? 24 : 20} />
          </i>
          <div>
            <div className="wd-title">Anotado</div>
            {size !== 'P' && <WMeta>Para ver, abra o Diário com o PIN.</WMeta>}
          </div>
        </div>
        <div className="wd-btns">
          <button type="button" aria-label="Mudar o humor de hoje" onClick={() => setChange(true)}>
            Mudar
          </button>
        </div>
      </W>
    );
  }
  return (
    <W to="humor" label="Humor do dia" size={size} className="wd-moodlock">
      <WHead right={lock}>HUMOR</WHead>
      <div className="wd-title">{size === 'P' ? 'Como está?' : 'Como você está hoje?'}</div>
      {size === 'G' && <WMeta>A semana e a média aparecem depois do PIN.</WMeta>}
      <Faces labels={size !== 'P'} onPick={pick} />
    </W>
  );
}

function OpenMood({ size }: { size: Z }) {
  const { data, update } = useStore();
  const today = todayISO();
  const [edit, setEdit] = useState(false);
  const m = moodToday(data, today);
  // E79: à noite (das 20h às 4h), com o dia ainda aberto, o widget leva a Fechar o dia.
  useNow();
  const [closing, setClosing] = useState(false);
  const night = offerClose(data, today, nowTime());
  const closeSheet = closing && <FecharDia onClose={() => setClosing(false)} />;

  const pick = (v: MoodEntry['v']) => {
    const snap = moodSnap(data, today);
    update((d) => tapMood(d, today, v));
    const info = moodInfo(v);
    notify(`Hoje: ${info.label}`, 'Salvo no Humor do Diário', { action: { label: 'Desfazer', fn: () => update((d) => restoreMood(d, snap)) } });
  };

  const sheet = edit && (
    <Sheet title="Humor de hoje" onClose={() => setEdit(false)}>
      <MoodCard editOnly onDone={() => setEdit(false)} />
    </Sheet>
  );

  const week = size !== 'P' ? moodDays(data, today) : null;
  const weekRow = week && (
    <div className="wd-moodweek" role="img" aria-label={week.days.map((x) => `${x.day.slice(8, 10)}/${x.day.slice(5, 7)}: ${x.v ? moodInfo(x.v).label : 'sem registro'}`).join(', ')}>
      {week.days.map((x) => (
        <span key={x.day} className={x.day === today ? 'today' : ''}>
          <b aria-hidden="true">{x.v ? moodInfo(x.v).emoji : '·'}</b>
          <small>{LETTERS[fromISO(x.day).getDay()]}</small>
        </span>
      ))}
    </div>
  );
  const avg = size === 'G' && week?.avg != null ? `média ${week.avg.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}` : undefined;

  if (!m) {
    return (
      <W to="humor" label="Humor do dia" size={size}>
        <WHead
          right={
            night ? (
              <button type="button" className="wd-headbtn" aria-label="Fechar o dia" onClick={() => setClosing(true)}>
                <Icon name="moon" size={13} />{size !== 'P' && ' Fechar o dia'}
              </button>
            ) : (
              avg
            )
          }
        >
          HUMOR
        </WHead>
        <div className="wd-title">{size === 'P' ? 'Como está?' : 'Como você está hoje?'}</div>
        <Faces labels={size !== 'P'} on={data.moods[today]?.v} onPick={pick} />
        {size === 'G' && weekRow}
        {closeSheet}
      </W>
    );
  }

  // Editar pequeno no canto de cima; no lugar do botão grande fica a semana (16/12).
  const editBtn = (
    <button type="button" className="wd-headbtn" aria-label="Editar humor" onClick={() => setEdit(true)}>
      <Icon name="edit" size={13} />{size !== 'P' && ' Editar'}
    </button>
  );
  const closeBtn = night && (
    <div className="wd-btns">
      <button type="button" className="soft" onClick={() => setClosing(true)}>
        Fechar o dia
      </button>
    </div>
  );
  const detail = m.tags.length ? m.tags.join(' · ') : m.noted ? 'anotado no Diário' : 'Sem detalhes';

  if (size === 'P') {
    return (
      <W to="humor" label="Humor do dia" size="P">
        <WHead right={editBtn}>HUMOR</WHead>
        <div className="wd-moodnow">
          <span aria-hidden="true">{m.emoji}</span>
        </div>
        {closeBtn || <WMeta>Hoje: {m.label}</WMeta>}
        {sheet}
        {closeSheet}
      </W>
    );
  }

  return (
    <W to="humor" label="Humor do dia" size={size}>
      <WHead right={editBtn}>HUMOR DO DIA</WHead>
      <div className="wd-ringrow">
        <span className="wd-moodnow" aria-hidden="true">
          {m.emoji}
        </span>
        <span style={{ minWidth: 0 }}>
          <WBig>Hoje: {m.label}</WBig>
          <WMeta>{detail}</WMeta>
          {size === 'G' && avg && <WMeta>{avg} na semana</WMeta>}
        </span>
      </div>
      {(size === 'G' || !night) && weekRow}
      {closeBtn}
      {sheet}
      {closeSheet}
    </W>
  );
}

// ---------- Meu diário ----------

export function JournalWidget({ size }: { size: Z }) {
  const { data } = useStore();
  const today = todayISO();
  const list = lastEntries(data, size === 'G' ? 4 : size === 'M' ? 2 : 1);
  const week = entriesThisWeek(data, today);
  const when = (iso: string) => relativeDay(toISO(new Date(iso))).toLowerCase();
  const btns = [{ label: size === 'P' ? 'Nova' : 'Nova atualização', onClick: () => go('diario/nova') }];
  const right = week ? `${week} em 7 dias` : undefined;

  if (!list.length) {
    return (
      <W to="diario" label="Meu diário" size={size}>
        <WHead>MEU DIÁRIO</WHead>
        <div className="wd-title">Nada escrito ainda</div>
        <WMeta>Um acontecimento ou pensamento</WMeta>
        <WBtns items={btns} />
      </W>
    );
  }

  if (size === 'P') {
    const e = list[0];
    return (
      <W to="diario" label="Meu diário" size="P">
        <WHead>DIÁRIO</WHead>
        <div className="wd-title">{entryTitle(e)}</div>
        <WMeta>{when(e.createdAt)}</WMeta>
        <WBtns items={btns} />
      </W>
    );
  }

  return (
    <W to="diario" label="Meu diário" size={size}>
      <WHead right={right}>MEU DIÁRIO</WHead>
      <div className="wd-list">
        {list.map((e) => (
          <WRow key={e.id} detail={when(e.createdAt)}>
            {entryTitle(e)}
          </WRow>
        ))}
      </div>
      <WBtns items={btns} />
    </W>
  );
}

// ---------- Anotar ----------

export function QuickNoteWidget({ size }: { size: Z }) {
  const { data, update } = useStore();
  const [text, setText] = useState('');
  /** Botão Lista, com o menu "Salvar em" aberto nele. */
  const [toList, setToList] = useState<HTMLElement | null>(null);

  const save = (kind: NoteKind) => {
    const t = text.trim();
    if (!t) return;
    const id = uid();
    update((d) => quickNote(d, t, kind, id, new Date().toISOString()));
    setText('');
    notify(kind === 'ideia' ? 'Ideia anotada' : 'Nota salva', t, { action: { label: 'Desfazer', fn: () => update((d) => undoQuickNote(d, id)) } });
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    save('nota');
  };

  const recent = size === 'G' ? lastNotes(data, 3) : [];
  return (
    <W to="arquivo" label="Anotar" size={size}>
      <WHead>ANOTAR</WHead>
      <form className="wd-quick" onSubmit={submit}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={size === 'P' ? 'Anotar…' : 'Uma linha, do jeito que vier…'} aria-label="Anotar" autoComplete="off" enterKeyHint="done" />
      </form>
      {recent.length > 0 && (
        <div className="wd-list">
          {recent.map((n) => (
            <WRow key={n.id} detail={n.kind === 'ideia' ? 'ideia' : 'nota'}>
              {n.title.trim() || n.content.trim().split('\n')[0] || 'Sem título'}
            </WRow>
          ))}
        </div>
      )}
      <div className="wd-btnwrap">
        <WBtns
          items={[
            { label: 'Nota', onClick: () => save('nota') },
            { label: 'Lista', onClick: (e) => text.trim() && setToList(e.currentTarget) },
            { label: 'Ideia', onClick: () => save('ideia') },
          ]}
        />
      </div>
      {toList && <SaveToListMenu anchor={toList} text={text} onDone={() => (setText(''), setToList(null))} onClose={() => setToList(null)} />}
    </W>
  );
}
