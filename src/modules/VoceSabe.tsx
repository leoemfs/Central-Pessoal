/**
 * M53.0: "O que o app sabe sobre você" (#/voce/sabe): em cima, o que o app percebeu nos registros; embaixo, o que a pessoa contou,
 * com o uso de cada resposta. O ⋮ de cada linha corrige ou apaga. As regras ficam em `src/sabe.ts`.
 */
import { useState } from 'react';
import { Cols } from '../Cols';
import { PageMenuButton } from '../PageMenu';
import { ABOUT_STEPS, setLikeOff } from '../profile';
import { allSo, learnedFacts, notSo, toldFacts, undoOf, type QuickKey, type ToldFact } from '../sabe';
import { useStore } from '../store';
import type { AppData } from '../types';
import { Icon, notify, PageHeader } from '../ui';
import { useVisible } from './FecharDia';
import { QuickSheet } from './Voce';
import { AboutFlow } from './VoceConte';

/** Quantas linhas de "Você contou" aparecem antes do "Ver todas". */
const FIRST = 8;

export function VoceSabe() {
  const { data, update } = useStore();
  const visible = useVisible();
  const learned = learnedFacts(visible);
  const told = toldFacts(data);
  const [all, setAll] = useState(false);
  const [quick, setQuick] = useState<QuickKey | null>(null);
  const [about, setAbout] = useState<{ start: number; onlyScores?: boolean } | null>(null);
  const profile = data.profile;
  const hidden = profile.notSo.length;

  function fix(f: ToldFact) {
    const e = f.edit;
    if ('quick' in e) setQuick(e.quick);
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
            <ul className="list know-list">
              {learned.map((f) => (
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
          ) : (
            <p className="muted small">Ainda é cedo. Com alguns dias de humor, e respondendo "Como você está agora?" no fim das práticas, as descobertas aparecem aqui.</p>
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
                <li key={f.id} className="row">
                  <div className="row-body">
                    <span className="row-title">{f.text}</span>
                    <span className="row-meta">{f.use}</span>
                  </div>
                  <PageMenuButton
                    label={`Opções: ${f.text}`}
                    items={[
                      { id: 'corrigir', label: 'run' in f.edit ? (f.text.startsWith('Não') ? 'Mudar para "Gostei"' : 'Mudar para "Não é para mim"') : 'Corrigir', icon: 'edit' },
                      { id: 'apagar', label: 'Apagar', icon: 'trash' },
                    ]}
                    onPick={(id) => (id === 'apagar' ? change(f.erase, 'Apagado', f.text) : fix(f))}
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
          {profile.practiceLikes.off && (
            <button type="button" className="link" onClick={() => { update(setLikeOff(false)); notify('Combinado', 'O app volta a perguntar se você gostou, uma vez por prática.'); }}>
              Voltar a perguntar se gostei das práticas
            </button>
          )}
        </section>

        <p className="private">
          <Icon name="lock" size={16} /> Fica só neste aparelho e entra no backup.
        </p>
      </Cols>

      {quick && <QuickSheet key={quick} open={quick} onClose={() => setQuick(null)} />}
      {about && <AboutFlow start={about.start} onlyScores={about.onlyScores} single={!about.onlyScores} onClose={() => setAbout(null)} />}
    </>
  );
}
