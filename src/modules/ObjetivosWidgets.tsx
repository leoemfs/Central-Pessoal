import { useMemo } from 'react';
import { useStore } from '../store';
import { allGoals, goalSummary } from '../objetivos';
import type { GoalView } from '../objetivos';
import { goalSnap, leftLabel, plusLabel, plusOne, restoreGoal, widgetGoals } from '../objetivosWidgets';
import { todayISO } from '../utils';
import { notify } from '../ui';
import { go } from '../router';
import { W, WBtns, WHead, WMeta, WRow, WSmallBtn } from '../widgetUi';

/**
 * E81, Objetivos: widget "Objetivos" (id `objetivos`) em P, M e G (catálogo https://claude.ai/artifact/FAEvNGSdtx54kGGYq5pZgf, jeito A).
 * P: a meta mais perto de acabar (atrasada, prazo mais perto, maior %), com a barra, "faltam 3" e o +1 no canto.
 * M: as 2 primeiras; G: as 4 primeiras e o resumo (andando · atrasadas · alcançadas no ano), decidido em 16/12.
 * O +1 conta na meta como no módulo (hábito com quantidade, hábito a construir, passos de Carreira/Você), com Desfazer.
 * Tocar fora dos botões abre Objetivos.
 */
type Z = 'P' | 'M' | 'G';

function Bar({ g }: { g: GoalView }) {
  return (
    <span className={`wd-bar${g.status === 'atrasada' ? ' red' : ''}`} aria-hidden="true">
      <b style={{ width: `${g.pct}%` }} />
    </span>
  );
}

export function GoalsWidget({ size }: { size: Z }) {
  const { data, update } = useStore();
  const today = todayISO();
  const list = useMemo(() => widgetGoals(data, today), [data, today]);
  const sum = useMemo(() => (size === 'G' ? goalSummary(allGoals(data, today), today) : null), [size, data, today]);

  const count = (g: GoalView) => {
    const snap = goalSnap(data, g);
    const label = plusLabel(data, g, today);
    update((d) => plusOne(d, g, today));
    notify(`${label} em ${g.title}`, undefined, { action: { label: 'Desfazer', fn: () => update((d) => restoreGoal(d, snap)) } });
  };
  const plusBtn = (g: GoalView) => {
    const label = plusLabel(data, g, today);
    return label ? (
      <WSmallBtn label={`${label} em ${g.title}`} onClick={() => count(g)}>
        {label}
      </WSmallBtn>
    ) : undefined;
  };
  const left = (g: GoalView) => leftLabel(data, g, today) || `${g.pct}%`;

  if (!list.length) {
    return (
      <W to="objetivos" label="Objetivos" size={size}>
        <WHead>OBJETIVOS</WHead>
        <div className="wd-title">Nenhum objetivo em andamento</div>
        {size !== 'P' && <WMeta>Defina uma meta numa caixinha, num hábito ou em Objetivos.</WMeta>}
        <WBtns items={[{ label: 'Abrir', onClick: () => go('objetivos') }]} />
      </W>
    );
  }

  if (size === 'P') {
    const g = list[0];
    return (
      <W to="objetivos" label="Objetivos" size="P">
        <WHead right={plusBtn(g)}>OBJETIVOS</WHead>
        <div className="wd-title">{g.title}</div>
        <WMeta>{left(g)}</WMeta>
        <Bar g={g} />
      </W>
    );
  }

  const shown = list.slice(0, size === 'M' ? 2 : 4);
  return (
    <W to="objetivos" label="Objetivos" size={size}>
      <WHead right={list.length > shown.length ? `mais ${list.length - shown.length}` : undefined}>OBJETIVOS</WHead>
      <div className="wd-list wd-goals">
        {shown.map((g) => (
          <div key={g.id} className="wd-goal">
            <WRow detail={left(g)} alert={g.status === 'atrasada'} action={plusBtn(g)}>
              {g.title}
            </WRow>
            <Bar g={g} />
          </div>
        ))}
      </div>
      {sum && (
        <WMeta>
          {sum.andando} andando · {sum.atrasadas} {sum.atrasadas === 1 ? 'atrasado' : 'atrasados'} · {sum.concluidasNoAno} {sum.concluidasNoAno === 1 ? 'alcançado' : 'alcançados'} no ano
        </WMeta>
      )}
    </W>
  );
}
