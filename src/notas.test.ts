import test from 'node:test';
import assert from 'node:assert/strict';
import { archived, editedLabel, ideaGroups, newNote, noteSection, orderNotes, switchKind, undoTransform, visibleNotes } from './notas.ts';
import { cleanNames, dropTag, fixTags, putTag, renameTag, tagChips, tagCounts } from './noteTags.ts';
import { normalize } from './data.ts';

const T = '2026-11-18T10:00:00.000Z';
const n = (id: string, extra: Parameters<typeof newNote>[3] = {}, kind: 'nota' | 'ideia' = 'nota') => newNote(id, kind, T, extra);

test('nota antiga ganha os campos novos com padrão', () => {
  const d = normalize({ notes: [{ id: 'a', title: 'x', content: 'y', pinned: false, updatedAt: T }] });
  assert.deepEqual(
    { kind: d.notes[0].kind, tags: d.notes[0].tags, status: d.notes[0].status, archived: d.notes[0].archived },
    { kind: 'nota', tags: [], status: 'nova', archived: false },
  );
  assert.deepEqual(d.settings.noteTags, ['Inspiração', 'Ideia solta', 'Lembrete', 'Trabalho', 'App', 'Pessoal', 'Casa']);
});

test('valores estranhos voltam ao padrão', () => {
  const d = normalize({ notes: [{ id: 'a', kind: 'xx', status: 'zz', archived: 'sim', category: 3 }], settings: { noteCategories: [' A ', 'a', '', 5], ideaTags: [] } });
  assert.equal(d.notes[0].kind, 'nota');
  assert.equal(d.notes[0].status, 'nova');
  assert.equal(d.notes[0].archived, false);
  assert.deepEqual([d.notes[0].tags, d.notes[0].category], [[], '']);
  assert.deepEqual(d.settings.noteTags, ['A']);
});

test('cleanNames: lista vazia vale (a pessoa apagou todas)', () => {
  assert.deepEqual(cleanNames([], ['x']), []);
  assert.deepEqual(cleanNames(undefined, ['x']), ['x']);
});

test('Notas: só notas não arquivadas, fixadas primeiro, e filtro por etiqueta', () => {
  const list = [
    n('1', { tags: ['Casa', 'Trabalho'], updatedAt: '2026-11-10T00:00:00Z' }),
    n('2', { pinned: true, updatedAt: '2026-11-01T00:00:00Z' }),
    n('3', { archived: true }),
    n('4', {}, 'ideia'),
  ];
  assert.deepEqual(visibleNotes(list).map((x) => x.id), ['2', '1']);
  assert.deepEqual(visibleNotes(list, 'Trabalho').map((x) => x.id), ['1']);
  assert.deepEqual(tagCounts(list, 'nota'), { Casa: 1, Trabalho: 1 });
  assert.deepEqual(tagChips(['App', 'Trabalho', 'Casa'], tagCounts(list, 'nota')), ['Trabalho', 'Casa', 'App']);
});

test('Ideias: grupos por situação, na ordem Novas · Pensando · Guardadas, com filtro de etiqueta', () => {
  const list = [
    n('a', { status: 'guardada', tags: ['Casa', 'App'] }, 'ideia'),
    n('b', { status: 'nova', tags: ['Casa'] }, 'ideia'),
    n('c', { status: 'nova', tags: ['App'], archived: true }, 'ideia'),
    n('d', {}),
  ];
  assert.deepEqual(ideaGroups(list).map((g) => [g.label, g.items.map((x) => x.id)]), [['Novas', ['b']], ['Guardadas', ['a']]]);
  assert.deepEqual(ideaGroups(list, 'App').map((g) => g.label), ['Guardadas']);
});

test('Arquivados separa ideias e notas; noteSection aponta a tela certa', () => {
  const list = [n('a', { archived: true }, 'ideia'), n('b', { archived: true }), n('c')];
  const a = archived(list);
  assert.deepEqual([a.ideas.map((x) => x.id), a.notes.map((x) => x.id)], [['a'], ['b']]);
  assert.equal(noteSection(list[0]), 'notasarq');
  assert.equal(noteSection(list[2]), 'arquivo');
  assert.equal(noteSection(n('d', {}, 'ideia')), 'ideias');
});

