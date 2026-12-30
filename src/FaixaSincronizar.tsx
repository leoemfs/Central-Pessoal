/**
 * 4H: faixa "O acesso ao Google venceu" no topo do Início, quando o acesso do Google venceu.
 * Só no Início e uma vez por dia neste aparelho: o acesso dura 1 hora, e a faixa voltava a cada abertura (C34).
 * Vista hoje (com ou sem o X), só volta amanhã; parada há mais de 1 dia, quem avisa é o sino.
 * Um toque sincroniza (o mesmo do atalho da gaveta). Sem internet não aparece (não dá para entrar no Google).
 */
import { useEffect, useState, useSyncExternalStore } from 'react';
import { loadGis, useCloud } from './cloud';
import { syncShortcut } from './modules/Mais';
import { Icon } from './ui';
import { todayISO } from './utils';

/** Último dia em que a faixa apareceu, só neste aparelho. */
const DAY_KEY = 'central-pessoal:faixa-google';

function lastDay(): string | null {
  try {
    return localStorage.getItem(DAY_KEY);
  } catch {
    return null;
  }
}
function saveDay(day: string) {
  try {
    localStorage.setItem(DAY_KEY, day);
  } catch {
    /* sem armazenamento: vale até sair do Início */
  }
}

const onNet = (fn: () => void) => {
  window.addEventListener('online', fn);
  window.addEventListener('offline', fn);
  return () => {
    window.removeEventListener('online', fn);
    window.removeEventListener('offline', fn);
  };
};

export function FaixaSincronizar() {
  const cloud = useCloud();
  const online = useSyncExternalStore(onNet, () => navigator.onLine !== false);
  const today = todayISO();
  /** O dia em que ela está à mostra agora (some ao sair do Início, porque a faixa sai da tela). */
  const [day, setDay] = useState<string | null>(null);
  const expired = cloud?.status === 'reconectar' && online;
  useEffect(() => {
    if (!expired || lastDay() === today) return;
    saveDay(today);
    setDay(today);
  }, [expired, today]);
  const show = expired && day === today;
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
        Sincronizar
      </button>
      <button type="button" className="icon-btn" aria-label="Fechar o aviso" onClick={() => setDay(null)}>
        <Icon name="x" size={16} />
      </button>
    </div>
  );
}
