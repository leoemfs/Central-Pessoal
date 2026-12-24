import { useState } from 'react';
import { CATALOG } from '../../estudosCatalogo';
import { findSource, SOURCE_KINDS } from '../../estudos';
import type { SourceKind, StudySource } from '../../types';
import { Chips } from '../../ui';
import { SourceCard, SourceSheet, useStudy } from './shared';

/** Fontes sugeridas pelo catálogo (todas as trilhas), para quem ainda não guardou nenhuma. */
const SUGGESTED = CATALOG.flatMap((a) => a.themes.flatMap((t) => [...(t.levels ?? []).flatMap((l) => l.tracks), ...(t.tracks ?? [])])).flatMap((tr) => tr.sources);

/**
 * Aba Materiais da Biblioteca (M71b): sites, vídeos e PDFs de apoio (as antigas Fontes, sem tela própria).
 * Devolve as fichas de tipo (vão no bloco preso do topo) e a lista.
 */
export function useMateriais() {
  const { study } = useStudy();
  const [filter, setFilter] = useState<SourceKind | 'todas'>('todas');
  const [edit, setEdit] = useState<StudySource | null>(null);
  const [preset, setPreset] = useState<(typeof SUGGESTED)[number] | null>(null);
  const kinds = SOURCE_KINDS.filter((k) => study.sources.some((s) => s.kind === k.value));
  const cur = filter === 'todas' || kinds.some((k) => k.value === filter) ? filter : 'todas';
  const list = study.sources.filter((s) => cur === 'todas' || s.kind === cur);
  const suggestions = SUGGESTED.filter((s) => !findSource(study, s)).slice(0, study.sources.length ? 4 : 8);
  const chips =
    study.sources.length > 0 && kinds.length > 1 ? (
      <Chips<string>
        filter
        label="Tipo"
        value={cur}
        onChange={(v) => setFilter(v as typeof filter)}
        options={[{ value: 'todas', label: 'Todos', count: study.sources.length }, ...kinds.map((k) => ({ value: k.value, label: k.label, count: study.sources.filter((s) => s.kind === k.value).length }))]}
      />
    ) : null;
  const body = (
    <>
      {study.sources.length > 0 && (
        <section className="card">
          <div className="st-res-list">
            {list.map((s) => (
              <div key={s.id} className="st-res-wrap">
                <SourceCard s={s} onEdit={() => setEdit(s)} />
                {(s.notebookIds.length > 0 || s.note) && (
                  <div className="st-res-uses">
                    {s.note && <span className="muted small">{s.note}</span>}
                    {s.notebookIds.map((id) => {
                      const n = study.notebooks.find((x) => x.id === id);
                      return n ? (
                        <a key={id} className="pill blue" href={`#/estudos/notebook/${id}`}>
                          {n.name}
                        </a>
                      ) : null;
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
      {!study.sources.length && <p className="muted">Você ainda não guardou materiais. Use o + para cadastrar um site, vídeo ou PDF, ou comece por uma destas sugestões.</p>}
      {suggestions.length > 0 && (
        <section className="card">
          <div className="card-head">
            <h2>Sugestões</h2>
          </div>
          <div className="st-res-list">
            {suggestions.map((s) => (
              <SourceCard
                key={s.title}
                s={s}
                extra={
                  <button type="button" className="btn soft small" onClick={() => setPreset(s)}>
                    Guardar
                  </button>
                }
              />
            ))}
          </div>
        </section>
      )}
      {edit && <SourceSheet source={edit} onClose={() => setEdit(null)} />}
      {preset && <SourceSheet preset={preset} onClose={() => setPreset(null)} />}
    </>
  );
  return { chips, body };
}
