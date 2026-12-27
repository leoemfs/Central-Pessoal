import { useEffect, useMemo, useRef, useState } from 'react';
import { isProtected } from '../../backupSenha';
import { countText, deletedHere, findConflicts, importStudyFile, mergeStudyFile, newIds, readStudyFile, studyCounts, studyFile, withoutIds, type Choice, type Conflict, type Counts, type StudyFileData } from '../../estudosArquivo';
import { useStore } from '../../store';
import type { StudyData } from '../../types';
import { Icon, PageHeader, Toggle } from '../../ui';
import { formatDateTime, todayISO } from '../../utils';
import { ExportarDrive } from '../ExportarDrive';
import { AbrirComSenha } from '../SenhaBackup';
import { nowISO, Path } from './shared';

const fileName = () => `mykhaos-estudos-${todayISO()}.json`;

/** #/estudos/arquivo: levar Estudos num arquivo e juntar o que vem de outro aparelho (N11.4). */
export function ArquivoPage() {
  const { full, update, absorb } = useStore();
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [locked, setLocked] = useState<{ name: string; text: string } | null>(null);
  const [picked, setPicked] = useState<{ name: string; file: StudyFileData } | null>(null);
  const [done, setDone] = useState<{ added: Counts; updated: Counts; before: StudyData } | null>(null);
  // Itens de uma importação desfeita: escolher o arquivo de novo traz todos, sem tratá-los como excluídos.
  const [undone, setUndone] = useState<string[]>([]);
  const mine = useMemo(() => countText(studyCounts(full.study)), [full.study]);
  const attached = full.study.books.length > 0 || full.study.notebooks.some((n) => n.pages.some((p) => !!p.files?.length || !!p.audios?.length));
  const make = () => new Blob([studyFile(full, nowISO())], { type: 'application/json' });

  function save() {
    const url = URL.createObjectURL(make());
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName();
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    setSaved(true);
  }

  function read(name: string, text: string) {
    setDone(null);
    setPicked(null);
    setError('');
    if (isProtected(text)) return setLocked({ name, text });
    const file = readStudyFile(text);
    if (typeof file === 'string') setError(file);
    else setPicked({ name, file });
  }

  function undo() {
    if (!done) return;
    const { before } = done;
    setUndone((ids) => [...ids, ...newIds(before, full.study)]);
    update((d) => ({ ...d, study: before }));
    setDone(null);
  }

  return (
    <>
      <Path items={[{ label: 'Estudos', to: 'estudos' }, { label: 'Exportar e importar' }]} />
      <PageHeader title="Exportar e importar" />

      <section className="card st-arq">
        <div className="card-head">
          <h2>Exportar</h2>
        </div>
        <p className="muted small">{mine ? <>Vai no arquivo: {mine}.</> : 'Ainda não há nada em Estudos para exportar.'}</p>
        {mine && (
          <>
            <button type="button" className="btn primary block" onClick={save}>
              <Icon name="download" size={18} /> Exportar Estudos
            </button>
            <ExportarDrive label="Exportar para o Drive" className="block" make={async () => ({ name: fileName(), blob: make() })} />
            {saved && (
              <p className="small" role="status">
                Pronto: está nos downloads. No outro aparelho, abra esta mesma tela e escolha o arquivo.
              </p>
            )}
            {attached && <p className="muted small">Os PDFs, livros, áudios e outros arquivos anexados não vão junto: ficam neste aparelho e no seu Drive, se a conta Google estiver ligada.</p>}
          </>
        )}
      </section>

      <section className="card st-arq">
        <div className="card-head">
          <h2>Importar</h2>
        </div>
        <p className="muted small">Junta o arquivo com o que já está aqui. Nada daqui é apagado.</p>
        <label className="btn block">
          <Icon name="upload" size={18} /> Escolher arquivo
          <input
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) f.text().then((t) => read(f.name, t)).catch(() => setError('Não deu para ler o arquivo. Tente de novo.'));
            }}
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {done && (
          <div role="status">
            <p>
              <strong>Pronto.</strong> {countText(done.added) && <>Entrou: {countText(done.added)}. </>}
              {countText(done.updated) && <>Mudou: {countText(done.updated)}.</>}
            </p>
            <button type="button" className="btn ghost block" style={{ marginTop: 10 }} onClick={undo}>
              <Icon name="undo" size={18} /> Desfazer a importação
            </button>
          </div>
        )}
      </section>

      {picked && (
        <Conferir
          key={`${picked.name}${picked.file.at}`}
          {...picked}
          undone={undone}
          onCancel={() => setPicked(null)}
          onImport={(choices, restore) => {
            const { added, updated } = mergeStudyFile(full, picked.file, choices, restore);
            setDone({ added, updated, before: full.study });
            absorb((d) => importStudyFile(d, picked.file, choices, restore, nowISO()));
            setPicked(null);
          }}
        />
      )}
      {locked && (
        <AbrirComSenha
          {...locked}
          onClose={() => setLocked(null)}
          onOpen={(text) => {
            setLocked(null);
            read(locked.name, text);
          }}
        />
      )}
    </>
  );
}

const CHOICES: [Choice, string][] = [
  ['aqui', 'Deste aparelho'],
  ['arquivo', 'Do arquivo'],
  ['dois', 'As duas'],
];

