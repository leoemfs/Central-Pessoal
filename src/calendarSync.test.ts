import { test } from 'node:test';
import assert from 'node:assert/strict';
import { billNeedsTap, calendarSummary, diffEvents, eventId, eventsByDay, reminderMinutes, reminderText, wantedEvents, type ExistingEvent } from './calendarSync.ts';
import { emptyData } from './data.ts';
import { newMed } from './remedios.ts';
import { setReminder } from './toques.ts';
import type { AppData } from './types.ts';

const TODAY = '2026-11-11';
function base(on = true): AppData {
  const d = emptyData();
  return {
    ...d,
    settings: { ...d.settings, googleCalendar: { on, events: true, bills: true, tasks: true, meds: true, calendarId: 'cal', tasksList: null } },
    events: [
      { id: 'ev1', title: 'Dentista', date: '2026-11-12', time: '14:30', location: 'Centro', description: '' },
      { id: 'ev2', title: 'Aniversário', date: '2026-11-13', time: '', location: '', description: '' },
      { id: 'ev3', title: 'Reunião', date: '2026-11-14', time: '09:30', location: '', description: '' },
      { id: 'velho', title: 'Passou', date: '2026-11-01', time: '10:00', location: '', description: '' },
      { id: 'longe', title: 'Longe', date: '2027-03-01', time: '10:00', location: '', description: '' },
    ],
    tasks: [
      { id: 't1', title: 'Renovar CNH', notes: '', due: '2026-11-20', priority: 'media', tag: '', done: false, createdAt: '', doneAt: null },
      { id: 't2', title: 'Feita', notes: '', due: '2026-11-20', priority: 'media', tag: '', done: true, createdAt: '', doneAt: '' },
    ] as AppData['tasks'],
  };
}

test('desligado: nada vai para o Google', () => {
  assert.deepEqual(wantedEvents(base(false), TODAY), []);
});

test('compromisso com hora: na hora, 1 h, aviso 30 min antes; sem hora: 9h; só os próximos 60 dias', () => {
  const w = wantedEvents(base(), TODAY);
  const dent = w.find((x) => x.id === eventId('e', 'ev1'))!;
  assert.equal(dent.start, '2026-11-12T14:30:00');
  assert.equal(dent.end, '2026-11-12T15:30:00');
  assert.equal(dent.reminder, 30);
  assert.match(dent.description, /Local: Centro/);
  const aniv = w.find((x) => x.id === eventId('e', 'ev2'))!;
  assert.equal(aniv.start, '2026-11-13T09:00:00');
  assert.equal(aniv.reminder, 0);
  // Véspera: um dia antes, na mesma hora, além do aviso do dia.
  assert.deepEqual(reminderMinutes(dent), [1440, 30]);
  assert.deepEqual(reminderMinutes(aniv), [1440, 0]);
  assert.deepEqual(reminderMinutes({ ...dent, reminder: null, eve: undefined }), []);
  assert.ok(!w.some((x) => x.id === eventId('e', 'velho') || x.id === eventId('e', 'longe')));
});

test('tarefas não vão para a agenda (vão para o Google Tarefas, N9.6)', () => {
  assert.ok(!wantedEvents(base(), TODAY).some((x) => x.id.startsWith('t')));
});

test('id do evento: só letras a-v e números, fixo para o mesmo item', () => {
  const id = eventId('c', 'fatura:cartão-1:2026-11');
  assert.match(id, /^[a-v0-9]{5,1024}$/);
  assert.equal(id, eventId('c', 'fatura:cartão-1:2026-11'));
  assert.notEqual(eventId('e', 'x1'), eventId('t', 'x1'));
});

test('diferença: cria o novo, muda o alterado, restaura o excluído no Google, tira o que saiu', () => {
  const w = wantedEvents(base(), TODAY);
  const [a, b, c] = w;
  const existing: ExistingEvent[] = [
    { id: a.id, cancelled: false, sig: a.sig }, // igual: nada
    { id: b.id, cancelled: false, sig: 'antigo' }, // mudou
    { id: c.id, cancelled: true, sig: c.sig }, // excluído lá: restaurar
    { id: 'esaiu', cancelled: false, sig: 'x' }, // não existe mais no app
    { id: 'ejaexcluido', cancelled: true, sig: 'x' },
  ];
  const p = diffEvents(w, existing);
  assert.deepEqual(p.update.map((x) => x.id), [b.id, c.id]);
  assert.deepEqual(p.remove, ['esaiu']);
  assert.equal(p.insert.length, w.length - 3);
});

