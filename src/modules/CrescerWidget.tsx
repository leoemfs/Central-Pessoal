import { readMinutes, readToday, temaLabel, textOfDay } from '../crescer';
import { go } from '../router';
import { useStore } from '../store';
import { todayISO } from '../utils';
import { W, WBtns, WHead, WMeta } from '../widgetUi';

/** N20C: widget Leitura do dia (o texto do dia do Crescer) em P, M e G. Só mostra; tocar abre o texto. */
export function TodayTextWidget({ size }: { size: 'P' | 'M' | 'G' }) {
  const { data } = useStore();
  const today = todayISO();
  const t = textOfDay(today);
  const to = `leituras/${t.id}`;
  const read = readToday(data.crescer, today);
  const state = read ? 'Lido' : `${readMinutes(t)} min`;
  return (
    <W to={to} label="Leitura do dia" size={size} className="wd-today">
      <WHead right={size === 'P' ? undefined : state}>{size === 'P' ? 'LEITURA DO DIA' : `LEITURA DO DIA · ${temaLabel(t.tema).toUpperCase()}`}</WHead>
      <div className="wd-title">{t.titulo}</div>
      {size === 'P' ? <WMeta>{read ? 'Lido' : temaLabel(t.tema)}</WMeta> : <p className="wd-lead">{t.abertura}</p>}
      {size === 'G' && (
        <>
          <p className="wd-do">
            <strong>Para fazer hoje</strong>
            {t.hoje}
          </p>
          <WBtns items={[{ label: read ? 'Ler de novo' : 'Ler tudo', onClick: () => go(to) }]} />
        </>
      )}
    </W>
  );
}
