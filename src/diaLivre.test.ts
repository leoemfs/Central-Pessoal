import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import type { AppData } from './types.ts';
import { endFreeDay, FREE_REST_MS, freeCardHidden, freeDayProgress, freeInMenu, freeInviteShown, hideFreeCard, isFreeDay, startFreeDay } from './diaLivre.ts';
import { habitStreak, isScheduled } from './habits.ts';
import { allNotices } from './notices.ts';
import { dayToques } from './toques.ts';
import { missionsToday } from './jornada/missions.ts';
import { modelIdFor } from './rotinas.ts';

const T = '2026-11-10';
const base = () =>
  normalize({
    version: 2,
    habits: [
      { id: 'h', name: 'Ler', kind: 'ritual', days: [0, 1, 2, 3, 4, 5, 6], createdAt: '2026-11-01T08:00:00', checks: ['2026-11-07', '2026-11-08', '2026-11-09'] },
      { id: 'p', name: 'Correr', kind: 'construir', days: [0, 1, 2, 3, 4, 5, 6], createdAt: '2026-11-01T08:00:00', checks: [], pauses: [{ from: '2026-11-05', to: null }] },
    ],
    tasks: [{ id: 't', title: 'Pagar luz', done: false, due: T, createdAt: '2026-11-01T08:00:00' }],
  });

test('dados antigos: sem dia livre', () => {
  assert.equal(base().freeDay, null);
  assert.equal(normalize({ version: 2, freeDay: { day: 'x' } }).freeDay, null);
});

test('ligar: some aviso, toque e missão; hábito não conta falta; rotina livre', () => {
  const d0 = base();
  assert.ok(missionsToday(d0, T).length > 0);
  const d = startFreeDay(T)(d0);
  assert.equal(isFreeDay(d, T), true);
  assert.deepEqual(allNotices(d, T, new Date(`${T}T10:00:00`)), []);
  assert.deepEqual(dayToques(d, T, '10:00'), []);
  assert.deepEqual(missionsToday(d, T), []);
  const h = d.habits.find((x) => x.id === 'h')!;
  assert.equal(isScheduled(h, T), false);
  assert.equal(isScheduled(h, '2026-11-11'), true);
  // amanhã, sem marcar hoje, a sequência continua
  assert.equal(habitStreak({ ...h, checks: [...h.checks, '2026-11-11'] }, '2026-11-11'), 4);
  assert.equal(modelIdFor(d.rotinas, T), 'rot-livre');
  // só pausa quem não estava pausado
  assert.deepEqual(d.freeDay?.habits, ['h']);
});

test('no dia seguinte acaba sozinho', () => {
  const d = startFreeDay(T)(base());
  assert.equal(isFreeDay(d, '2026-11-11'), false);
  assert.ok(missionsToday(d, '2026-11-11').length >= 0);
});

test('encerrar devolve tudo como estava', () => {
  const d0 = base();
  const d = endFreeDay(T)(startFreeDay(T)(d0));
  assert.equal(d.freeDay, null);
  assert.deepEqual(d.habits, d0.habits);
  assert.deepEqual(d.rotinas.overrides, d0.rotinas.overrides);
});

test('cartão arrastado para o lado: some só hoje, volta amanhã, dia livre continua', () => {
  const d0 = startFreeDay(T)(base());
  assert.equal(freeCardHidden(d0, T), false);
  const d = hideFreeCard(T)(d0);
  assert.equal(freeCardHidden(d, T), true);
  assert.equal(freeCardHidden(d, '2026-11-11'), false);
  assert.ok(isFreeDay(d, T));
  assert.equal(normalize(JSON.parse(JSON.stringify(d))).settings.freeCardHiddenOn, T);
  assert.equal(base().settings.freeCardHiddenOn, '');
});

test('convite: some por 72h depois de usar (só no ⋮) e volta depois', () => {
  const at = Date.parse('2026-11-10T10:00:00');
  const d0 = base();
  assert.equal(d0.settings.freeUsedAt, 0);
  assert.equal(freeInviteShown(d0, T, at), true);
  assert.equal(freeInMenu(d0, T, at), false);
  const d = endFreeDay(T)(startFreeDay(T, at)(d0));
  assert.equal(d.settings.freeUsedAt, at);
  assert.equal(freeInviteShown(d, '2026-11-12', at + FREE_REST_MS - 1), false);
  assert.equal(freeInMenu(d, '2026-11-12', at + FREE_REST_MS - 1), true);
  assert.equal(freeInviteShown(d, '2026-11-13', at + FREE_REST_MS), true);
  assert.equal(normalize(JSON.parse(JSON.stringify(d))).settings.freeUsedAt, at);
  // Dia livre ligado: nada no ⋮ (a barra está no Início).
  assert.equal(freeInMenu(startFreeDay(T, at)(d0), T, at), false);
});

test('convite arrastado: vai para o ⋮ e volta amanhã', () => {
  const at = Date.parse('2026-11-10T10:00:00');
  const d = hideFreeCard(T)(base());
  assert.equal(freeInMenu(d, T, at), true);
  assert.equal(freeInviteShown(d, '2026-11-11', at + 86400000), true);
});

test('barra de percurso: quanto passou e quanto falta', () => {
  const p = freeDayProgress(new Date(2026, 10, 10, 14, 20));
  assert.equal(p.left, '9h40');
  assert.ok(Math.abs(p.done - 860 / 1440) < 1e-9);
  assert.equal(freeDayProgress(new Date(2026, 10, 10, 23, 35)).left, '25 min');
});

test('chave do Dia livre: instalação nova desligada; quem já usava segue como estava', () => {
  assert.equal(normalize(undefined).settings.freeDayOn, false);
  assert.equal(normalize(emptyData()).settings.freeDayOn, false);
  assert.equal(base().settings.freeDayOn, true);
  // Quem tinha tirado o cartão do Início continua sem ele, agora pela chave; religar mostra o convite de novo.
  const old = normalize({ version: 2, settings: { cards: { inicio: { order: ['perfil'], hidden: ['livre', 'ritmo'] } } } });
  assert.equal(old.settings.freeDayOn, false);
  assert.deepEqual(old.settings.cards.inicio.hidden, ['ritmo']);
  const on = normalize({ ...old, settings: { ...old.settings, freeDayOn: true } });
  assert.equal(on.settings.freeDayOn, true);
  assert.equal(freeInviteShown(on, T, Date.now()), true);
});

test('chave desligada: sem convite no Início e sem opção no ⋮, mesmo arrastado ou nas 72h; dia livre já ligado continua', () => {
  const at = Date.parse('2026-11-10T10:00:00');
  const off = (d: AppData): AppData => normalize({ ...d, settings: { ...d.settings, freeDayOn: false } });
  for (const d of [base(), hideFreeCard(T)(base()), endFreeDay(T)(startFreeDay(T, at)(base()))]) {
    assert.equal(freeInviteShown(off(d), T, at + 1), false);
    assert.equal(freeInMenu(off(d), T, at + 1), false);
  }
  assert.equal(isFreeDay(off(startFreeDay(T, at)(base())), T), true);
});
