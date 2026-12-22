import { useStore } from '../store';
import { go } from '../router';
import type { BlockMark, NightOption } from '../types';
import { adjustBlock, adjustPieces, blockAction, blockWhen, chooseNight, daySummary, isFreeBlock, markBlock, nightSummary, piecesText, unadjustBlock, type Conflict, type DayBlock } from '../rotinas';
import { routineView } from '../rotinaWidgets';
import { todayISO } from '../utils';
import { notify } from '../ui';
import { W, WBtns, WHead, WMeta, WRow, WSmallBtn } from '../widgetUi';
import { minText, useNow } from './Rotinas';

/**
 * E81, pacote 2D: widget "Rotina de agora" (id `rotina`) em P, M e G (catálogo https://claude.ai/artifact/FAEvNGSdtx54kGGYq5pZgf, jeito A).
 * Era o cartão fixo do topo do Início (M54.2). Feito e Pulei são a mesma regra de Rotinas (`markBlock`), com Desfazer.
 * P: o bloco de agora e Feito. M: mais o que falta e as outras ações. G: mais os próximos blocos.
 * À noite vira "Como vai ser a noite?"; compromisso em cima do bloco ganha Ajustar. Tocar fora dos botões abre Rotinas.
 */
type Z = 'P' | 'M' | 'G';

function Bar({ pct }: { pct: number }) {
  return (
    <span className="wd-bar" aria-hidden="true">
      <b style={{ width: `${pct}%` }} />
    </span>
  );
}

export function RoutineWidget({ size }: { size: Z }) {
  const { data, update } = useStore();
  const today = todayISO();
  const v = routineView(data, today, useNow());
  if (!v) return null;
  const done = v.count.total ? `${v.count.done} de ${v.count.total}` : undefined;

  const mark = (b: DayBlock, m: BlockMark) => {
    update(markBlock(today, b, m));
    notify(m === 'feito' ? `Feito: ${b.name}` : `Pulei: ${b.name}`, undefined, { action: { label: 'Desfazer', fn: () => update(markBlock(today, b, undefined)) } });
  };
  const adjust = (c: Conflict) => {
    const ps = adjustPieces(c.block, c.outside);
    update(adjustBlock(today, c.block, c.outside));
    notify(ps.length > 1 ? 'Bloco dividido' : 'Bloco empurrado', `${c.block.name}: ${piecesText(ps)}. Vale só hoje.`, { action: { label: 'Desfazer', fn: () => update(unadjustBlock(today, c.block.id)) } });
  };
  const pickNight = (n: NightOption) => {
    update(chooseNight(today, n.id));
    notify(`Noite de hoje: ${n.name}`, undefined, { action: { label: 'Desfazer', fn: () => update(chooseNight(today, '')) } });
  };

  if (v.kind === 'noite')
    return (
      <W to="rotinas" label="Rotina de agora" size={size}>
        <WHead right={size === 'P' ? undefined : done}>{size === 'P' ? 'ROTINA' : 'ROTINA · NOITE'}</WHead>
        <div className="wd-title">Como vai ser a noite?</div>
        {size === 'P' && <WBtns items={[{ label: 'Escolher', onClick: () => go('rotinas') }]} />}
        {size === 'M' && (
          <div className="wd-chips">
            {v.nights.map((n) => (
              <button key={n.id} type="button" onClick={() => pickNight(n)}>
                {n.name}
              </button>
            ))}
          </div>
        )}
        {size === 'G' && (
          <div className="wd-list">
            {v.nights.slice(0, 5).map((n) => (
              <WRow key={n.id} action={<WSmallBtn label={`Escolher ${n.name}`} onClick={() => pickNight(n)}>Escolher</WSmallBtn>}>
                {n.name}
                <span className="wd-sub">{n.blocks.length ? nightSummary(n) : 'sem blocos'}</span>
              </WRow>
            ))}
          </div>
        )}
      </W>
    );

  const { cur, clash, soon } = v;
  const next = v.later[0];
  const tool = cur && blockAction(cur);
  // Compromisso de fora: em cima do bloco pede Ajustar; senão, só avisa que está perto.
  const outside =
    soon && size !== 'P' ? (
      <WRow
        detail={soon.start}
        action={
          clash ? (
            <WSmallBtn label={`Ajustar ${clash.block.name}: ${piecesText(adjustPieces(clash.block, clash.outside))}`} onClick={() => adjust(clash)}>
              Ajustar
            </WSmallBtn>
          ) : (
            <WSmallBtn ghost label={`Abrir ${soon.name}`} onClick={() => go(soon.to)}>
              Abrir
            </WSmallBtn>
          )
        }
      >
        {soon.name}
      </WRow>
    ) : null;
  // No M, a linha do compromisso toma o lugar do que falta: a altura é fixa.
  const tight = size === 'M' && !!outside;

  return (
    <W to="rotinas" label="Rotina de agora" size={size}>
      <WHead right={size === 'P' ? undefined : cur ? blockWhen(cur) : done}>{size === 'P' ? 'ROTINA' : cur ? 'ROTINA DE AGORA' : next ? 'PRÓXIMO BLOCO' : 'ROTINA DE HOJE'}</WHead>
      {cur ? (
        <>
          <div className="wd-title">{cur.name}</div>
          {!tight && (
            <WMeta>
              {soon && size === 'P' ? `${soon.start} ${soon.name}` : `Faltam ${minText(v.left)}`}
              {v.optional && size !== 'P' ? ' · opcional' : ''}
            </WMeta>
          )}
          {size === 'G' && <Bar pct={v.pct} />}
        </>
      ) : next ? (
        <>
          <div className="wd-title">{next.name}</div>
          <WMeta>
            {size === 'P' ? `${next.start} · em ${minText(v.wait)}` : `${blockWhen(next)} · começa em ${minText(v.wait)}`}
          </WMeta>
        </>
      ) : (
        <>
          <div className="wd-title">Blocos de hoje encerrados</div>
          {v.count.total > 0 && (
            <>
              <WMeta>{daySummary(data.rotinas, today)}</WMeta>
              <Bar pct={(v.count.done / v.count.total) * 100} />
            </>
          )}
        </>
      )}
      {outside}
      {size === 'G' && (
        <div className="wd-list">
          {v.later.slice(cur ? 0 : 1, outside ? 3 : 4).map((b) => (
            <WRow key={b.id} detail={b.start}>
              {b.name}
            </WRow>
          ))}
          {!cur && v.anytime.slice(0, 2).map((b) => (
            <WRow key={b.id} detail="quando der">
              {b.name}
            </WRow>
          ))}
        </div>
      )}
      {size === 'M' && !cur && !outside && v.anytime.length > 0 && <WMeta>Quando der: {v.anytime[0].name}</WMeta>}
      {cur &&
        (v.mark ? (
          <div className="wd-foot">
            <WRow
              action={
                <WSmallBtn ghost label={`Desfazer: ${cur.name}`} onClick={() => update(markBlock(today, cur, undefined))}>
                  Desfazer
                </WSmallBtn>
              }
            >
              {v.mark === 'feito' ? '✓ Feito' : 'Pulei'}
            </WRow>
          </div>
        ) : (
          <WBtns
            items={[
              { label: 'Feito', onClick: () => mark(cur, 'feito') },
              ...(size !== 'P' && tool?.to ? [{ label: tool.label, onClick: () => go(tool.to) }] : []),
              ...(size !== 'P' && !isFreeBlock(cur) ? [{ label: 'Pulei', onClick: () => mark(cur, 'pulei') }] : []),
            ]}
          />
        ))}
    </W>
  );
}
