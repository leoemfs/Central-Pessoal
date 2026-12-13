/**
 * N13 Metamorfose, pacote 6: cartão do chefe "O Excesso" na Jornada (só com a edição Ativa).
 * O avanço nos objetivos grandes da edição tira a vida dele; confrontos aos 3 e 6 meses e o final em dezembro.
 * Regras em `src/metaChefe.ts`.
 */
import { useStore } from '../store';
import { go } from '../router';
import { notify } from '../ui';
import { formatDMY, todayISO } from '../utils';
import { fightBoss, lastDay, META_BOSS, metaBoss, wingName, type MetaFightStatus } from '../metaChefe';
import chefe from '../assets/meta-chefe-excesso.png';
import asa from '../assets/meta-asa.png';

const STATUS: Record<MetaFightStatus, string> = { breve: 'Em breve', aberto: 'Aberto', vencido: 'Vencido', escapou: 'Escapou' };

export function MetaBossCard() {
  const { data, update } = useStore();
  const today = todayISO();
  const v = metaBoss(data, today);
  if (!v) return null;
  const o = v.open;
  const fight = () => {
    if (!o) return;
    update((d) => fightBoss(d, today));
    if (v.pct >= o.need) {
      if (o.n === 3) notify(`Você venceu ${META_BOSS.name}!`, `+${o.xp} XP · +${o.gold} ouro e o item raro ${wingName(v.year)}.`, { icon: asa });
      else notify(`${META_BOSS.name} recuou`, `${o.label} vencida: +${o.xp} XP · +${o.gold} ouro.`, { icon: chefe });
    } else
      notify(`${META_BOSS.name} resistiu`, `Avanço de ${v.pct}%; para vencer, ${o.need}%. Dá para tentar de novo até ${formatDMY(lastDay(o))}.`, { icon: chefe });
  };
  return (
    <section className="card meta-boss">
      <div className="meta-boss-top">
        <img className={`meta-boss-img${v.beaten ? ' down' : ''}`} alt={META_BOSS.name} src={chefe} />
        <div>
          <span className="jn-boxeye" style={{ color: '#c4a7ff' }}>
            Chefe da Metamorfose {v.year}
          </span>
          <strong>{META_BOSS.name}</strong>
          <div className="jn-boss-hp" role="progressbar" aria-label="Vida do chefe" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v.hp}>
            <i style={{ width: `${v.hp}%` }} />
          </div>
          <span className="small muted">
            <b className="tabular">{v.hp}/100</b> de vida · avanço nos objetivos: <b className="tabular">{v.pct}%</b>
          </span>
        </div>
      </div>
      {v.beaten ? (
        <div className="meta-boss-wing">
          <img alt="" src={asa} />
          <div>
            <span className="jn-boxeye" style={{ color: '#fde047' }}>
              Item raro · Místico
            </span>
            <strong>{wingName(v.year)}</strong>
            <span className="muted small">Só existe na Metamorfose {v.year}. Você escolheu o que importa, e o excesso perdeu.</span>
          </div>
        </div>
      ) : (
        <p className="meta-boss-taunt">“{META_BOSS.taunt}”</p>
      )}
      <ul className="meta-boss-fights">
        {v.fights.map((f) => (
          <li key={f.n}>
            <div>
              <strong>{f.label}</strong>
              <span className="muted small">
                {f.status === 'breve'
                  ? `Abre em ${formatDMY(f.from)} · vence com ${f.need}%`
                  : f.status === 'aberto'
                    ? `Até ${formatDMY(lastDay(f))} · vence com ${f.need}%${f.last ? ` · última tentativa: ${f.last.pct}%` : ''}`
                    : f.status === 'vencido'
                      ? `Em ${formatDMY(f.last!.at)}, com ${f.last!.pct}% · +${f.xp} XP`
                      : 'Ele seguiu em frente; nada se perde, vale o próximo'}
              </span>
            </div>
            <span className={`jn-chip meta-fight ${f.status}`}>{STATUS[f.status]}</span>
          </li>
        ))}
      </ul>
      {v.goals === 0 || v.linked === 0 ? (
        <>
          <p className="muted small">
            {v.goals === 0
              ? 'Ele só perde vida com os objetivos grandes da Metamorfose. Crie um em Objetivos.'
              : 'Ligue metas aos objetivos grandes da Metamorfose: o avanço delas é o que tira a vida dele.'}
          </p>
          <button type="button" className="btn ghost block" onClick={() => go('grandes')}>
            Abrir Objetivos
          </button>
        </>
      ) : (
        !v.beaten && (
          <p className="muted small">
            Ele perde vida com o avanço das metas ligadas aos {v.goals === 1 ? 'objetivo grande' : `${v.goals} objetivos grandes`} da Metamorfose.
          </p>
        )
      )}
      {o && (
        <button type="button" className="btn primary block" onClick={fight}>
          Enfrentar {META_BOSS.name}
        </button>
      )}
    </section>
  );
}
