import { Cols } from '../Cols';
import { lazy, Suspense, useState } from 'react';
import { SECTIONS, type ViewProps } from '../App';
import { useStore } from '../store';
import { isHidden } from '../setup';
import { visibleGuides } from '../guias';
import { Icon, PageHeader, Pill } from '../ui';
import { go } from '../router';
import { abrirTreino } from '../vozHold';
import { openTutorial } from './Montagem';
import { openAtalhos } from '../Atalhos';
import { TutorialSheet } from './estudos/Tutorial';
import { FinGuideSheet } from './financas/Guia';
import { DiarioGuideSheet } from './DiarioGuia';
import { AgendaGuideSheet } from './AgendaGuia';
import { ListasGuideSheet } from './ListasGuia';
import { NotasGuideSheet } from './NotasGuia';
import { CrescerGuideSheet } from './CrescerGuia';
import { PessoasGuideSheet } from './PessoasGuia';
import { DestravarGuideSheet } from './DestravarGuia';
import { TempoGuideSheet } from './TempoGuia';
import { NucleoGuideSheet } from './NucleoGuia';
import { InicioGuideSheet } from './InicioGuia';
import { CarreiraGuideSheet } from './CarreiraGuia';
import { EvolucaoGuideSheet } from './EvolucaoGuia';
import { JornadaGuideSheet } from './JornadaGuia';

const VozPage = lazy(() => import('./VozTreino').then((m) => ({ default: m.VozPage })));

/** M88: `#/ajuda/voz` é a lista "Frases que eu entendo". */
export function AjudaPage({ route }: ViewProps) {
  if (route.sub !== 'voz') return <Ajuda />;
  return (
    <Suspense fallback={null}>
      <VozPage />
    </Suspense>
  );
}

/**
 * E43: "Como usar o app" (atalho da gaveta). No topo, o tutorial da barra e o da voz (M88); embaixo, um guia por módulo à vista,
 * com "Novo" ou "Visto". Os guias chegam um módulo por vez.
 */
function Ajuda() {
  const { data } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const guides = visibleGuides((m) => isHidden(data, m));
  return (
    <>
      <PageHeader title="Como usar o app" subtitle="MyKhaos, meu caos organizado: o jeito de andar pelo app e um guia rápido de cada módulo." />
      <Cols>
      <section className="card">
        <div className="card-head">
          <h2>A barra e o menu</h2>
        </div>
        <p className="muted small">Favoritos, ferramentas de cada módulo, voltar, puxar a barra para abrir o menu e o ⋮ do topo. Oito passos, fazendo de verdade.</p>
        <button type="button" className="btn primary block" style={{ marginTop: 12 }} onClick={openTutorial}>
          Ver o tutorial da barra
        </button>
      </section>
      <section className="card">
        <div className="card-head">
          <h2>Falar com o app</h2>
        </div>
        <p className="muted small">Segure o + e diga um gasto, um compromisso, a água… Treine sem salvar nada e veja as frases que o app entende.</p>
        <button type="button" className="btn primary block" style={{ marginTop: 12 }} onClick={() => abrirTreino()}>
          <Icon name="mic" size={18} /> Treinar a voz
        </button>
        <button type="button" className="btn ghost block" onClick={() => go('ajuda/voz')}>
          Frases que eu entendo
        </button>
      </section>
      <section className="card">
        <div className="card-head">
          <h2>Onde você parou</h2>
        </div>
        <p className="muted small" style={{ margin: 0 }}>
          Cada módulo lembra a última tela: tocar nele (na barra, no menu ou no Início) abre onde você parou. A seta ‹ e a casa do módulo levam à casa dele. No lápis do menu, toque num módulo e depois num espaço da barra para trocar um favorito; o que sai da barra entra no começo do menu.
        </p>
        <p className="muted small" style={{ marginBottom: 0 }}>
          <strong>Multijanelas</strong> (Configurações › Barras e navegação, desligado de início): com o menu aberto, suba de novo para ver as telas recentes, uma por módulo. Abaixe devagar para voltar ao menu, ou forte para fechar tudo.
        </p>
      </section>
      <section className="card desk-only so-mouse">
        <div className="card-head">
          <h2>Atalhos do teclado</h2>
        </div>
        <p className="muted small"><strong>N</strong> abre o +, <strong>←</strong> e <strong>→</strong> trocam o mês ou a semana, <strong>Ctrl + Enter</strong> salva. Em qualquer tela, <strong>?</strong> mostra todos.</p>
        <button type="button" className="btn soft block" style={{ marginTop: 12 }} onClick={openAtalhos}>
          Ver os atalhos
        </button>
      </section>
      {/* Mesmo formato da lista das Configurações: linhas com divisor (pedido de 20/11). */}
      <h2 className="section-title">Guia de cada módulo</h2>
      <div className="set-group duas">
        {guides.map((g) => {
          const seen = data.settings.guidesSeen.includes(g.id);
          return (
            <button key={g.id} type="button" className="set-row help-row" onClick={() => setOpen(g.id)}>
              <span className="set-icon" data-mod={g.id}>
                <Icon name={SECTIONS.find((x) => x.path === g.id)?.icon ?? 'info'} />
              </span>
              <span className="set-text">
                <strong>{g.label}</strong>
                <span>{g.steps} passos</span>
              </span>
              <Pill tone={seen ? 'gray' : 'blue'}>{seen ? 'Visto' : 'Novo'}</Pill>
              <Icon name="right" size={18} />
            </button>
          );
        })}
      </div>
      <p className="muted small">Os guias dos outros módulos chegam aos poucos.</p>
      </Cols>
      {open === 'inicio' && <InicioGuideSheet onClose={() => setOpen(null)} />}
      {open === 'financas' && <FinGuideSheet onClose={() => setOpen(null)} />}
      {open === 'diario' && <DiarioGuideSheet onClose={() => setOpen(null)} />}
      {open === 'agenda' && <AgendaGuideSheet onClose={() => setOpen(null)} />}
      {open === 'arquivo' && <NotasGuideSheet onClose={() => setOpen(null)} />}
      {open === 'listas' && <ListasGuideSheet onClose={() => setOpen(null)} />}
      {open === 'nucleo' && <NucleoGuideSheet onClose={() => setOpen(null)} />}
      {open === 'carreira' && <CarreiraGuideSheet onClose={() => setOpen(null)} />}
      {open === 'objetivos' && <EvolucaoGuideSheet onClose={() => setOpen(null)} />}
      {open === 'pessoas' && <PessoasGuideSheet onClose={() => setOpen(null)} />}
      {open === 'crescer' && <CrescerGuideSheet onClose={() => setOpen(null)} />}
      {open === 'destravar' && <DestravarGuideSheet onClose={() => setOpen(null)} />}
      {open === 'jornada' && <JornadaGuideSheet onClose={() => setOpen(null)} />}
      {open === 'tempo' && <TempoGuideSheet onClose={() => setOpen(null)} />}
      {open === 'estudos' && <TutorialSheet onClose={() => setOpen(null)} />}
    </>
  );
}
