/**
 * E69 (parte 2): "Avisos e widgets" (Aviso · Widget · Os dois · Desligado).
 * Regras em `widgets.ts`. (O widget Atalhos dos módulos saiu no E81; o widget Agenda Semana · Mês foi para `modules/AgendaWidgets.tsx`.)
 */
import { useStore } from './store';
import { Segmented, Sheet, notify } from './ui';
import { dualList, MODES, modeOf, setMode, type NoticeMode } from './widgets';
import type { AppData } from './types';

const setNotices = (d: AppData, patch: Partial<AppData['settings']['notices']>): AppData => ({
  ...d,
  settings: { ...d.settings, notices: { ...d.settings.notices, ...patch } },
});

const MODE_TEXT: Record<NoticeMode, string> = {
  aviso: 'vai para o sino',
  widget: 'fica no Início',
  ambos: 'fica no Início e vai para o sino',
  off: 'não aparece',
};

/** Lista "Aviso · Widget · Desligado" do que pode ser os dois (usada na janela e em Configurações › Notificações). */
export function ModesList() {
  const { data, update } = useStore();
  const modes = data.settings.notices.modes;
  const list = dualList(data.settings.hiddenModules);
  function pick(id: string, label: string, m: NoticeMode) {
    const before = modes;
    update((d) => setNotices(d, { modes: setMode(d.settings.notices.modes, id, m) }));
    notify(`${label}: ${MODE_TEXT[m]}`, undefined, { action: { label: 'Desfazer', fn: () => update((d) => setNotices(d, { modes: before })) } });
  }
  return (
    <div className="aw-list">
      {list.map((x) => (
        <div key={x.id} className="aw-row">
          <span className="aw-text">
            <strong>{x.label}</strong>
            <span className="muted small">{x.hint}</span>
          </span>
          <Segmented label={x.label} options={MODES} value={modeOf(modes, x.id)} onChange={(m) => pick(x.id, x.label, m)} />
        </div>
      ))}
    </div>
  );
}

/** Janela "Avisos e widgets": só o que pode ser os dois (o resto sai e volta no Personalizar cartões). */
export function ModesSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="Avisos e widgets" onClose={onClose}>
      <p className="muted small" style={{ marginTop: 0 }}>
        <strong>Aviso</strong> pede ação e vai para o sino. <strong>Widget</strong> só mostra e fica no Início. <strong>Os dois</strong> faz as duas coisas. Aqui estão só as coisas que podem ser os dois.
      </p>
      <ModesList />
      <p className="muted small">Confirmações, backup e sincronização são sempre aviso. Os widgets saem do Início deslizando para a esquerda e voltam em ⋮ › Personalizar cartões.</p>
    </Sheet>
  );
}