test('trocar nota ↔ ideia mantém as etiquetas; apagar e renomear etiqueta valem para as duas', () => {
  const x = switchKind(n('1', { tags: ['Trabalho'] }), T);
  assert.deepEqual([x.kind, x.tags], ['ideia', ['Trabalho']]);
  const list = [n('1', { tags: ['Trabalho', 'Casa'] }), n('2', { tags: ['Trabalho'] }, 'ideia')];
  assert.deepEqual(dropTag(list, 'Trabalho').map((y) => [y.tags, y.category]), [[['Casa'], 'Casa'], [[], '']]);
  assert.deepEqual(renameTag(list, 'Trabalho', 'Job').map((y) => [y.tags, y.category]), [[['Job', 'Casa'], 'Job'], [['Job'], 'Job']]);
});

test('M92: pôr e tirar etiqueta; a cópia em `category` é sempre a primeira', () => {
  let x = n('1');
  x = { ...x, ...putTag(x, 'Casa', true) };
  x = { ...x, ...putTag(x, 'App', true) };
  x = { ...x, ...putTag(x, 'App', true) };
  assert.deepEqual([x.tags, x.category], [['Casa', 'App'], 'Casa']);
  assert.deepEqual(putTag(x, 'Casa', false), { tags: ['App'], category: 'App' });
});

test('M92: categorias e etiquetas antigas viram uma lista só, sem perder nada', () => {
  const d = normalize({
    notes: [
      { id: 'a', kind: 'nota', category: 'Receitas', updatedAt: T },
      { id: 'b', kind: 'ideia', category: 'trabalho', updatedAt: T },
      { id: 'c', kind: 'nota', category: 'Antiga', archived: true, updatedAt: T },
    ],
    settings: { noteCategories: ['Receitas', 'Trabalho'], ideaTags: ['App', 'trabalho'] },
  });
  // 'Antiga' não estava em lista nenhuma: entra, para poder ser tirada pelo menu.
  assert.deepEqual(d.settings.noteTags, ['Receitas', 'Trabalho', 'App', 'Antiga']);
  assert.deepEqual(d.notes.map((x) => x.tags), [['Receitas'], ['Trabalho'], ['Antiga']]);
  // De novo não muda nada, e lista apagada pela pessoa continua vazia.
  assert.deepEqual(normalize(d).settings.noteTags, d.settings.noteTags);
  assert.deepEqual(normalize({ settings: { noteTags: [] } }).settings.noteTags, []);
});

test('M92: aparelho com o app antigo só mexe em `category`; a troca vale e as outras etiquetas ficam', () => {
  assert.deepEqual(fixTags(['Casa', 'App'], 'Casa').tags, ['Casa', 'App']);
  assert.deepEqual(fixTags(['Casa', 'App'], 'Trabalho').tags, ['Trabalho', 'App']);
  assert.deepEqual(fixTags(['Casa', 'App'], '').tags, ['App']);
  assert.deepEqual(fixTags(['Casa', 'App'], 'App').tags, ['App']);
  assert.deepEqual(fixTags([], 'Nova').tags, ['Nova']);
  assert.deepEqual(fixTags(['Casa'], undefined).tags, ['Casa']);
});

test('M90: data ao lado da seta (hoje, neste ano, outro ano)', () => {
  const now = new Date(2026, 11, 29, 15, 0);
  assert.equal(editedLabel(new Date(2026, 11, 29, 14, 3).toISOString(), now), 'Editada 14:03');
  assert.equal(editedLabel(new Date(2026, 11, 28, 9, 0).toISOString(), now), 'Editada 28 de dez');
  assert.equal(editedLabel(new Date(2025, 11, 28, 9, 0).toISOString(), now), 'Editada 28/12/2025');
});

import { becameRoute, linesOf, titleOf, transformNote } from './notas.ts';

const base = () => normalize({ notes: [newNote('n1', 'ideia', T, { title: 'Organizar a área', content: '- Separar ferramentas\n- Comprar caixas\n\n[ ] Pintar' })] });

