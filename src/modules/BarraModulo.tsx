import { useState } from 'react';
import { MODULE_BARS, barItems, normalizeModuleTools, placeTool, toolOptions, type ModuleTools } from '../moduleBar';
import { isHidden } from '../setup';
import { useStore } from '../store';
import { Chips, Icon, notify, PageHeader, Segmented, type IconName } from '../ui';

/** E62: Configurações › Barras e navegação › Barra do módulo: as ferramentas da esquerda e da direita de cada módulo. */
export function BarraModulo() {
  const { data, update } = useStore();
  const bars = MODULE_BARS.filter((b) => !isHidden(data, b.id));
  const [picked, setPicked] = useState('');
  const [side, setSide] = useState<0 | 1>(0);
  const bar = bars.find((b) => b.id === picked) ?? bars[0];
  if (!bar) return <PageHeader title="Barra do módulo" />;

  const tools = data.settings.moduleTools;
  const { items, home } = barItems(bar, tools);
  const save = (next: ModuleTools) => update((d) => ({ ...d, settings: { ...d.settings, moduleTools: next } }));
  const sideOf = (slot: number): 0 | 1 => (slot === 0 ? 0 : 1);
  const now = side === 0 ? items[0] : items[2];
  const other = side === 0 ? items[2] : items[0];

  function pick(id: string, label: string) {
    const r = placeTool(tools, bar.id, side, id);
    if (r.tools === tools) return;
    save(r.tools);
    if (r.swapped) notify('Trocaram de lado', `${label} e ${now.label}.`);
  }

  return (
    <>
      <PageHeader title="Barra do módulo" tabs={<Chips<string> filter label="Módulo" value={bar.id} onChange={setPicked} options={bars.map((b) => ({ value: b.id, label: b.name }))} />} />
      {data.settings.barMode === 'fixa' && <p className="muted small set-note">Vale só na barra Dinâmica. Na Fixa, a barra mostra sempre os seus 3 módulos.</p>}
      <section className="card">
        <h3 className="pz-title first">Como fica a barra</h3>
        <div className="bar-draw" role="group" aria-label={`Barra de ${bar.name}`}>
          <span className="bd-end" aria-hidden="true">
            <Icon name="home" size={22} />
          </span>
          <div className="bd-mid">
            {items.map((it, i) =>
              i === home ? (
                <span key={it.id} className="bd-slot fixed">
                  <Icon name={it.icon as IconName} size={22} />
                  <small>{it.label}</small>
                </span>
              ) : (
                <button key={it.id} type="button" className={`bd-slot${sideOf(i) === side ? '' : ' idle'}`} aria-pressed={sideOf(i) === side} aria-label={`${i === 0 ? 'Esquerda' : 'Direita'}: ${it.label}`} onClick={() => setSide(sideOf(i))}>
                  <Icon name={it.icon as IconName} size={22} />
                  <small>{it.label}</small>
                </button>
              ),
            )}
          </div>
          <span className="bd-end plus" aria-hidden="true">
            <Icon name="plus" size={22} />
          </span>
        </div>
        <p className="muted small" style={{ margin: 0 }}>O meio é sempre a casa do módulo.</p>
      </section>

      <Segmented<'0' | '1'>
        label="Lado da barra"
        value={side === 0 ? '0' : '1'}
        onChange={(v) => setSide(v === '0' ? 0 : 1)}
        options={[
          { value: '0', label: 'Esquerda' },
          { value: '1', label: 'Direita' },
        ]}
      />
      <div className="mg-grid tool-grid" role="radiogroup" aria-label={side === 0 ? 'Ferramenta da esquerda' : 'Ferramenta da direita'}>
        {toolOptions(bar).map((t) => (
          <button key={t.id} type="button" role="radio" aria-checked={t.id === now.id} className={`mg-cell${t.id === now.id ? ' on' : ''}`} onClick={() => pick(t.id, t.label)}>
            <span className="mg-icon">
              <Icon name={t.icon as IconName} size={24} />
            </span>
            <span className="mg-name">{t.label}</span>
            {t.id === other.id && <small className="muted">{side === 0 ? 'na direita' : 'na esquerda'}</small>}
          </button>
        ))}
      </div>
      <p className="muted small set-note">Escolher a que já está do outro lado troca as duas. No celular, a ferramenta que sair da barra fica no ⋮ do módulo.</p>
      {normalizeModuleTools(tools)[bar.id] && (
        <button
          type="button"
          className="btn block"
          onClick={() => {
            const { [bar.id]: _old, ...rest } = tools;
            save(rest);
          }}
        >
          <Icon name="restore" size={18} /> Voltar ao padrão
        </button>
      )}
    </>
  );
}
