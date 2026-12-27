import { useEffect, useState } from 'react';

/** Mantém a tela acesa enquanto `on`. O navegador solta ao trocar de app; ao voltar, pede de novo. Devolve se está acesa. */
export function useAwake(on: boolean): boolean {
  const [awake, setAwake] = useState(false);
  useEffect(() => {
    if (!on || !navigator.wakeLock) return;
    let lock: WakeLockSentinel | null = null;
    let gone = false;
    const hold = async () => {
      if (gone || document.visibilityState !== 'visible' || (lock && !lock.released)) return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (gone) return void next.release();
        lock = next;
        setAwake(true);
        next.addEventListener('release', () => !gone && setAwake(false));
      } catch {
        /* bateria fraca ou sem permissão: segue sem */
      }
    };
    void hold();
    document.addEventListener('visibilitychange', hold);
    return () => {
      gone = true;
      document.removeEventListener('visibilitychange', hold);
      void lock?.release();
      setAwake(false);
    };
  }, [on]);
  return awake;
}
