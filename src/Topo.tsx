/**
 * E114: o topo dos módulos na barra Fixa. Ordem única: abas → data (mês ou semana, se a tela tem) → telas de dentro (as fichas de filtro ficam na tela e rolam com a lista).
 * - Ao rolar para baixo somem as abas e o mês; as telas de dentro sobem para logo abaixo do título, que ganha o mês ("Agenda · Jan").
 * - Deslizar o dedo passa primeiro pelas telas de dentro e depois segue para a aba do lado.
 * - Cada aba e cada tela de dentro volta à altura em que parou (`abrirTela.ts`).
 * O módulo inteiro é um componente só (`MODULOS_FIXOS` em App.tsx): trocar de aba não desmonta o topo.
 */
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { alturaGuardada, esqueceAlturas, guardaAltura } from './abrirTela';
import { usePageMonth } from './pageTitle';
import { alturaAoTrocar, vizinha, type AbaDoTopo, type TelaDoTopo } from './topo';
import { Cabecalho, Segmented, StickyHead, useDeslizarDedo } from './ui';

export type { AbaDoTopo } from './topo';

/** O que o topo esconde ao rolar termina com este espaço até as telas de dentro (o `gap` do bloco preso). */
const ESPACO = 12;

const sobe = () => {
  if (window.scrollY > 0) window.scrollTo({ top: 0 });
};
/** Trocou o mês: a lista é outra, todas as telas do módulo voltam ao alto. */
export function voltaAoAlto() {
  esqueceAlturas();
  sobe();
}

interface TopoProps {
  /** Nome do módulo. */
  titulo: string;
  abas: AbaDoTopo[];
  aba: string;
  /** Tela de dentro aberta (null em aba sem telas de dentro). */
  tela?: string | null;
  irPara: (aba: string, tela: string | null) => void;
  /** Linha da data da tela aberta (`MonthNav` ou `WeekNav`), também quando só uma tela de dentro tem: nunca abaixo delas. */
  mes?: ReactNode;
  /** O mês curto, para o título com o topo recolhido. */
  mesCurto?: string | null;
}

export function Topo({ titulo, abas, aba, tela = null, irPara, mes, mesCurto = null }: TopoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const some = useRef<HTMLDivElement>(null);
  const dentro = abas.find((a) => a.value === aba)?.dentro;
  const chave = `${aba}/${tela ?? ''}`;
  const antes = useRef({ aba, chave });
  usePageMonth(mes ? mesCurto : null);
  // Passou para uma tela com data: a linha dela abre aos poucos, para as telas de dentro não pularem.
  const tinhaData = useRef(!!mes);
  const abreData = useRef(false);
  if (mes && !tinhaData.current) abreData.current = true;
  tinhaData.current = !!mes;

  function ir(a: string, t: string | null) {
    if (a === aba && t === tela) {
      guardaAltura(chave);
      return sobe();
    }
    guardaAltura(chave);
    irPara(a, t);
  }
  const abrir = (a: string) => ir(a, a === aba ? tela : (abas.find((x) => x.value === a)?.dentro?.[0].value ?? null));
  useDeslizarDedo(ref, true, (lado) => {
    const p = vizinha(abas, aba, tela, lado);
    if (p) ir(p.aba, p.tela);
  });

  // A altura do que some, para as telas de dentro subirem exatamente até o título.
  useLayoutEffect(() => {
    const el = some.current;
    if (!el) return;
    const mede = () => el.parentElement?.style.setProperty('--some', `${el.offsetHeight + ESPACO}px`);
    mede();
    const olha = new ResizeObserver(mede);
    olha.observe(el);
    return () => olha.disconnect();
  }, []);

  // Trocou de aba ou de tela de dentro: a lista volta para onde estava.
  useLayoutEffect(() => {
    const era = antes.current;
    if (era.chave === chave) return;
    antes.current = { aba, chave };
    const recolhido = era.aba === aba && !!some.current && getComputedStyle(some.current).visibility === 'hidden';
    const bloco = some.current?.parentElement;
    if (recolhido && bloco) {
      // A tela nova pode ter (ou não) a data: escondida, a altura muda sem as telas de dentro saírem do lugar.
      bloco.style.transition = 'none';
      bloco.style.setProperty('--some', `${some.current!.offsetHeight + ESPACO}px`);
      void bloco.offsetHeight;
      bloco.style.transition = '';
    }
    const y = alturaAoTrocar(alturaGuardada(chave), recolhido, (some.current?.offsetHeight ?? 0) + ESPACO);
    // Não foi o dedo que rolou: as barras não somem nem voltam por causa disto.
    if (y > 0) document.body.dataset.jump = '1';
    window.scrollTo(0, y);
    // Lista curta, que não chega até lá: o topo reaparece.
    if (window.scrollY < y && window.scrollY < 64) delete document.body.dataset.jump;
  }, [aba, chave]);

  return (
    <StickyHead className="topo-fixo">
      <div className={`topo-some${abreData.current ? ' abre-data' : ''}`} ref={some}>
        <Cabecalho title={titulo} actions={mes} />
        <div ref={ref} className="topo-abas">
          <Segmented<string> label={titulo} options={abas.map(({ value, label }) => ({ value, label }))} value={aba} onChange={abrir} onSame={() => ir(aba, tela)} />
        </div>
      </div>
      {dentro && <TelasDentro label={abas.find((a) => a.value === aba)!.label} options={dentro} value={tela ?? dentro[0].value} onChange={(t) => ir(aba, t)} />}
    </StickyHead>
  );
}

/** Telas de dentro de uma aba: só o nome, com traço embaixo. Este formato vale só para elas, nunca para as abas. */
function TelasDentro({ label, options, value, onChange }: { label: string; options: TelaDoTopo[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="telas-dentro" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={o.value === value} className={o.value === value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