test('N3 🔔: compromisso com o sino desligado vai sem aviso; tarefa com sino ganha aviso às 9h do prazo', () => {
  const d = base();
  d.events = d.events.map((e) => (e.id === 'ev1' ? { ...e, remind: false } : e));
  d.tasks = d.tasks.map((t) => (t.id === 't1' ? { ...t, remind: true, notes: 'Levar foto' } : t));
  const w = wantedEvents(d, TODAY);
  assert.equal(w.find((x) => x.id === eventId('e', 'ev1'))!.reminder, null);
  assert.equal(w.find((x) => x.id === eventId('e', 'ev3'))!.reminder, 30);
  const t = w.find((x) => x.id === eventId('t', 't1'))!;
  assert.equal(t.summary, '✅ Renovar CNH');
  assert.equal(t.start, '2026-11-20T09:00:00');
  assert.equal(t.reminder, 0);
  assert.match(t.description, /Levar foto/);
  assert.ok(!w.some((x) => x.id === eventId('t', 't2')));
});

test('C19: conta paga sem acesso ao Google pede um toque para tirar o aviso', () => {
  const g = { ...emptyData().settings.googleCalendar, on: true, bills: true };
  assert.equal(billNeedsTap(g, true, false), true);
  assert.equal(billNeedsTap(g, true, true), false, 'com acesso, a sincronização tira sozinha');
  assert.equal(billNeedsTap(g, false, false), false, 'sem conta Google, não há aviso lá');
  assert.equal(billNeedsTap({ ...g, bills: false }, true, false), false, 'contas desligadas no Google Agenda');
  assert.equal(billNeedsTap({ ...g, on: false }, true, false), false);
});

test('M54.4: bloco da rotina com 🔔 avisa na hora em que começa; sem sino, feito ou pulado não', async () => {
  const { normalize } = await import('./data.ts');
  const { markBlock, skipDay } = await import('./rotinas.ts');
  const r = normalize({}).rotinas;
  const withBell = { ...r, models: r.models.map((m) => ({ ...m, blocks: m.blocks.map((b) => (b.id === 'rot-e4' || b.id === 'rot-e1' ? { ...b, remind: true } : b)) })) };
  let d: AppData = { ...base(), rotinas: withBell };
  // Quarta (hoje): Alongamento já feito sai; Estudos avisa às 18:30.
  d = markBlock(TODAY, withBell.models.find((m) => m.blocks.some((b) => b.id === 'rot-e1'))!.blocks.find((b) => b.id === 'rot-e1')!, 'feito')(d);
  // Segunda que vem: dia pulado, nada.
  d = skipDay('2026-11-16', true)(d);
  const blocks = wantedEvents(d, TODAY).filter((e) => e.summary.startsWith('🕒'));
  const today = blocks.filter((e) => e.start.startsWith(TODAY));
  assert.deepEqual(today.map((e) => [e.summary, e.start, e.end, e.reminder]), [['🕒 Estudos, pesquisas, sem pressão', `${TODAY}T18:30:00`, `${TODAY}T20:00:00`, 0]]);
  assert.equal(blocks.some((e) => e.start.startsWith('2026-11-16')), false);
  // Seg e qua das 2 semanas: hoje (1) + 18 (2) + 23 (2) − 16 pulado = 5 avisos de bloco.
  assert.equal(blocks.length, 5);
  assert.match(blocks[0].id, /^[a-v0-9]+$/);
  // Sem sino em nenhum: nenhum aviso de bloco.
  assert.equal(wantedEvents({ ...base(), rotinas: r }, TODAY).some((e) => e.summary.startsWith('🕒')), false);
  // O sino sobrevive ao backup.
  assert.equal(normalize(JSON.parse(JSON.stringify(d))).rotinas.models.flatMap((m) => m.blocks).filter((b) => b.remind).length, 2);
});

