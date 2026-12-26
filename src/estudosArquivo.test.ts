import test from 'node:test';
import assert from 'node:assert/strict';
import { countText, deletedHere, findConflicts, importStudyFile, isStudyFile, mergeStudyFile, newIds, readStudyFile, studyCounts, studyFile, type StudyFileData } from './estudosArquivo.ts';
import { emptyData, normalize } from './data.ts';
import { emptyStudy, normalizeStudy } from './estudos.ts';
import { trackChanges } from './sync.ts';
import type { AppData, StudyData } from './types.ts';

const doc = (text: string) => ({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] });
const page = (id: string, name: string, text: string, extra = {}) => ({ id, name, doc: doc(text), updatedAt: '2026-12-01T10:00:00.000Z', ...extra });
const base = (): StudyData =>
  normalizeStudy({
    ...emptyStudy(),
    areas: [{ id: 'a1', name: 'Minha área' }],
    themes: [{ id: 't1', areaId: 'a1', name: 'Tema' }],
    tracks: [{ id: 'tr1', themeId: 't1', name: 'Trilha', topics: [{ id: 'x1', name: 'Um' }, { id: 'x2', name: 'Dois' }] }],
    cycles: [{ id: 'c1', name: 'Ciclo', trackId: 'tr1', topics: [{ id: 'x1', status: 'afazer' }], notebookId: 'n1' }],
    notebooks: [{ id: 'n1', name: 'Inglês', pages: [page('p1', 'Verbos', 'to be'), page('p2', 'Tempos', 'passado', { parentId: 'p1' })] }],
    maps: [{ id: 'm1', name: 'Mapa', root: { id: 'r', text: 'Centro', children: [{ id: 'r1', text: 'Ramo', children: [] }] }, notebookId: 'n1', pageId: 'p1', updatedAt: '2026-12-01T10:00:00.000Z' }],
    sources: [{ id: 's1', title: 'Site', url: 'https://a.com', notebookIds: ['n1'] }],
  });
const app = (study: StudyData): AppData => trackChanges(normalize(emptyData()), { ...normalize(emptyData()), study }, '2026-12-01T10:00:00.000Z');
const change = (d: AppData, at: string, fn: (s: StudyData) => StudyData): AppData => trackChanges(d, { ...d, study: fn(d.study) }, at);
const setPage = (id: string, text: string, at: string) => (s: StudyData): StudyData => ({ ...s, notebooks: s.notebooks.map((n) => ({ ...n, pages: n.pages.map((p) => (p.id === id ? { ...p, doc: doc(text), updatedAt: at } : p)) })) });
const file = (d: AppData, at = '2026-12-10T10:00:00.000Z'): StudyFileData => {
  const f = readStudyFile(studyFile(d, at));
  assert.ok(typeof f !== 'string', String(f));
  return f;
};
const textOf = (s: StudyData, id: string) => JSON.stringify(s.notebooks.flatMap((n) => n.pages).find((p) => p.id === id)?.doc ?? null);
const names = (s: StudyData) => s.notebooks.flatMap((n) => n.pages.map((p) => p.name));

test('arquivo: vai e volta sem perder nada, só com as datas de Estudos', () => {
  const d = app(base());
  const f = file({ ...d, stamps: { ...d.stamps, despesa1: '2026-12-01T00:00:00.000Z' } });
  assert.deepEqual(f.study, d.study);
  assert.equal(f.at, '2026-12-10T10:00:00.000Z');
  assert.equal(f.backup, false);
  assert.ok(f.stamps.p1 && !('despesa1' in f.stamps));
  assert.ok(isStudyFile(JSON.parse(studyFile(d, 'x'))) && !isStudyFile(d) && !isStudyFile(null));
});

test('arquivo: aceita o backup do app e explica o que não serve', () => {
  const d = app(base());
  const b = readStudyFile(JSON.stringify(d));
  assert.ok(typeof b !== 'string' && b.backup && b.study.notebooks.length === 1);
  assert.match(String(readStudyFile('nada')), /não é de Estudos/);
  assert.match(String(readStudyFile('{"study":{}}')), /não é de Estudos/);
  assert.match(String(readStudyFile('{"formato":"mykhaos/estudos","versao":2,"study":{}}')), /mais nova/);
  assert.match(String(readStudyFile('{"formato":"central-pessoal/pacote-de-estudo","versao":1}')), /é um curso/);
});

