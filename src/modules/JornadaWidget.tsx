import { useMemo } from 'react';
import { useStore } from '../store';
import { go } from '../router';
import { afterBillPaid } from '../cloud';
import { journeyDay, missionTap, shownMissions } from '../jornadaWidget';
import { faceIcon } from '../jornada/heroi';
import type { Mission } from '../jornada/missions';
import { todayISO } from '../utils';
import { Icon, notify } from '../ui';
import { W, WBig, WBtns, WHead, WMeta, WRow, WSmallBtn } from '../widgetUi';

/**
 * E81 (pacote 6A): widget "Jornada" (id `jornada`) em P, M e G, pelo catálogo aprovado (https://claude.ai/artifact/FAEvNGSdtx54kGGYq5pZgf, jeito A):
 * nível, missões do dia com um toque (a mesma regra do módulo de onde vêm, com Desfazer) e "Abrir baú" quando houver.
 * Tocar fora dos botões abre a Jornada. Os baús são abertos lá, com a animação.
 */
type Z = 'P' | 'M' | 'G';

export function JourneyWidget({ size }: { size: Z }) {
  const { data, full, update } = useStore(); // C33: o nível conta tudo; as missões, só as dos módulos à mostra
  const today = todayISO();
  const v = useMemo(() => journeyDay(full, data, today), [full, data, today]);
  if (!v) return null;
  const { card, missions, done, next } = v;
  const { chests } = card;
  const total = missions.length;

  const act = (m: Mission) => {
    const t = missionTap(data, m, today);
    if (!t) return;
    if ('to' in t) return go(t.to);
    if (m.action.type === 'bill') afterBillPaid();
    update(t.run);
    notify('Missão cumprida', `${m.title} · +${m.xp} XP`, { action: { label: 'Desfazer', fn: () => update(t.undo) } });
  };
  const chest = chests > 0 && { label: chests === 1 ? 'Abrir baú' : size === 'P' ? 'Abrir baús' : `Abrir ${chests} baús`, onClick: () => go('jornada/baus') };
  const level = `nível ${card.level}`;

  if (!card.ready)
    return (
      <W to="jornada" label="Jornada" size={size}>
        <WHead right={level}>JORNADA</WHead>
        <div className="wd-title">Crie seu personagem</div>
        <WBtns items={[{ label: 'Começar', onClick: () => go('jornada') }]} />
      </W>
    );

  const count = total ? `${done} de ${total}` : v.free ? 'Dia livre' : 'Sem missões';
  const all = total > 0 && done === total;
  const tap = next && missionTap(data, next, today);

  if (size === 'P') {
    const first = chest || (next && tap ? { label: tap.label, onClick: () => act(next) } : null);
    return (
      <W to="jornada" label="Jornada" size="P">
        <WHead right={level}>JORNADA</WHead>
        <WBig>{all ? 'Tudo feito' : count}</WBig>
        <WMeta>{next ? next.title : card.status}</WMeta>
        {first && <WBtns items={[first]} />}
      </W>
    );
  }

  const look = full.journey.avatar;
  const head = (
    <div className="wd-hero">
      <span className="wd-face">{look ? <img src={faceIcon(look, full.journey.equipped)} alt="" /> : <Icon name="sword" size={24} />}</span>
      <div>
        <div className="wd-title">{all ? 'Dia completo!' : total ? `${count} missões` : count}</div>
        <WMeta>{size === 'M' && next ? next.title : card.status}</WMeta>
      </div>
    </div>
  );
  const bar = total > 0 && (
    <span className="wd-bar" role="img" aria-label={`${done} de ${total} missões cumpridas`}>
      <b style={{ width: `${(done / total) * 100}%` }} />
    </span>
  );

  if (size === 'M') {
    const items = [chest, next && tap && { label: tap.label, onClick: () => act(next) }].filter((x) => !!x);
    return (
      <W to="jornada" label="Jornada" size="M">
        <WHead right={level}>{card.name ? `JORNADA · ${card.name.toUpperCase()}` : 'JORNADA'}</WHead>
        {head}
        {bar}
        {items.length > 0 && <WBtns items={items} />}
      </W>
    );
  }

  return (
    <W to="jornada" label="Jornada" size="G">
      <WHead right={level}>{card.name ? `JORNADA · ${card.name.toUpperCase()}` : 'JORNADA'}</WHead>
      {head}
      {bar}
      <div className="wd-list">
        {shownMissions(missions, chest ? 5 : 6).map((m) => {
          const t = missionTap(data, m, today);
          return (
            <WRow
              key={m.id}
              detail={m.done ? 'feita' : t ? undefined : 'recomeça amanhã'}
              action={
                t && (
                  <WSmallBtn ghost={'to' in t} label={`${t.label}: ${m.title}`} onClick={() => act(m)}>
                    {t.label}
                  </WSmallBtn>
                )
              }
            >
              {m.title}
            </WRow>
          );
        })}
      </div>
      {chest && <WBtns items={[chest]} />}
    </W>
  );
}