test('E61: resumo por tipo, aviso em texto e lista por dia', () => {
  const d = base();
  d.tasks = d.tasks.map((t) => (t.id === 't1' ? { ...t, remind: true } : t));
  const w = wantedEvents(d, TODAY);
  const s = calendarSummary(w);
  assert.equal(s.evento.count, 3);
  assert.equal(s.tarefa.count, 1);
  assert.equal(s.conta.count, 0);
  assert.equal(s.evento.days, 60);
  assert.equal(s.remedio.days, 14);
  const dent = w.find((x) => x.id === eventId('e', 'ev1'))!;
  assert.equal(dent.kind, 'evento');
  assert.equal(dent.title, 'Dentista');
  assert.equal(reminderText(dent), 'aviso 1 dia antes e 30 min antes');
  assert.equal(reminderText({ ...dent, reminder: 0, start: '2026-11-13T09:00:00' }), 'aviso 1 dia antes e no dia às 9h');
  assert.equal(reminderText({ ...dent, eve: undefined }), 'aviso 30 min antes');
  assert.equal(reminderText(w.find((x) => x.kind === 'tarefa')!), 'aviso às 9h');
  assert.equal(reminderText({ ...dent, reminder: null }), 'sem aviso');
  assert.equal(reminderText({ ...dent, eve: undefined, reminder: 0, start: '2026-11-12T14:30:00' }), 'aviso às 14h30');
  const days = eventsByDay(w);
  assert.deepEqual(days.map((x) => x.day), ['2026-11-12', '2026-11-13', '2026-11-14', '2026-11-20']);
  // Compromissos desligados: somem do resumo e da lista.
  const off = { ...d, settings: { ...d.settings, googleCalendar: { ...d.settings.googleCalendar, events: false } } };
  assert.equal(calendarSummary(wantedEvents(off, TODAY)).evento.count, 0);
});

test('N14 parte 2: toque que virou lembrete vai para a agenda em cada horário, por 14 dias', () => {
  const rem = { text: 'Beba água', date: null, days: [0, 1, 2, 3, 4, 5, 6], times: ['10:00', '14:00'], google: true };
  const w = wantedEvents(setReminder(base(), 'agua', rem), TODAY).filter((x) => x.kind === 'toque');
  assert.equal(w.length, 28);
  assert.equal(new Set(w.map((x) => x.id)).size, 28);
  assert.ok(w.every((x) => /^[a-v0-9]+$/.test(x.id)));
  assert.deepEqual([w[0].summary, w[0].start, w[0].end, w[0].reminder], ['🔔 Beba água', '2026-11-11T10:00:00', '2026-11-11T10:05:00', 0]);
  assert.equal(wantedEvents(setReminder(base(), 'agua', { ...rem, google: false }), TODAY).filter((x) => x.kind === 'toque').length, 0);
});

test('I5: todo aviso leva o link que abre a ficha certa', () => {
  const d = base();
  d.events = [...d.events, { id: 'car-m-1', title: 'Equipe', date: '2026-11-15', time: '10:00', location: '', description: '', origin: 'carreira/abrir-m-1' }];
  d.tasks = d.tasks.map((t) => (t.id === 't1' ? { ...t, remind: true } : t));
  d.expenses = [{ id: 'luz', description: 'Luz', amount: 90, dueDate: '2026-11-15', paidAt: null, cardId: null }] as unknown as AppData['expenses'];
  d.health = { ...d.health, meds: [{ ...newMed('vit', TODAY, ''), name: 'Vitamina', times: ['08:00'], remind: true }] };
  const w = wantedEvents(setReminder(d, 'agua', { text: 'Beber água', date: null, days: [0, 1, 2, 3, 4, 5, 6], times: ['10:00'], google: true }), TODAY);
  const link = (ref: string) => /Abrir no app: https:\/\/leoemfs\.github\.io\/Central-Pessoal\/#\/(\S+)/.exec(w.find((x) => x.ref === ref)!.description)?.[1];
  assert.equal(link('ev1'), 'agenda/editar/ev1');
  assert.equal(link('car-m-1'), 'carreira/abrir-m-1');
  assert.equal(link('t1'), 'tarefas/editar/t1');
  assert.equal(link('luz'), 'financas/editar/luz');
  assert.equal(link('vit'), 'saude/abrir-m-vit');
  assert.equal(link('agua'), 'saudehoje');
  assert.ok(w.every((x) => x.description.includes('Abrir no app: ') && x.sig.includes('Abrir no app: ')));
});
