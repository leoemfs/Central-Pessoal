/**
 * N14 (parte 1): Configurações › Notificações.
 * Avisos dos módulos (Aviso · Widget · Desligado) e Toques do dia (liga/desliga e horário),
 * com o máximo por dia e o silêncio. Regras em `toques.ts`.
 */
import { useStore } from '../store';
import { Segmented, Toggle } from '../ui';
import { ModesList } from '../AvisosWidgets';
import { MAX_OPTIONS, TOQUES, toqueTimeLabel } from '../toques';
import type { AppData, ToqueId, ToquesSettings } from '../types';

const setToques = (d: AppData, fn: (t: ToquesSettings) => ToquesSettings): AppData => ({
  ...d,
  settings: { ...d.settings, notices: { ...d.settings.notices, toques: fn(d.settings.notices.toques) } },
});

export function NotificacoesPage({ hit }: { hit: string | null }) {
  const { data, update } = useStore();
  const st = data.settings.notices.toques;
  const hidden = data.settings.hiddenModules;
  const list = TOQUES.filter((t) => !t.mod || !hidden.includes(t.mod));
  const setItem = (id: ToqueId, patch: Partial<ToquesSettings['items'][ToqueId]>) =>
    update((d) => setToques(d, (t) => ({ ...t, items: { ...t.items, [id]: { ...t.items[id], ...patch } } })));
  const setQuiet = (patch: Partial<ToquesSettings['quiet']>) => update((d) => setToques(d, (t) => ({ ...t, quiet: { ...t.quiet, ...patch } })));

  return (
    <>
      <h3 className="set-block" id="aj-avisos">
        Avisos dos módulos
      </h3>
      <p className="muted small set-note">Pedem ação e vão para o sino. Escolha o que vira aviso, o que fica no Início como widget e o que não aparece.</p>
      <div className={`set-group nf-modes${hit === 'avisos' ? ' hit' : ''}`}>
        <ModesList />
      </div>

      <h3 className="set-block" id="aj-toques">
        Toques do dia
      </h3>
      <p className="muted small set-note">Lembretes leves, sem cobrança, que aparecem no sino na hora marcada. O que você já fez no dia não é lembrado.</p>
      <div className={`set-group${hit === 'toques' ? ' hit' : ''}`}>
        {list.map((t) => {
          const it = st.items[t.id];
          return (
            <div key={t.id} className="set-line set-switch nf-toque">
              <div className="set-text">
                <strong>{t.label}</strong>
                {t.id === 'frase' ? (
                  <span className="set-desc">{toqueTimeLabel(t.id, '')}</span>
                ) : (
                  <input type="time" className="nf-time" value={it.time} aria-label={`Horário: ${t.label}`} onChange={(e) => e.target.value && setItem(t.id, { time: e.target.value })} />
                )}
                {t.id === 'jornada' && !data.journey.avatar && <span className="set-desc">Aparece depois de criar o personagem.</span>}
              </div>
              <Toggle checked={it.on} onChange={(on) => setItem(t.id, { on })} label={t.label} />
            </div>
          );
        })}
      </div>

      <div className={`set-group${hit === 'silencio' ? ' hit' : ''}`} id="aj-silencio">
        <div className="set-line">
          <div className="set-line-head fixed">
            <span className="set-line-label">No máximo por dia</span>
          </div>
          <div className="set-line-body">
            <Segmented<string>
              label="No máximo por dia"
              value={String(st.max)}
              onChange={(v) => update((d) => setToques(d, (t) => ({ ...t, max: Number(v) })))}
              options={MAX_OPTIONS.map((n) => ({ value: String(n), label: String(n) }))}
            />
          </div>
        </div>
        <div className="set-line set-switch nf-toque">
          <div className="set-text">
            <strong>Silêncio</strong>
            {st.quiet.on ? (
              <span className="nf-quiet">
                <input type="time" className="nf-time" value={st.quiet.from} aria-label="Silêncio: começa" onChange={(e) => e.target.value && setQuiet({ from: e.target.value })} />
                <span className="muted small">às</span>
                <input type="time" className="nf-time" value={st.quiet.to} aria-label="Silêncio: termina" onChange={(e) => e.target.value && setQuiet({ to: e.target.value })} />
              </span>
            ) : (
              <span className="set-desc">Desligado: os toques podem aparecer a qualquer hora.</span>
            )}
          </div>
          <Toggle checked={st.quiet.on} onChange={(on) => setQuiet({ on })} label="Silêncio" />
        </div>
      </div>
      <p className="muted small set-note">Com o app fechado o celular ainda não avisa: isso vem com o app Android.</p>
    </>
  );
}
