import { useStore } from '../store';
import { go } from '../router';
import { Icon } from '../ui';
import { cameFrom } from '../veioDe';

/** I7: na ficha da tarefa ou do compromisso, o caminho de volta para a nota, o registro ou a reunião. */
export function VeioDe({ from, onLeave }: { from?: string; onLeave: () => void }) {
  const { data } = useStore();
  const back = cameFrom(data, from);
  if (!back) return null;
  return (
    <button type="button" className="row people-btn" onClick={() => { onLeave(); go(back.to); }}>
      <Icon name="link" size={20} />
      <span className="row-body">
        <span className="row-title">{back.name}</span>
        <span className="row-meta">{back.label}</span>
      </span>
      <Icon name="right" size={18} />
    </button>
  );
}
