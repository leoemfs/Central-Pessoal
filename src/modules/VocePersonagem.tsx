/**
 * M63: atalhos do Você na barra de baixo.
 * - Seu personagem: o seu eu virtual da Jornada (ligada) ou uma tela-convite com "Ativar a Jornada" (desligada).
 * - Sua história: a ficha técnica geral chega na parte 2; por enquanto, um aviso de "em breve".
 */
import { useStore } from '../store';
import { go } from '../router';
import { journeyStats, UNLOCK_DAYS, unlockProgress } from '../journey';
import { welcomed } from '../jornada/rules';
import { avatarIcon } from '../jornada/catalog';
import { todayISO } from '../utils';
import { Icon, PageHeader, Pixels, type IconName } from '../ui';
import { AttrsCard } from './JornadaFicha';
import { HERO, HERO_PAL } from './Jornada';

const fmt = (n: number) => n.toLocaleString('pt-BR');

export function VocePersonagem() {
  const { data, update } = useStore();
  const today = todayISO();
  const s = data.settings;
  const on = s.journeyChoice === 'quero' && !!s.journeyUnlockedAt && !s.hiddenModules.includes('jornada');
  const state = data.journey;

  if (on && welcomed(state) && state.avatar) {
    const st = journeyStats(data, today);
    const e = state.equipped;
    return (
      <>
        <PageHeader title="Seu personagem" />
        <section className="card raised persona-hero">
          <img className="persona-img" alt={`Seu personagem: ${state.avatar.name || 'você'}`} src={avatarIcon(state.avatar, { elmo: e.elmo, armadura: e.armadura, botas: e.botas, arma: e.arma, colar: e.colar })} />
          <strong className="persona-name">{state.avatar.name || data.profile.name || 'Seu personagem'}</strong>
          <span className="muted small">
            Nível {st.level}
            {state.title ? ` · ${state.title}` : ''}
          </span>
          <div className="persona-xp">
            <div className="toggle-row small muted">
              <span>XP</span>
              <span className="tabular">
                {fmt(st.xpInLevel)} / {fmt(st.xpForNext)}
              </span>
            </div>
            <div className="xp-bar">
              <div style={{ width: `${(st.xpInLevel / st.xpForNext) * 100}%` }} />
            </div>
          </div>
          <p className="muted small">Cresce com os hábitos, estudos e treinos de verdade.</p>
          <button type="button" className="btn primary small" onClick={() => go('jornada')}>
            Abrir a Jornada
          </button>
        </section>
        <AttrsCard gender={state.avatar.gender} />
      </>
    );
  }

  if (on)
    return (
      <>
        <PageHeader title="Seu personagem" />
        <section className="card raised persona-invite">
          <div className="journey-scene night">
            <Pixels rows={HERO} pal={HERO_PAL} size={8} />
          </div>
          <h2>Falta criar o seu personagem</h2>
          <p className="muted">A Jornada está ligada. Escolha o visual e o nome, e ele começa a crescer com o que você já faz no app.</p>
          <button type="button" className="btn primary" onClick={() => go('jornada')}>
            Criar o personagem
          </button>
        </section>
      </>
    );

  const prog = unlockProgress(data, today);
  const left = Math.max(0, UNLOCK_DAYS - prog.active);
  const activate = () => {
    update((d) => ({
      ...d,
      settings: {
        ...d.settings,
        hiddenModules: d.settings.hiddenModules.filter((m) => m !== 'jornada'),
        journeyWanted: true,
        journeyChoice: d.settings.journeyUnlockedAt ? 'quero' : d.settings.journeyChoice,
      },
    }));
    go('jornada');
  };
  const feats: [IconName, string, string][] = [
    ['sword', 'Hábitos viram força', ', estudos viram mente'],
    ['flag', 'Regiões e chefes', ' ligados às suas metas'],
    ['gift', 'Pet, baús e recompensas', ' por constância'],
  ];
  return (
    <>
      <PageHeader title="Seu personagem" />
      <section className="card raised persona-invite">
        <div className="journey-scene night persona-off">
          <Pixels rows={HERO} pal={HERO_PAL} size={8} />
        </div>
        <h2>Quem você seria num jogo?</h2>
        <p className="muted">Seu eu virtual está esperando. Ele cresce com o que você já faz no app.</p>
        <ul className="persona-feats">
          {feats.map(([icon, b, rest]) => (
            <li key={b}>
              <Icon name={icon} size={18} />
              <span>
                <b>{b}</b>
                {rest}
              </span>
            </li>
          ))}
        </ul>
        <button type="button" className="btn primary" onClick={activate}>
          Ativar a Jornada
        </button>
        <p className="muted small">
          {prog.unlocked ? 'Dá para desligar quando quiser, em Configurações.' : `Ela abre com ${UNLOCK_DAYS} dias de uso${left ? ` (faltam ${left})` : ''}. Dá para desligar quando quiser.`}
        </p>
      </section>
    </>
  );
}

/** Sua história: a ficha técnica geral vem na parte 2 do M63. */
export function VoceHistoria() {
  const blocks: [IconName, string, string][] = [
    ['briefcase', 'Carreira e dinheiro', 'cargo, rendas, caixinhas e gastos'],
    ['heartPulse', 'Saúde', 'sono, água, treinos e práticas'],
    ['tasks', 'Rotina', 'tarefas, hábitos e sequências'],
    ['cap', 'Mente', 'estudos, Diário e humor'],
    ['target', 'Conquistas', 'metas alcançadas e linha do tempo'],
  ];
  return (
    <>
      <PageHeader title="Sua história" />
      <section className="card raised persona-invite">
        <span className="iv-logo">
          <Icon name="book" size={32} />
        </span>
        <h2>Em breve</h2>
        <p className="muted">Aqui o app vai montar sozinho a sua ficha geral, com os dados de todos os módulos. Você não precisa preencher nada.</p>
      </section>
      <section className="card">
        <div className="card-head">
          <h2>O que vai aparecer</h2>
        </div>
        <ul className="list">
          {blocks.map(([icon, t, d]) => (
            <li key={t} className="row">
              <span className="sug-icon">
                <Icon name={icon} size={18} />
              </span>
              <div className="row-body">
                <span className="row-title">{t}</span>
                <span className="row-meta">{d}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
