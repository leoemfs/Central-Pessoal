import { useEffect, useState, type CSSProperties } from 'react';
import { exportToDrive, GOOGLE_CLIENT_ID, loadGis, useCloud } from '../cloud';
import { EXPORT_FOLDER, type ExportFile } from '../drive';
import { go } from '../router';
import { Icon, notify } from '../ui';

/** N9.4: botão que põe um arquivo na pasta visível "Central Pessoal" do Drive (backup e currículo). */
export function ExportarDrive({ label, make, blocked, before, onDone, className = '', style }: { label: string; make: () => Promise<ExportFile>; blocked?: () => boolean; /** Passo antes de salvar (ex.: pedir a senha); chama `run` para seguir. */ before?: (run: () => void) => void; onDone?: () => void; className?: string; style?: CSSProperties }) {
  const cloud = useCloud();
  const [working, setWorking] = useState(false);
  // Carrega o script do Google antes do toque, para a janela de permissão abrir na hora.
  useEffect(() => {
    if (GOOGLE_CLIENT_ID && cloud) loadGis().catch(() => undefined);
  }, [!!cloud]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!GOOGLE_CLIENT_ID) return null;

  function start() {
    if (blocked?.()) return;
    if (!cloud) return notify('Falta a conta Google', 'Entre com o Google para salvar no seu Drive.', { action: { label: 'Entrar', fn: () => go('ajustes/conta') } });
    if (before) before(() => void run());
    else void run();
  }

  async function run() {
    setWorking(true);
    const r = await exportToDrive(make);
    setWorking(false);
    if (r.result === 'ok') {
      onDone?.();
      notify('Salvo no Drive', `Na pasta "${EXPORT_FOLDER}".`, { action: { label: 'Abrir', fn: () => void window.open(`https://drive.google.com/drive/folders/${r.folder}`, '_blank', 'noopener') } });
    } else if (r.result === 'cancelado') notify('Não salvou no Drive', 'Na janela do Google, deixe marcada a permissão do Drive e toque em Continuar.');
    else if (r.result === 'offline') notify('Sem internet', 'Conecte e tente de novo.');
    else notify('Não deu para salvar no Drive', 'Tente de novo daqui a pouco.');
  }

  return (
    <button type="button" className={`btn ${className}`} style={style} onClick={start} disabled={working}>
      <Icon name="cloud" size={18} /> {working ? 'Salvando…' : label}
    </button>
  );
}
