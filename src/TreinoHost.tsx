import { lazy, Suspense, useEffect, useState } from 'react';
import { TREINAR, type PedidoTreino } from './vozHold';

const TreinoVoz = lazy(() => import('./modules/VozTreino').then((m) => ({ default: m.TreinoVoz })));

/** M88: fica no App e abre o treino da voz quando pedido (`abrirTreino`), no tutorial da barra ou em Como usar o app. */
export function TreinoHost() {
  const [pedido, setPedido] = useState<PedidoTreino | null>(null);
  useEffect(() => {
    const abre = (e: Event) => setPedido((e as CustomEvent<PedidoTreino>).detail);
    window.addEventListener(TREINAR, abre);
    return () => window.removeEventListener(TREINAR, abre);
  }, []);
  if (!pedido) return null;
  return (
    <Suspense fallback={null}>
      <TreinoVoz pedido={pedido} onClose={() => setPedido(null)} />
    </Suspense>
  );
}