test('linesOf tira marcadores e linhas vazias; titleOf usa a 1ª linha sem título', () => {
  assert.deepEqual(linesOf('- a\n* b\n1. c\n[x] d\n\n  e  '), ['a', 'b', 'c', 'd', 'e']);
  assert.equal(titleOf(newNote('x', 'nota', T, { content: 'Primeira\nsegunda' })), 'Primeira');
  assert.equal(titleOf(newNote('x', 'nota', T)), 'Sem título');
});

test('virar tarefa: cria na Agenda com prazo e manda a nota para Arquivados com o atalho', () => {
  const d = transformNote(base(), 'n1', { kind: 'tarefa', date: '2026-11-20' }, 't1', T);
  const t = d.tasks.find((x) => x.id === 't1')!;
  assert.equal(t.title, 'Organizar a área');
  assert.equal(t.due, '2026-11-20');
  assert.match(t.notes, /Separar ferramentas/);
  assert.deepEqual([d.notes[0].archived, d.notes[0].became], [true, { kind: 'tarefa', id: 't1' }]);
  assert.equal(becameRoute(d, d.notes[0].became!), 'tarefas');
  // De novo não faz nada (já virou).
  assert.equal(transformNote(d, 'n1', { kind: 'tarefa' }, 't2', T), d);
});

test('compromisso precisa de dia', () => {
  const d0 = base();
  assert.equal(transformNote(d0, 'n1', { kind: 'compromisso' }, 'e1', T), d0);
  const d = transformNote(d0, 'n1', { kind: 'compromisso', date: '2026-11-21', time: '15:00' }, 'e1', T);
  assert.deepEqual(d.events.map((e) => [e.title, e.date, e.time]), [['Organizar a área', '2026-11-21', '15:00']]);
});

test('virar lista: cada linha vira item; virar notebook: o texto vira a página', () => {
  const d0 = normalize({ ...base(), listCategories: [{ id: 'c1', name: 'Casa', icon: 'home', color: '#000', kind: 'compras' }] });
  const d = transformNote(d0, 'n1', { kind: 'lista', categoryId: 'c1' }, 'x', T);
  const list = d.lists.find((l) => l.name === 'Organizar a área')!;
  assert.deepEqual(list.items.map((i) => i.text), ['Separar ferramentas', 'Comprar caixas', 'Pintar']);
  assert.equal(list.categoryId, 'c1');
  assert.equal(becameRoute(d, d.notes[0].became!), `listas/${list.id}`);
  const d2 = transformNote(base(), 'n1', { kind: 'notebook' }, 'x', T);
  const nb = d2.study.notebooks.find((x) => x.id === d2.notes[0].became!.id)!;
  assert.equal(nb.name, 'Organizar a área');
  assert.equal(nb.pages.length, 1);
  assert.match(JSON.stringify(nb.pages[0].doc), /Comprar caixas/);
});

test('virar meta de carreira; atalho some se a meta foi apagada', () => {
  const d = transformNote(base(), 'n1', { kind: 'meta' }, 'x', T);
  const b = d.notes[0].became!;
  assert.equal(d.career.goals.find((g) => g.id === b.id)!.title, 'Organizar a área');
  assert.equal(becameRoute({ ...d, career: { ...d.career, goals: [] } }, b), null);
});

test('became estranho volta a null', () => {
  const d = normalize({ notes: [{ id: 'a', became: { kind: 'foguete', id: 'x' } }, { id: 'b', became: { kind: 'lista', id: 'l1' } }] });
  assert.deepEqual(d.notes.map((n) => n.became), [null, { kind: 'lista', id: 'l1' }]);
});

// ---------- M51 / M52 ----------
import { addItem, checkItems, formatRemind, fromChecklist, notePreview, remindPresets, removeItem, setItemText, setNoteReminder, syncNoteReminder, toChecklist, toggleItem } from './notas.ts';
import { wantedEvents } from './calendarSync.ts';

test('M51: nota antiga ganha cor, caixinhas e lembrete com padrão; registro do Diário ganha cor', () => {
  const d = normalize({ notes: [{ id: 'a', title: 'x', content: 'y', color: 'roxo-neon', remindAt: 'amanhã' }], journal: [{ id: 'j', createdAt: T, color: 'musgo' }] });
  assert.deepEqual({ color: d.notes[0].color, checklist: d.notes[0].checklist, remindAt: d.notes[0].remindAt }, { color: '', checklist: false, remindAt: '' });
  assert.equal(d.journal[0].color, 'musgo');
});

