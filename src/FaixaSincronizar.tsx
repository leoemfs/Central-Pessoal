/**
 * 4H: faixa "Sincronizar agora" no topo de qualquer tela, quando o acesso do Google venceu.
 * Um toque sincroniza (o mesmo do atalho da gaveta). O X fecha até abrir o app de novo ou o acesso vencer outra vez.
 * Sem internet não aparece (não dá para entrar no Google), nem em Contas e sincronização, que já tem o botão.
 */
import { useEffect, useState, useSyncExternalStore } from 'react';
import { loadGis, useCloud } from './cloud';
import { syncShortcut } from './modules/Mais';
import { Icon } from './ui';

const onNet = (fn: () => void) => {
  window.addEventListener('online', fn);
  window.addEventListener('offline', fn);
  return () => {
    window.removeEventListener('online', fn);
    window.removeEventListener('offline', fn);
  };
};

export function FaixaSincronizar({ off }: { off: boolean }) {
  const cloud = useCloud();
  const online = useSyncExternalStore(onNet, () => navigator.onLine !== false);
  /** Última sincronização quando o X foi tocado: sincronizou depois disso, a faixa pode voltar. */
  const [closed, setClosed] = useState<string | null>(null);
  const last = cloud?.lastSavedAt ?? 'nunca';
  const show = cloud?.status === 'reconectar' && online && !off && closed !== last;
  // Carrega o script do Google antes do toque, para a janela abrir na hora.
  useEffect(() => {
    if (show) loadGis().catch(() => undefined);
  }, [show]);
  if (!show) return null;
  return (
    <div className="sync-strip" role="status">
      <Icon name="cloud" size={18} />
      <span className="sync-strip-text">O acesso ao Google venceu</span>
      <button type="button" className="btn primary small" onClick={() => void syncShortcut(true)}>
        Sincronizar agora
      </button>
      <button type="button" className="icon-btn" aria-label="Fechar o aviso" onClick={() => setClosed(last)}>
        <Icon name="x" size={16} />
      </button>
    </div>
  );
}
