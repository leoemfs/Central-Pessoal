import { useEffect, useState } from 'react';
import type { ViewProps } from '../App';
import { cleanAddress } from '../router';
import { Segmented } from '../ui';
import { ObjetivosPage } from './Objetivos';
import { Revisao } from './Revisao';
import { Voce } from './Voce';

/**
 * PE2 (15/12): Objetivos + Você + Revisão = Evolução (id interno `objetivos`).
 * Abas Metas · Revisões · Perfil. Endereços: #/objetivos (Metas), #/objetivos/revisoes, #/objetivos/perfil;
 * os antigos #/revisao e #/voce (com /conte e /sugestoes) abrem a aba certa.
 */
type Tab = 'metas' | 'revisoes' | 'perfil';
const METAS_SUBS = ['menu', 'carreira', 'voce', 'area-carreira', 'area-voce'];

export function evolucaoTab(path: string, sub: string): Tab | null {
  if (path === 'revisao' || sub === 'revisoes' || sub.startsWith('revisoes/')) return 'revisoes';
  if (path === 'voce' || sub === 'perfil' || sub === 'conte' || sub === 'sugestoes') return 'perfil';
  if (METAS_SUBS.includes(sub) || (path === 'objetivos' && !sub)) return 'metas';
  return null;
}

export function Evolucao({ route }: ViewProps) {
  const [tab, setTab] = useState<Tab>(() => evolucaoTab(route.path, route.sub) ?? 'metas');
  // M76: o aviso "Confira seus rituais" abre a revisão na semana certa (#/objetivos/revisoes/AAAA-MM-DD).
  const weekOf = (sub: string) => /^revisoes\/(\d{4}-\d{2}-\d{2})$/.exec(sub)?.[1];
  const [week, setWeek] = useState(() => weekOf(route.sub));
  useEffect(() => {
    if (route.sub.startsWith('revisoes')) setWeek(weekOf(route.sub));
    const t = evolucaoTab(route.path, route.sub);
    if (t) setTab(t);
    if (route.sub.startsWith('revisoes') || route.sub === 'perfil') cleanAddress(route.path);
  }, [route.n, route.path, route.sub]);

  const tabs = (
    <Segmented
      label="Parte de Evolução"
      swipe
      value={tab}
      onChange={setTab}
      options={[
        { value: 'metas', label: 'Metas' },
        { value: 'revisoes', label: 'Revisões' },
        { value: 'perfil', label: 'Perfil' },
      ]}
    />
  );
  if (tab === 'revisoes') return <Revisao key={week ?? ''} tabs={tabs} week={week} />;
  if (tab === 'perfil') return <Voce route={route} tabs={tabs} />;
  return <ObjetivosPage route={route} tabs={tabs} />;
}