/** O que vai mudar, as escolhas onde os dois lados são diferentes e o botão de importar. */
function Conferir({ name, file, undone, onCancel, onImport }: { name: string; file: StudyFileData; undone: string[]; onCancel: () => void; onImport: (choices: Record<string, Choice>, restore: boolean | string[]) => void }) {
  const { full } = useStore();
  const [choices, setChoices] = useState<Record<string, Choice>>({});
  const [back, setBack] = useState(false);
  const restore = back || undone;
  // No celular, o cartão nasce abaixo do que está na tela.
  const top = useRef<HTMLElement>(null);
  // Com chaves: no Chrome novo a rolagem devolve uma promessa, e o React a chamaria ao fechar o cartão (N11.5).
  useEffect(() => {
    top.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, []);
  const conflicts = useMemo(() => findConflicts(full, file), [full, file]);
  const gone = useMemo(() => deletedHere({ ...full, deleted: withoutIds(full.deleted, undone) }, file), [full, file, undone]);
  const { added, updated } = useMemo(() => mergeStudyFile(full, file, choices, restore), [full, file, choices, restore]);
  const enters = countText(added);
  const changes = countText(updated);
  const nothing = !enters && !changes && !Object.keys(choices).length;
  const all = (c: Choice | null) => setChoices(c ? Object.fromEntries(conflicts.map((x) => [x.id, c])) : {});
  const allOn = (c: Choice | null) => (c ? conflicts.every((x) => choices[x.id] === c) : !Object.keys(choices).length);

  return (
    <section ref={top} className="card st-arq st-arq-check" aria-label="Conferir e importar">
      <div className="card-head">
        <h2>Conferir</h2>
      </div>
      <p className="muted small" style={{ overflowWrap: 'anywhere' }}>
        {name}
        {file.at && <> · {formatDateTime(file.at)}</>}
        {file.backup && <> · backup do app (só a parte de Estudos entra)</>}
      </p>
      {enters && <p>Entra: {enters}.</p>}
      {changes && <p>Muda: {changes}.</p>}
      {!enters && !changes && <p>{conflicts.length ? 'Com estas escolhas, nada muda aqui.' : 'Tudo deste arquivo já está aqui.'}</p>}

      {conflicts.length > 0 && (
        <>
          <p>
            <strong>{conflicts.length === 1 ? 'Um texto está diferente' : `${conflicts.length} textos estão diferentes`} nos dois lados.</strong> Escolha com qual ficar.
          </p>
          {conflicts.length > 2 && (
            <div className="chips wrap" role="radiogroup" aria-label="Escolher para todos">
              {([[null, 'A mais nova de cada'], ['aqui', 'Todas deste aparelho'], ['arquivo', 'Todas do arquivo'], ['dois', 'Sempre as duas']] as [Choice | null, string][]).map(([v, l]) => (
                <button key={l} type="button" role="radio" aria-checked={allOn(v)} className={`chip-btn${allOn(v) ? ' on' : ''}`} onClick={() => all(v)}>
                  {l}
                </button>
              ))}
            </div>
          )}
          {conflicts.map((c) => (
            <ConflictItem key={c.id} c={c} value={choices[c.id] ?? c.newer} onChange={(v) => setChoices((o) => ({ ...o, [c.id]: v }))} />
          ))}
        </>
      )}

      {gone.length > 0 && (
        <div className="toggle-row">
          <span>
            Trazer de volta o que você excluiu aqui
            <small className="muted">
              {gone.slice(0, 4).join(', ')}
              {gone.length > 4 && ` e mais ${gone.length - 4}`}
            </small>
          </span>
          <Toggle checked={back} onChange={setBack} label="Trazer de volta o que você excluiu aqui" />
        </div>
      )}

      <div className="btn-row">
        <button type="button" className="btn" onClick={onCancel}>
          Cancelar
        </button>
        <button type="button" className="btn primary" disabled={nothing} onClick={() => onImport(choices, restore)}>
          Importar
        </button>
      </div>
    </section>
  );
}

function ConflictItem({ c, value, onChange }: { c: Conflict; value: Choice; onChange: (v: Choice) => void }) {
  const unit = c.kind === 'mapa' ? ['ideia', 'ideias'] : ['palavra', 'palavras'];
  const line = (label: string, side: Conflict['here'], newer: boolean) => (
    <span className="muted small">
      {label}: {formatDateTime(side.at)} · {side.size.toLocaleString('pt-BR')} {unit[side.size === 1 ? 0 : 1]}
      {newer && ' · mais nova'}
    </span>
  );
  return (
    <div className="st-arq-conf">
      <b>
        {c.name} <span className="muted small">({c.kind === 'mapa' ? 'mapa · ' : ''}{c.where})</span>
      </b>
      {line('Deste aparelho', c.here, c.newer === 'aqui')}
      {line('Do arquivo', c.file, c.newer === 'arquivo')}
      <div className="chips wrap" role="radiogroup" aria-label={`Com qual ficar: ${c.name}`}>
        {CHOICES.map(([v, l]) => (
          <button key={v} type="button" role="radio" aria-checked={value === v} className={`chip-btn${value === v ? ' on' : ''}`} onClick={() => onChange(v)}>
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}
