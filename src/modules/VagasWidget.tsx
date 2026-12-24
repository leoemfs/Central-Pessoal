import { useStore } from '../store';
import { go } from '../router';
import type { JobApp } from '../types';
import { advance, isBlankJob, jobNextText, jobTitle, nextStage, openJobs, saveJob, stageCounts, stageLabel, STAGES, undoStage } from '../carreira';
import { nowTime, todayISO } from '../utils';
import { notify } from '../ui';
import { W, WBtns, WHead, WMeta, WRow, WSmallBtn } from '../widgetUi';

/**
 * E81, pacote 2D: widget "Vagas" (id `vagas`, começa fora da grade) em P, M e G (catálogo https://claude.ai/artifact/FAEvNGSdtx54kGGYq5pZgf, jeito A).
 * "Etapa ›" avança uma etapa (a mesma regra da ficha da vaga), com Desfazer; na Proposta, "Abrir" leva à ficha para encerrar.
 * Ordem de atenção do módulo: próximo passo mais cedo, depois as mais adiantadas. Tocar fora dos botões abre Vagas.
 */
type Z = 'P' | 'M' | 'G';
const MAX: Record<Z, number> = { P: 1, M: 3, G: 6 };

export function JobsWidget({ size }: { size: Z }) {
  const { data, update } = useStore();
  const today = todayISO();
  const jobs = openJobs(data.career.jobs).filter((j) => !isBlankJob(j));

  const step = (j: JobApp) => {
    const to = advance(j, today, nowTime());
    update(saveJob(to));
    notify(`${jobTitle(j)}: ${stageLabel(to.stage)}`, j.nextDate && !to.nextDate ? 'O passo que já passou saiu.' : undefined, { action: { label: 'Desfazer', fn: () => update(undoStage(j)) } });
  };
  const open = (j: JobApp) => go(`carreira/abrir-j-${j.id}`);

  if (!jobs.length)
    return (
      <W to="vagas" label="Vagas" size={size}>
        <WHead>VAGAS</WHead>
        <div className="wd-title">Nenhuma vaga em andamento</div>
        <WBtns items={[{ label: '+ Vaga', onClick: () => go('vagas/nova') }]} />
      </W>
    );

  if (size === 'P') {
    const j = jobs[0];
    return (
      <W to="vagas" label="Vagas" size="P">
        <WHead right={jobs.length}>VAGAS</WHead>
        <div className="wd-title">{jobTitle(j)}</div>
        <WMeta>{stageLabel(j.stage)}</WMeta>
        <WBtns items={[nextStage(j) ? { label: 'Etapa ›', onClick: () => step(j) } : { label: 'Abrir', onClick: () => open(j) }]} />
      </W>
    );
  }

  const shown = jobs.slice(0, MAX[size]);
  const counts = stageCounts(jobs);
  return (
    <W to="vagas" label="Vagas" size={size}>
      <WHead right={`${jobs.length} em andamento`}>VAGAS</WHead>
      <div className="wd-list">
        {shown.map((j) => {
          const to = nextStage(j);
          const next = size === 'G' ? jobNextText(j, today) : null;
          return (
            <WRow
              key={j.id}
              detail={stageLabel(j.stage)}
              alert={j.nextDate !== null && j.nextDate < today}
              action={
                to ? (
                  <WSmallBtn label={`${jobTitle(j)}: avançar para ${stageLabel(to)}`} onClick={() => step(j)}>
                    Etapa ›
                  </WSmallBtn>
                ) : (
                  <WSmallBtn ghost label={`Abrir ${jobTitle(j)}`} onClick={() => open(j)}>
                    Abrir
                  </WSmallBtn>
                )
              }
            >
              {[jobTitle(j), j.company.trim()].filter(Boolean).join(' · ')}
              {next && <span className="wd-sub">{next}</span>}
            </WRow>
          );
        })}
      </div>
      {size === 'G' && (
        <div className="wd-foot">
          <WMeta>
            {STAGES.filter((s) => counts[s.id]).map((s) => `${s.label} ${counts[s.id]}`).join(' · ')}
          </WMeta>
        </div>
      )}
    </W>
  );
}
