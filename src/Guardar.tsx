import { useState } from 'react';
import { linkName } from './assistir';
import { forgetShared, lembraOnde, ondeGuardou } from './compartilhado';
import { destinoProvavel, guardar, itensDe, listasPara, nomeDe, siteDe, type Compartilhado, type Destino } from './guardar';
import { go } from './router';
import { useStore } from './store';
import type { AppData } from './types';
import { Chips, Icon, notify, Sheet, type IconName } from './ui';
import { todayISO, uid } from './utils';

const ONDE: { id: Destino; label: string; icon: IconName }[] = [
  { id: 'nota', label: 'Nota', icon: 'note' },
  { id: 'tarefa', label: 'Tarefa', icon: 'tasks' },
  { id: 'lista', label: 'Lista', icon: 'listChecks' },
  { id: 'filme', label: 'Filme ou série', icon: 'play' },
];
const FEITO = { nota: 'Nota guardada', tarefa: 'Tarefa criada', lista: 'Na lista' };

/** M81: o que veio do Compartilhar do celular. Já abre com o destino mais provável marcado. */
export function GuardarSheet({ item, onClose }: { item: Compartilhado; onClose: () => void }) {
  const { data, update } = useStore();
  const [onde, setOnde] = useState<Destino>(() => destinoProvavel(data, item, todayISO(), ondeGuardou()));
  const listas = listasPara(data);
  const [listId, setListId] = useState<string | null>(listas[0]?.list.id ?? null);
  const [junto, setJunto] = useState('');
  const itens = onde === 'lista' ? itensDe(data, item, todayISO()) : [];
  const nome = nomeDe(item);
  const resto = item.title && item.text ? item.text : item.text.split('\n').slice(1).filter(Boolean).join(' · ');

  const sai = () => {
    forgetShared();
    onClose();
  };
  const salvar = () => {
    lembraOnde(siteDe(item), onde);
    if (onde === 'filme') {
      onClose(); // o que chegou continua guardado: o formulário de filme lê dali
      return go('listas/compartilhado');
    }
    const [hoje, now] = [todayISO(), new Date().toISOString()];
    const ids = Array.from({ length: itens.length + 2 }, uid);
    // Os mesmos ids nas duas contas (a gravação e o desfazer).
    const roda = (d: AppData) => {
      let i = 0;
      return guardar(d, item, onde, junto, listId, hoje, now, () => ids[i++] ?? uid());
    };
    let undo = roda(data).undo;
    update((d) => {
      const r = roda(d);
      undo = r.undo;
      return r.data;
    });
    const lista = listas.find((l) => l.list.id === listId)?.list.name ?? 'Mercado';
    const quantos = itens.length + (junto.trim() ? 1 : 0);
    notify(FEITO[onde], onde === 'lista' ? `${quantos} ${quantos === 1 ? 'item' : 'itens'} · ${lista}` : nome.slice(0, 90), { action: { label: 'Desfazer', fn: () => update((d) => undo(d)) } });
    sai();
  };

  return (
    <Sheet
      title="Guardar no MyKhaos"
      onClose={sai}
      footer={
        <div className="btn-row">
          <button type="button" className="btn soft" onClick={sai}>Cancelar</button>
          <button type="button" className="btn primary" onClick={salvar}>{onde === 'filme' ? 'Continuar' : 'Salvar'}</button>
        </div>
      }
    >
      <div className="gd-item">
        <strong>{nome}</strong>
        {resto && <span className="gd-text">{resto}</span>}
        {item.link && <span className="muted small">{linkName(item.link)}</span>}
      </div>
      <div className="field">
        <span className="field-label">Onde guardar?</span>
        <Chips
          label="Onde guardar"
          value={onde}
          onChange={setOnde}
          options={ONDE.map((o) => ({ value: o.id, label: <><Icon name={o.icon} size={17} /> {o.label}</> }))}
        />
      </div>
      {onde === 'lista' && (
        <div className="field">
          <span className="field-label">Em qual lista?</span>
          {listas.length > 0 ? (
            <Chips label="Em qual lista" value={listId} onChange={setListId} options={listas.map((l) => ({ value: l.list.id, label: l.list.name }))} />
          ) : (
            <p className="muted small">Vai criar a lista Mercado.</p>
          )}
          <p className="muted small">
            {itens.length > 1 ? `${itens.length} itens: ${itens.join(' · ')}` : item.link ? 'A lista guarda só o nome, sem o link. Para guardar o link, escolha Nota ou Tarefa.' : `1 item: ${itens[0] ?? nome}`}
          </p>
        </div>
      )}
      {onde !== 'filme' && (
        <input
          className="input"
          value={junto}
          onChange={(e) => setJunto(e.target.value)}
          aria-label="Escrever algo junto (opcional)"
          placeholder={onde === 'tarefa' ? 'O que fazer e quando (opcional)' : onde === 'lista' ? 'Outro item (opcional)' : 'Escrever algo junto (opcional)'}
          autoComplete="off"
        />
      )}
    </Sheet>
  );
}