test('juntar: aparelho vazio recebe tudo; o mesmo arquivo de novo não muda nada', () => {
  const d = app(base());
  const r = mergeStudyFile(normalize(emptyData()), file(d));
  assert.deepEqual(r.added, { notebooks: 1, pages: 2, maps: 1, cycles: 1, sources: 1, tracks: 1 });
  assert.deepEqual(r.study.notebooks, d.study.notebooks);
  assert.equal(r.study.maps[0].pageId, 'p1');
  const again = mergeStudyFile(d, file(d));
  assert.deepEqual([again.added, again.updated], [{}, {}]);
  assert.deepEqual(again.study, d.study);
});

test('juntar: o que só existe de um lado fica; nada daqui é apagado', () => {
  const d = app(base());
  const other = change(d, '2026-12-05T10:00:00.000Z', (s) => ({ ...s, cycles: [], notebooks: [{ ...s.notebooks[0], pages: [...s.notebooks[0].pages, { ...s.notebooks[0].pages[0], id: 'p3', name: 'Nova lá' }] }] }));
  const here = change(d, '2026-12-06T10:00:00.000Z', (s) => ({ ...s, notebooks: [...s.notebooks, { ...s.notebooks[0], id: 'n2', name: 'Só aqui', pages: [] }] }));
  const r = mergeStudyFile(here, file(other));
  assert.deepEqual(r.study.notebooks.map((n) => n.name).sort(), ['Inglês', 'Só aqui']);
  assert.ok(names(r.study).includes('Nova lá'));
  assert.equal(r.study.cycles.length, 1);
  assert.deepEqual(r.added, { pages: 1 });
});

test('conflito: texto diferente nos dois lados, com o mais novo já marcado', () => {
  const d = app(base());
  const here = change(d, '2026-12-06T10:00:00.000Z', setPage('p1', 'texto daqui', '2026-12-06T10:00:00.000Z'));
  const other = change(d, '2026-12-08T10:00:00.000Z', setPage('p1', 'texto do arquivo novo', '2026-12-08T10:00:00.000Z'));
  const f = file(other);
  const [c, ...rest] = findConflicts(here, f);
  assert.equal(rest.length, 0);
  assert.deepEqual([c.kind, c.name, c.where, c.newer, c.here.size, c.file.size], ['pagina', 'Verbos', 'Inglês', 'arquivo', 2, 4]);
  assert.match(textOf(mergeStudyFile(here, f).study, 'p1'), /arquivo novo/);
  const kept = mergeStudyFile(here, f, { p1: 'aqui' });
  assert.match(textOf(kept.study, 'p1'), /texto daqui/);
  assert.deepEqual(kept.updated, {});
  const both = mergeStudyFile(here, f, { p1: 'dois' });
  assert.deepEqual(names(both.study), ['Verbos', 'Verbos (do arquivo)', 'Tempos']);
  assert.match(textOf(both.study, 'p1'), /texto daqui/);
  assert.deepEqual(both.added, { pages: 1 });
  assert.equal(findConflicts(d, file(change(d, '2026-12-08T10:00:00.000Z', (s) => s))).length, 0);
});

test('conflito: abrir um alternante ou recolher um ramo não conta; mapa mudado conta', () => {
  const det = (open: boolean) => ({ type: 'doc', content: [{ type: 'details', attrs: { open }, content: [{ type: 'detailsSummary', content: [{ type: 'text', text: 'T' }] }] }] });
  const d = app(base());
  const a = change(d, '2026-12-06T10:00:00.000Z', (s) => ({ ...s, notebooks: s.notebooks.map((n) => ({ ...n, pages: n.pages.map((p) => ({ ...p, doc: det(true) })) })) }));
  const b = change(d, '2026-12-07T10:00:00.000Z', (s) => ({ ...s, notebooks: s.notebooks.map((n) => ({ ...n, pages: n.pages.map((p) => ({ ...p, doc: det(false) })) })), maps: s.maps.map((m) => ({ ...m, root: { ...m.root, children: m.root.children.map((x) => ({ ...x, collapsed: true })) } })) }));
  assert.equal(findConflicts(a, file(b)).length, 0);
  const c = change(d, '2026-12-07T10:00:00.000Z', (s) => ({ ...s, maps: s.maps.map((m) => ({ ...m, root: { ...m.root, children: [] } })) }));
  const [m] = findConflicts(d, file(c));
  assert.deepEqual([m.kind, m.where, m.here.size, m.file.size], ['mapa', 'Inglês', 1, 0]);
  const both = mergeStudyFile(d, file(c), { m1: 'dois' });
  assert.deepEqual(both.study.maps.map((x) => [x.name, x.root.children.length]), [['Mapa', 1], ['Mapa (do arquivo)', 0]]);
});

