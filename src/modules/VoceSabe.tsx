/**
 * M53.0: "O que o app sabe sobre você" (#/voce/sabe): em cima, o que o app percebeu nos registros (M53.1: em grupos); embaixo, o que a pessoa contou,
 * com o uso de cada resposta. O ⋮ de cada linha corrige ou apaga. As regras ficam em `src/sabe.ts`.
 */
import { Fragment, useMemo, useState } from 'react';
import { Cols } from '../Cols';
import { PageMenuButton } from '../PageMenu';
import { ABOUT_STEPS, LEARN_KINDS } from '../profile';
import { allSo, learnedFacts, notSo, toldFacts, undoOf, type ToldFact } from '../sabe';
import { useStore } from '../store';
import type { AppData } from '../types';
import { Icon, notify, PageHeader } from '../ui';
import { useVisible } from './FecharDia';
import { useQuick } from './Voce';
import { AboutFlow } from './VoceConte';

/** Quantas linhas de "Você contou" aparecem antes do "Ver todas". */
const FIRST = 8;

export function VoceSabe() {
  const { data, update } = useStore();
  const visible = useVisible();
  const learned = useMemo(() => learnedFacts(visible), [visible]);
  const told = toldFacts(data);
  const [all, setAll] = useState(false);
  const quick = useQuick();
  const [about, setAbout] = useState<{ start: number; onlyScores?: boolean } | null>(null);
  const profile = data.profile;
  const hidden = profile.notSo.length;
  const off = LEARN_KINDS.filter((k) => profile.learn.off.includes(k.id));

  function fix(f: ToldFact) {
    const e = f.edit;
    // O menu pequeno (Tempo livre, Dinheiro) abre no mesmo ⋮ que foi tocado.
    if ('quick' in e) quick.open(e.quick, document.querySelector<HTMLElement>(`[data-told="${CSS.escape(f.id)}"] .page-menu-btn`) ?? document.body);
    else if ('scores' in e) setAbout({ start: 0, onlyScores: true });
    else if ('about' in e) setAbout({ start: ABOUT_STEPS.indexOf(e.about) });
    else update(e.run);
  }
  function change(fn: (d: AppData) => AppData, title: string, text: string) {
    const undo = undoOf(data, fn);
    update(fn);
    notify(title, text, { action: { label: 'Desfazer', fn: () => update(undo) } });
  }

  return (
    <>
      <PageHeader title="O que o app sabe" />
      <Cols>
        <section className="card">
          <div className="card-head">
            <h2>O app percebeu</h2>
            {learned.length > 0 && <span className="muted small">{learned.length}</span>}
          </div>
          {learned.length ? (
            LEARN_KINDS.map((k) => {
              const list = learned.filter((f) => f.kind === k.id);
              return (
                list.length > 0 && (
                  <Fragment key={k.id}>
                    <h3 className="know-kind">{k.label}</h3>
                    <ul className="list know-list">
                      {list.map((f) => (
                        <li key={f.id} className="row">
                          <div className="row-body">
                            <span className="row-title">{f.text}</span>
                            <span className="row-meta">{f.from}</span>
                          </div>
                          <PageMenuButton
                            label={`Opções: ${f.text}`}
                            items={[{ id: 'nao', label: 'Não é bem assim', icon: 'x' }]}
                            onPick={() => change(notSo(f.id), 'Certo, o app não conta mais com isso', f.text)}
                          />
                        </li>
                      ))}
                    </ul>
                  </Fragment>
                )
              );
            })
          ) : (
            off.length < LEARN_KINDS.length && <p className="muted small">Ainda é cedo. Com alguns dias de hábitos, práticas, sono e humor registrados, as descobertas aparecem aqui.</p>
          )}
          {off.length > 0 && (
            <p className="muted small know-off">
              {off.length === LEARN_KINDS.length ? 'As observações estão desligadas' : `Desligado: ${off.map((k) => k.label).join(', ')}`}. <a href="#/ajustes/inteligencia">Mudar</a>
            </p>
          )}
          {hidden > 0 && (
            <button type="button" className="link" onClick={() => update(allSo)}>
              {hidden === 1 ? 'Mostrar de novo a que você tirou' : `Mostrar de novo as ${hidden} que você tirou`}
            </button>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h2>Você contou</h2>
            {told.length > 0 && <span className="muted small">{told.length}</span>}
          </div>
          {told.length ? (
            <ul className="list know-list">
              {(all ? told : told.slice(0, FIRST)).map((f) => (
                <li key={f.id} className="row" data-told={f.id}>
                  <div className="row-body">
                    <span className="row-title">{f.text}</span>
                    <span className="row-meta">{f.use}</span>
                  </div>
                  <PageMenuButton
                    label={`Opções: ${f.text}`}
                    items={[
                      { id: 'corrigir', label: 'run' in f.edit ? (f.text.startsWith('Não') ? 'Mudar para "Gostei"' : 'Mudar para "Não é para mim"') : 'Corrigir', icon: 'edit' },
                      { id: 'excluir', label: 'Excluir', icon: 'trash', danger: true },
                    ]}
                    onPick={(id) => (id === 'excluir' ? change(f.erase, 'Excluído', f.text) : fix(f))}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted small">Nada ainda. O que você responder em Conte sobre você aparece aqui, com o uso de cada resposta.</p>
          )}
          {!all && told.length > FIRST && (
            <button type="button" className="btn ghost small block" onClick={() => setAll(true)}>
              Ver todas ({told.length})
            </button>
          )}
        </section>

        <p className="private">
          <Icon name="lock" size={16} /> Fica só neste aparelho e entra no backup.
        </p>
      </Cols>

      {quick.node}
      {about && <AboutFlow start={about.start} onlyScores={about.onlyScores} single={!about.onlyScores} onClose={() => setAbout(null)} />}
    </>
  );
}
