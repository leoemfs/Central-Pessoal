import { useLayoutEffect, useMemo, useRef } from 'react';
import { useStore } from '../store';
import { finishTopic, focusWeek, hoursLabel, restoreCycle, studyNowList } from '../estudosWidgets';
import { reviewsToday } from '../revisar';
import { fromISO, todayISO } from '../utils';
import { notify } from '../ui';
import { go } from '../router';
import { W, WBtns, WHead, WMeta, WRow, WSmallBtn } from '../widgetUi';

/**
 * E81, Estudos: widget "Estudando agora" (id `estudos`) em P, M e G (catálogo https://claude.ai/artifact/FAEvNGSdtx54kGGYq5pZgf, jeito A).
 * O tópico de agora do ciclo mais recente, com **Continuar** (abre o ciclo) e **✓ Concluí** (conclui o tópico no ciclo, com Desfazer).
 * G: mais um ciclo e as horas de foco da semana (16/12, Leonardo). Tocar fora dos botões abre Estudos.
 * M72b: virou **Estudos hoje**: o próximo tópico + "n revisões para hoje", com o botão **Revisar** no lugar do ✓ Concluí
 * quando há revisões (o ✓ pequeno do P continua).
 */
type Z = 'P' | 'M' | 'G';

const LETTERS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

/** C51: marca o cartão (`data-aperto`) quando falta altura; o CSS cede o nome do ciclo em vez de cortar o título. */
function useAperto() {
  const titulo = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const wd = titulo.current?.closest<HTMLElement>('.wd');
    if (!wd) return;
    const ver = () => {
      delete wd.dataset.aperto;
      if (wd.scrollHeight > wd.clientHeight + 1) wd.dataset.aperto = '';
    };
    ver();
    const olho = new ResizeObserver(ver);
    olho.observe(wd);
    return () => olho.disconnect();
  });
  return titulo;
}

export function StudyNowWidget({ size }: { size: Z }) {
  const { data, update } = useStore();
  const titulo = useAperto();
  const today = todayISO();
  const list = useMemo(() => studyNowList(data.study, 2), [data.study]);
  const week = useMemo(() => (size === 'G' ? focusWeek(data.study.focus, today) : null), [size, data.study.focus, today]);
  const now = list[0];
  const revs = useMemo(() => reviewsToday(data.study, today), [data.study, today]);
  const revLabel = `${revs} ${revs === 1 ? 'revisão' : 'revisões'} para hoje`;
  // C55: no P, o número já está na linha de cima ("8 para revisar").
  const revBtn = { label: size === 'P' && now ? 'Revisar' : `Revisar (${revs})`, aria: `Revisar (${revs})`, onClick: () => go('revisar') };

  const done = () => {
    if (!now?.topicId) return;
    const snap = now.cycle;
    update((d) => ({ ...d, study: finishTopic(d.study, snap.id, now.topicId!, today) }));
    notify('Tópico concluído', now.topic ?? snap.name, { action: { label: 'Desfazer', fn: () => update((d) => ({ ...d, study: restoreCycle(d.study, snap) })) } });
  };

  const top = week ? Math.max(1, ...week.days.map((x) => x.minutes)) : 1;
  const hours = week && (
    <>
      <WMeta>{week.total ? `${hoursLabel(week.total)} de foco na semana` : 'Nenhum foco na semana ainda'}</WMeta>
      <div className="wd-cols" role="img" aria-label={week.days.map((x) => `${x.day.slice(8, 10)}/${x.day.slice(5, 7)}: ${hoursLabel(x.minutes)}`).join(', ')}>
        {week.days.map((x) => (
          <span key={x.day}>
            {x.minutes > 0 && <i style={{ height: `${Math.round((x.minutes / top) * 100)}%` }} />}
            <small className={x.day === today ? 'today' : ''}>{LETTERS[fromISO(x.day).getDay()]}</small>
          </span>
        ))}
      </div>
    </>
  );

  if (!now) {
    return (
      <W to="estudos" label="Estudos hoje" size={size}>
        <WHead>{size === 'P' ? 'ESTUDOS' : 'ESTUDOS HOJE'}</WHead>
        <div className="wd-title">{revs ? revLabel : 'Nenhum ciclo em andamento'}</div>
        {size !== 'P' && <WMeta>{revs ? 'Nenhum ciclo em andamento.' : 'Escolha uma trilha e comece um ciclo.'}</WMeta>}
        {hours}
        <WBtns items={revs ? [revBtn] : [{ label: 'Começar', onClick: () => go('ciclos') }]} />
      </W>
    );
  }

  const btns = [
    { label: size === 'P' && revs ? 'Abrir' : 'Continuar', aria: 'Continuar', onClick: () => go(`ciclos/${now.cycle.id}`) },
    ...(revs ? [revBtn] : now.topicId && size !== 'P' ? [{ label: '✓ Concluí', onClick: done }] : []),
  ];
  const bar = (
    <span className="wd-bar" aria-hidden="true">
      <b style={{ width: `${now.pct}%` }} />
    </span>
  );

  if (size === 'P') {
    return (
      <W to="estudos" label="Estudos hoje" size="P">
        <WHead
          right={
            now.topicId ? (
              <WSmallBtn label="Concluí o tópico" onClick={done}>
                ✓
              </WSmallBtn>
            ) : undefined
          }
        >
          ESTUDOS
        </WHead>
        <div className="wd-title">{now.topic ?? now.cycle.name}</div>
        <WMeta>{revs ? `${revs} para revisar` : `${now.done} de ${now.total}`}</WMeta>
        {bar}
        <WBtns items={btns} />
      </W>
    );
  }

  const other = size === 'G' ? list[1] : undefined;
  return (
    <W to="estudos" label="Estudos hoje" size={size} className="wd-estudos">
      <WHead right={`${now.done} de ${now.total}`}>ESTUDOS HOJE</WHead>
      <div className="wd-title" ref={titulo}>{now.topic ? `Próximo: ${now.topic}` : 'Tudo estudado'}</div>
      <WMeta>{revs ? `${now.cycle.name} · ${revLabel}` : now.cycle.name}</WMeta>
      {bar}
      {other && (
        <div className="wd-list">
          <WRow detail={`${other.done} de ${other.total}`}>{other.topic ? `${other.cycle.name} · ${other.topic}` : other.cycle.name}</WRow>
        </div>
      )}
      {hours}
      <WBtns items={btns} />
    </W>
  );
}