test('excluído aqui não volta, a não ser que a pessoa peça', () => {
  const d = app(base());
  const here = change(d, '2026-12-06T10:00:00.000Z', (s) => ({ ...s, maps: [], notebooks: s.notebooks.map((n) => ({ ...n, pages: n.pages.filter((p) => p.id !== 'p1').map((p) => ({ ...p, parentId: null })) })) }));
  const f = file(d);
  assert.deepEqual(deletedHere(here, f), ['Verbos', 'Mapa']);
  const r = mergeStudyFile(here, f);
  assert.deepEqual(names(r.study), ['Tempos']);
  assert.equal(r.study.maps.length, 0);
  const back = mergeStudyFile(here, f, {}, true);
  assert.deepEqual(names(back.study).sort(), ['Tempos', 'Verbos']);
  assert.equal(back.study.maps.length, 1);
  // Mudou no outro aparelho depois da exclusão daqui: volta sozinho.
  const later = change(d, '2026-12-08T10:00:00.000Z', setPage('p1', 'mudou', '2026-12-08T10:00:00.000Z'));
  assert.deepEqual(deletedHere(here, file(later)), ['Mapa']);
  assert.ok(names(mergeStudyFile(here, file(later)).study).includes('Verbos'));
});

test('excluído aqui: o que apontava para ele fica solto, sem quebrar', () => {
  const d = app(base());
  const here = change(d, '2026-12-06T10:00:00.000Z', (s) => ({ ...s, notebooks: [], maps: [], sources: [], cycles: [], tracks: [], themes: [], areas: [] }));
  const other = change(d, '2026-12-08T10:00:00.000Z', (s) => ({ ...s, maps: s.maps.map((m) => ({ ...m, name: 'Mexido' })), sources: s.sources.map((x) => ({ ...x, title: 'Mexida' })), cycles: s.cycles.map((c) => ({ ...c, name: 'Mexido' })) }));
  const r = mergeStudyFile(here, file(other));
  assert.deepEqual(r.study.notebooks, []);
  assert.deepEqual([r.study.maps[0].notebookId, r.study.maps[0].pageId, r.study.sources[0].notebookIds], [null, null, []]);
  assert.equal(r.study.cycles.length, 0); // a trilha dele não existe mais
});

test('ligação antiga quebrada daqui não conta como mudança', () => {
  const s = base();
  const d = app({ ...s, sources: [{ ...s.sources[0], notebookIds: ['sumiu'] }], cycles: [{ ...s.cycles[0], notebookId: 'sumiu' }] });
  const r = mergeStudyFile(d, file(d));
  assert.deepEqual([r.added, r.updated], [{}, {}]);
});

test('andamento e listas: vale o mais novo; preferências daqui ficam', () => {
  const d = app(base());
  const here = { ...d, study: { ...d.study, nbCats: ['A'], reviewDays: ['2026-12-02'], libView: 'lista' as const } };
  const other = change(d, '2026-12-07T10:00:00.000Z', (s) => ({ ...s, nbCats: ['B'], reviewDays: ['2026-12-01'], cycles: s.cycles.map((c) => ({ ...c, topics: c.topics.map((t) => ({ ...t, status: 'feito' as const, doneAt: '2026-12-07' })) })) }));
  const r = mergeStudyFile(here, file(other));
  assert.equal(r.study.cycles[0].topics[0].status, 'feito');
  assert.deepEqual(r.updated, { cycles: 1 });
  assert.deepEqual([r.study.nbCats, r.study.reviewDays, r.study.libView], [['A', 'B'], ['2026-12-01', '2026-12-02'], 'lista']);
  // O contrário: arquivo velho não desfaz o que foi concluído aqui.
  assert.equal(mergeStudyFile(other, file(d)).study.cycles[0].topics[0].status, 'feito');
});

