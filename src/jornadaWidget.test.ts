import { mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import { allNotices } from './notices.ts';
import { journeyDay, missionTap, shownMissions } from './jornadaWidget.ts';
import { missionsToday, type Mission } from './jornada/missions.ts';
import { pendingChests } from './jornada/rules.ts';

const MON = '2026-11-16';
const NOW = new Date(`${MON}T10:00:00`);
mock.timers.enable({ apis: ['Date'], now: NOW });
const make = () => {
  const d = normalize({
    settings: { journeyUnlockedAt: '2026-11-01T10:00:00', journeyChoice: 'quero', journalRhythm: { mode: 'todo-dia', perWeek: 3, days: [] } },
    habits: [
      { id: 'cama', name: 'Arrumar a cama', kind: 'ritual', days: [0, 1, 2, 3, 4, 5, 6], startDate: '2026-11-01', createdAt: '2026-11-01T10:00:00', checks: [MON], time: '07:00', auto: [] },
      { id: 'agua', name: 'Beber água', kind: 'construir', days: [0, 1, 2, 3, 4, 5, 6], startDate: '2026-11-01', createdAt: '2026-11-01T10:00:00', checks: [], time: '09:00' },
      { id: 'fumar', name: 'Fumar', kind: 'abandonar', startDate: '2026-11-01', createdAt: '2026-11-01T10:00:00', slips: [MON] },
    ],
    tasks: [{ id: 't', title: 'Renovar a CNH', due: MON, createdAt: '2026-11-10T10:00:00' }],
    expenses: [{ id: 'luz', description: 'Luz', amount: 182, dueDate: MON, categoryId: 'casa', createdAt: '2026-11-10T10:00:00' }],
    boxes: [{ id: 'cx', name: 'Viagem', target: 1000, moves: [], plan: { amount: 50, every: 'semana', startDate: MON } }],
    journey: { avatar: { gender: 'f', skin: 'media', hair: 'preto', name: 'Ana' }, chests: [{ key: 'boas-vindas', kind: 'dourado', openedAt: '2026-11-01', gold: 50, crystals: 1, item: 'couro' }] },
  } as never);
  return { ...d, rotinas: { ...d.rotinas, week: ['', '', '', '', '', '', ''] } };
};

test('6A widget Jornada: nível, missões do dia e baús', () => {
  const d = make();
  const v = journeyDay(d, d, MON)!;
  assert.ok(v.card.ready && v.card.level >= 1);
  assert.equal(v.missions.length, missionsToday(d, MON).length, 'as mesmas da Jornada');
  assert.equal(v.done, 1);
  assert.equal(v.next?.action.type === 'habit' && v.next.action.id, 'agua', 'pula o que já foi feito');
  assert.equal(v.card.chests, pendingChests(d, d.journey, MON, v.card.level).length);
  // Não aparece sem a Jornada; sem personagem, só convida; módulo trancado não mostra as missões dele.
  assert.equal(journeyDay({ ...d, settings: { ...d.settings, journeyChoice: 'depois' } }, d, MON), null);
  assert.equal(journeyDay({ ...d, journey: { ...d.journey, avatar: null } }, d, MON)!.card.ready, false);
  assert.ok(!journeyDay(d, { ...d, expenses: [] }, MON)!.missions.some((m) => m.kind === 'conta'));
});

test('6A widget Jornada: um toque cumpre com a regra do módulo, o aviso some e Desfazer volta tudo', () => {
  const d = make();
  const seen = new Set<string>();
  for (const m of missionsToday(d, MON)) {
    const t = missionTap(d, m, MON);
    if (!t || 'to' in t) continue;
    seen.add(t.label);
    const after = t.run(d);
    assert.equal(missionsToday(after, MON).find((x) => x.id === m.id)?.done, true, `${m.id} cumprida`);
    assert.deepEqual(missionsToday(t.undo(after), MON), missionsToday(d, MON), `${m.id} desfeita`);
    if (m.kind !== 'caixinha') assert.ok(allNotices(after, MON, NOW).length < allNotices(d, MON, NOW).length, `${m.id}: aviso some do sino`);
  }
  assert.deepEqual([...seen].sort(), ['Feita', 'Fiz', 'Guardei', 'Paguei']);
  const by = (k: Mission['kind']) => missionsToday(d, MON).find((m) => m.kind === k)!;
  assert.deepEqual(missionTap(d, by('diario'), MON), { label: 'Escrever', to: 'diario/nova' });
  assert.equal(missionTap(d, by('abandonar'), MON), null, 'recaída não se marca');
  assert.equal(missionTap(d, by('ritual'), MON), null, 'já feita');
});

test('6A widget Jornada: a lista dá preferência ao que falta, sem trocar a ordem', () => {
  const m = (id: string, done: boolean) => ({ id, done }) as Mission;
  const list = [m('a', true), m('b', false), m('c', true), m('d', false)];
  assert.deepEqual(shownMissions(list, 3).map((x) => x.id), ['a', 'b', 'd']);
  assert.deepEqual(shownMissions(list, 1).map((x) => x.id), ['b']);
  assert.equal(shownMissions(list, 9).length, 4);
});