test('M51: caixinhas marcam, editam, somam e tiram itens', () => {
  let c = toChecklist('- leite\n\n1. pão\n[x] café');
  assert.equal(c, 'leite\npão\n[x] café');
  assert.deepEqual(checkItems(c).map((x) => [x.text, x.done]), [['leite', false], ['pão', false], ['café', true]]);
  c = toggleItem(c, 0);
  assert.equal(c, '[x] leite\npão\n[x] café');
  c = setItemText(c, 0, 'leite integral');
  assert.equal(c.split('\n')[0], '[x] leite integral');
  const add = addItem(c, 1, 'ovos');
  assert.equal(add.line, 2);
  assert.equal(add.content, '[x] leite integral\npão\novos\n[x] café');
  assert.equal(removeItem(add.content, 2), c);
  assert.equal(fromChecklist(c), 'leite integral\npão\ncafé');
  assert.deepEqual(addItem('', -1, 'x'), { content: 'x', line: 0 });
});

test('C54: item novo aparece vazio só enquanto é escrito e nunca sobra linha em branco', () => {
  const r = addItem('leite\npão');
  assert.deepEqual(r, { content: 'leite\npão\n', line: 2 });
  assert.deepEqual(checkItems(r.content, r.line).map((x) => x.text), ['leite', 'pão', '']);
  assert.deepEqual(checkItems(r.content).map((x) => x.text), ['leite', 'pão']); // saiu em branco
  assert.deepEqual(addItem(r.content), r); // + Item de novo: a mesma linha, não duas
  assert.deepEqual(addItem(r.content, 2), r); // Enter na linha vazia: fica nela
  assert.deepEqual(addItem('leite\n\n\npão', 0), { content: 'leite\n\npão', line: 1 });
  assert.deepEqual(addItem(''), { content: '', line: 0 });
  assert.equal(checkItems('', 0).length, 1); // primeira caixinha de uma nota vazia
  assert.equal(fromChecklist(r.content), 'leite\npão');
});

test('M51: cartão mostra os itens que faltam e quantos foram marcados', () => {
  const p = notePreview(n('a', { checklist: true, content: 'a\n[x] b\nc\n[x] d' }));
  assert.deepEqual(p, { text: '', open: ['a', 'c'], done: 2 });
  assert.equal(notePreview(n('b', { content: ' oi ' })).text, 'oi');
});

test('M52: atalhos do sino', () => {
  // Quinta, 10 dez 2026, 10h.
  const thu = remindPresets(new Date(2026, 11, 10, 10, 0));
  assert.deepEqual(thu.map((x) => x.at), ['2026-12-10T18:00', '2026-12-11T08:00', '2026-12-12T08:00']);
  // Sexta à noite: sem "ainda hoje" e sábado é amanhã (não repete).
  const fri = remindPresets(new Date(2026, 11, 11, 20, 0));
  assert.deepEqual(fri.map((x) => x.label), ['Amanhã de manhã']);
  // Sábado: o próximo sábado é daqui a 7 dias.
  assert.equal(remindPresets(new Date(2026, 11, 12, 9, 0)).at(-1)!.at, '2026-12-19T08:00');
  assert.equal(formatRemind('2026-12-10T18:00', '2026-12-10'), 'Hoje, 18:00');
  assert.equal(formatRemind('2026-12-11T08:00', '2026-12-10'), 'Amanhã, 08:00');
  assert.equal(formatRemind('2026-12-12T08:00', '2026-12-10'), 'Sáb, 12 dez, 08:00');
});