test('semana: não junta duas rotinas, mas traz o que foi feito', () => {
  const slot = (id: string, extra = {}) => ({ id, date: '2026-12-07', time: '19:00', minutes: 60, topicId: null, cycleId: null, title: id, done: false, prevStatus: null, byFocus: null, agenda: false, fromRoutine: true, ...extra });
  const d = app(base());
  const here = { ...d, study: { ...d.study, schedule: { ...d.study.schedule, slots: [slot('meu')] } } };
  const other = { ...d, study: { ...d.study, schedule: { ...d.study.schedule, slots: [slot('rotina'), slot('feito', { done: true }), slot('mao', { fromRoutine: false })] } } };
  assert.deepEqual(mergeStudyFile(here, file(other)).study.schedule.slots.map((x) => x.id).sort(), ['feito', 'mao', 'meu']);
  assert.equal(mergeStudyFile(d, file(other)).study.schedule.slots.length, 3);
});

test('importar: guarda a data do arquivo no que veio dele; escolha e excluído de volta valem como de agora', () => {
  const now = '2026-12-20T10:00:00.000Z';
  const d = app(base());
  const other = change(d, '2026-12-08T10:00:00.000Z', (s) => ({ ...s, cycles: s.cycles.map((c) => ({ ...c, name: 'Mexido' })), notebooks: [...s.notebooks, { ...s.notebooks[0], id: 'n9', name: 'De lá', pages: [] }] }));
  const r = importStudyFile(d, file(other), {}, false, now);
  assert.deepEqual([r.stamps.c1, r.stamps.n9], ['2026-12-08T10:00:00.000Z', '2026-12-08T10:00:00.000Z']);
  assert.equal(r.stamps['@study.cycles'], now);
  assert.equal(r.stamps.p1, d.stamps.p1); // não mudou
  // Escolha "deste aparelho" sobre um texto mais novo: vale para os outros aparelhos também.
  const edited = change(d, '2026-12-08T10:00:00.000Z', setPage('p1', 'outro', '2026-12-08T10:00:00.000Z'));
  assert.equal(importStudyFile(d, file(edited), { p1: 'aqui' }, false, now).stamps.p1, now);
  // Excluído aqui e trazido de volta sai das exclusões.
  const gone = change(d, '2026-12-06T10:00:00.000Z', (s) => ({ ...s, maps: [] }));
  assert.ok(gone.deleted.m1);
  const back = importStudyFile(gone, file(d), {}, true, now);
  assert.ok(!back.deleted.m1 && back.stamps.m1 === now && back.study.maps.length === 1);
  assert.ok(importStudyFile(gone, file(d), {}, false, now).deleted.m1);
});

test('desfazer e importar de novo: os itens voltam, sem trazer o que foi excluído antes', () => {
  const d = app(base());
  const here = change(d, '2026-12-06T10:00:00.000Z', (s) => ({ ...s, maps: [], cycles: [] }));
  const other = change(d, '2026-12-08T10:00:00.000Z', (s) => ({ ...s, notebooks: [...s.notebooks, { ...s.notebooks[0], id: 'n9', name: 'De lá', pages: [] }] }));
  const after = importStudyFile(here, file(other), {}, false, '2026-12-20T10:00:00.000Z');
  const ids = newIds(here.study, after.study);
  assert.deepEqual(ids, ['n9']);
  const undone = change(after, '2026-12-20T11:00:00.000Z', () => here.study);
  assert.ok(undone.deleted.n9);
  const again = importStudyFile(undone, file(other), {}, ids, '2026-12-20T12:00:00.000Z');
  assert.equal(again.stamps.n9, '2026-12-20T12:00:00.000Z');
  assert.deepEqual([again.study.notebooks.length, again.study.maps.length, again.study.cycles.length], [2, 0, 0]);
});

test('importar um arquivo velho não envelhece a data do texto: depois, o mais novo continua certo', () => {
  const d = app(base());
  const here = importStudyFile(normalize(emptyData()), file(d), {}, false, '2026-12-20T10:00:00.000Z');
  const other = change(d, '2026-12-15T10:00:00.000Z', setPage('p1', 'de lá, antes da importação', '2026-12-15T10:00:00.000Z'));
  assert.equal(findConflicts(here, file(other))[0].newer, 'arquivo');
});

test('textos do resumo', () => {
  assert.equal(countText(studyCounts(base())), '1 notebook, 2 páginas, 1 mapa mental, 1 ciclo, 1 material e 1 trilha');
  assert.equal(countText({ pages: 1200 }), '1.200 páginas');
  assert.equal(countText({}), '');
});
