/**
 * M62: Seu retrato. O cartão no Perfil (até 3 frases, no máximo 1 de cada assunto) e a tela (#/voce/retrato), com Humor, Hábitos,
 * Conquistas e Desejado × vivido. As regras ficam em `src/retrato.ts` e `src/retratoVivido.ts`.
 * O ⋮ de cada frase tira ela ("Não é bem assim"), como em O que o app sabe.
 */
import { useMemo } from 'react';
import { Cols } from '../Cols';
import { PageMenuButton } from '../PageMenu';
import { blockPeriod, emptyReason, RETRATO, retratoBlocks, retratoCard, retratoFacts, type RetratoBlock, type RetratoFact } from '../retrato';
import { notSo, showAgain, undoOf } from '../sabe';
import { useStore } from '../store';
import { Icon, notify, PageHeader } from '../ui';
import { useVisible } from './FecharDia';

const TITLE: Record<RetratoBlock, string> = { humor: 'Humor', habitos: 'Hábitos', conquistas: 'Conquistas', desejado: 'Desejado × vivido' };
const EMPTY: Record<RetratoBlock, { cedo: string; nada: string }> = {
  humor: { cedo: 'Ainda é cedo. Com umas 3 semanas de humor anotado, as frases aparecem aqui.', nada: 'Nenhum padrão claro por enquanto. Quando algo se repetir, a frase aparece aqui.' },
  habitos: { cedo: 'Ainda é cedo. Com umas 4 semanas de hábitos ou práticas, as frases aparecem aqui.', nada: 'Nenhuma mudança que chame a atenção. Quando algo virar costume ou parar, a frase aparece aqui.' },
  conquistas: { cedo: 'Ainda é cedo. Com 3 metas, caixinhas ou estudos concluídos, as frases aparecem aqui.', nada: 'Nenhum padrão claro por enquanto. Quando algo se repetir, a frase aparece aqui.' },
  desejado: { cedo: '', nada: 'Nada claro por enquanto. Quando os seus registros mostrarem algo sobre o que você quer, a frase aparece aqui.' },
};
/** Nos dois primeiros, quantas frases; nos outros, o período (que não é o mesmo). */
const COUNTED: RetratoBlock[] = ['humor', 'habitos'];

function useFacts(): RetratoFact[] {
  const visible = useVisible();
  return useMemo(() => retratoFacts(visible), [visible]);
}

function Fact({ f, onRemove }: { f: RetratoFact; onRemove?: () => void }) {
  return (
    <li className="rt-fact">
      <span className={`sug-icon rt-icon${f.warn ? ' warn' : ''}`}>
        <Icon name={f.icon} size={20} />
      </span>
      <div className="row-body">
        <span className="rt-text">{f.text.split('**').map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}</span>
        <span className="row-meta">{f.from}</span>
      </div>
      {onRemove && <PageMenuButton label={`Opções: ${f.text.replace(/\*\*/g, '')}`} items={[{ id: 'nao', label: 'Não é bem assim', icon: 'x' }]} onPick={onRemove} />}
    </li>
  );
}

/** O cartão no Perfil: sem nenhuma frase, não aparece. */
export function RetratoCard() {
  const facts = useFacts();
  if (!facts.length) return null;
  return (
    <section className="card">
      <div className="card-head">
        <h2>Seu retrato</h2>
      </div>
      <ul className="list">
        {retratoCard(facts).map((f) => (
          <Fact key={f.id} f={f} />
        ))}
      </ul>
      <a className="btn small block" style={{ marginTop: 12 }} href="#/voce/retrato">
        Ver o retrato
      </a>
    </section>
  );
}

export function VoceRetrato() {
  const { data, update } = useStore();
  const visible = useVisible();
  const facts = useFacts();
  const blocks = retratoBlocks(visible);
  const hidden = data.profile.notSo.filter((id) => id.startsWith(RETRATO)).length;

  function remove(f: RetratoFact) {
    const fn = notSo(f.id);
    const undo = undoOf(data, fn);
    update(fn);
    notify('Certo, a frase saiu', f.text.replace(/\*\*/g, ''), { action: { label: 'Desfazer', fn: () => update(undo) } });
  }

  return (
    <>
      <PageHeader title="Seu retrato" />
      <Cols>
        {blocks.map((b) => {
          const list = facts.filter((f) => f.block === b);
          const why = list.length ? null : emptyReason(visible, b);
          return (
            <section key={b} className="card">
              <div className="card-head">
                <h2>{TITLE[b]}</h2>
                {list.length > 0 && <span className="muted small">{COUNTED.includes(b) ? list.length : blockPeriod(data, b)}</span>}
              </div>
              {why === null ? (
                <>
                  <ul className="list">
                    {list.map((f) => (
                      <Fact key={f.id} f={f} onRemove={() => remove(f)} />
                    ))}
                  </ul>
                  {b === 'conquistas' && (
                    <a className="btn small block" style={{ marginTop: 12 }} href="#/historia">
                      Ver em Sua história
                    </a>
                  )}
                </>
              ) : why === 'contar' ? (
                <p className="muted small">
                  Conte o que você quer melhorar e o app compara com o que você fez. <a href="#/voce">Responder</a>
                </p>
              ) : why === 'desligado' ? (
                <p className="muted small">
                  As observações deste assunto estão desligadas. <a href="#/ajustes/inteligencia">Mudar</a>
                </p>
              ) : (
                <p className="muted small">{EMPTY[b][why]}</p>
              )}
            </section>
          );
        })}
        {!blocks.length && (
          <section className="card">
            <p className="muted small">O retrato usa módulos que agora estão guardados ou trancados.</p>
          </section>
        )}
        {hidden > 0 && (
          <p className="rt-again">
            <button type="button" className="link" onClick={() => update(showAgain(RETRATO))}>
              {hidden === 1 ? 'Mostrar de novo a que você tirou' : `Mostrar de novo as ${hidden} que você tirou`}
            </button>
          </p>
        )}
        <p className="private">
          <Icon name="lock" size={16} /> Calculado neste aparelho, sem internet e sem IA.
        </p>
      </Cols>
    </>
  );
}