test('M52: lembrete vira compromisso com 🔔 que abre a nota, avisa na hora e sai junto', () => {
  let d = normalize({ notes: [n('a', { title: 'Lavar a moto' })], settings: { googleCalendar: { on: true, events: true } } });
  d = setNoteReminder(d, 'a', '2026-12-10T18:00');
  const ev = d.events.find((e) => e.id === 'nr-a')!;
  assert.deepEqual([ev.title, ev.date, ev.time, ev.origin, ev.remind], ['🔔 Lavar a moto', '2026-12-10', '18:00', 'arquivo/abrir-a', true]);
  assert.equal(d.notes[0].remindAt, '2026-12-10T18:00');
  const g = wantedEvents(d, '2026-12-09').find((x) => x.summary === '🔔 Lavar a moto')!;
  assert.deepEqual([g.start, g.end, g.reminder], ['2026-12-10T18:00:00', '2026-12-10T18:15:00', 0]);
  assert.equal(g.eve, undefined); // lembrete de nota não avisa na véspera
  // Trocar a hora não duplica.
  d = setNoteReminder(d, 'a', '2026-12-11T08:00');
  assert.equal(d.events.filter((e) => e.id === 'nr-a').length, 1);
  // Arquivou e renomeou: o compromisso acompanha.
  d = { ...d, notes: d.notes.map((x) => ({ ...x, title: 'Moto', archived: true })) };
  d = syncNoteReminder(d, 'a');
  assert.deepEqual([d.events[0].title, d.events[0].origin], ['🔔 Moto', 'notasarq/abrir-a']);
  // Nota apagada: o lembrete sai.
  assert.equal(syncNoteReminder({ ...d, notes: [] }, 'a').events.length, 0);
  assert.equal(setNoteReminder(d, 'a', null).events.length, 0);
});

test('M84: ordem das notas (padrão pela data, nova em cima, editar não muda o lugar)', () => {
  const d = normalize({ notes: [{ id: 'velha', updatedAt: '2026-11-01T00:00:00.000Z' }, { id: 'nova', updatedAt: '2026-11-10T00:00:00.000Z' }] });
  assert.deepEqual(visibleNotes(d.notes).map((x) => x.id), ['nova', 'velha']);
  const edited = d.notes.map((x) => (x.id === 'velha' ? { ...x, content: 'mexi', updatedAt: '2026-12-01T00:00:00.000Z' } : x));
  assert.deepEqual(visibleNotes(edited).map((x) => x.id), ['nova', 'velha']);
  assert.deepEqual(visibleNotes([...edited, n('recem')]).map((x) => x.id), ['recem', 'nova', 'velha']);
});

test('M84: arrastar troca só as que estão à vista; fixadas seguem em cima; empate vira ordem certa', () => {
  const at = (id: string, day: string, extra: Parameters<typeof newNote>[3] = {}) => newNote(id, 'nota', `2026-11-${day}T00:00:00.000Z`, extra);
  const list = [at('a', '05', { category: 'X' }), at('b', '04'), at('c', '03', { category: 'X' }), at('d', '02', { category: 'X' }), at('p', '01', { pinned: true })];
  // Filtro X à vista (a, c, d): d vai para o começo; b continua entre a 1ª e a 2ª.
  const moved = orderNotes(list, ['d', 'a', 'c']);
  assert.deepEqual(visibleNotes(moved).map((x) => x.id), ['p', 'd', 'b', 'a', 'c']);
  assert.equal(orderNotes(list, ['a', 'c', 'd']), list);
  const tie = [n('x'), n('y'), n('z')];
  assert.deepEqual(visibleNotes(orderNotes(tie, ['z', 'x', 'y'])).map((x) => x.id), ['z', 'x', 'y']);
});

test('desfazer o Transformar: some o que foi criado e a nota volta como era', () => {
  const d0 = normalize({ ...base(), listCategories: [{ id: 'c1', name: 'Casa', icon: 'home', color: '#000', kind: 'compras' }] });
  const before = d0.notes[0];
  for (const o of [{ kind: 'tarefa' }, { kind: 'compromisso', date: '2026-11-21' }, { kind: 'notebook' }, { kind: 'lista', categoryId: 'c1' }, { kind: 'meta' }] as const) {
    const back = undoTransform(transformNote(d0, 'n1', o, 'x1', T), before);
    assert.deepEqual([back.notes, back.tasks, back.events, back.study.notebooks, back.lists, back.career.goals], [d0.notes, d0.tasks, d0.events, d0.study.notebooks, d0.lists, d0.career.goals], o.kind);
  }
  assert.equal(undoTransform(d0, before), d0);
});
