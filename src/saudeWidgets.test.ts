import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalizeHabit } from './data.ts';
import { newMed } from './remedios.ts';
import { dayToques } from './toques.ts';
import {
  doseLate, drinkWater, medsToday, restoreSleep, sleepAverage, sleepNights, sleepSnap, tapBed, tapDose, tapWake, undoWater, waterDays, waterNow,
} from './saudeWidgets.ts';
import { rotateIndex, rotateKey, slot } from './widgetGrid.ts';
import { sonoIntoGrid } from './homeCards.ts';
import type { AppData } from './types.ts';

const TODAY = '2026-12-15';
const base = (): AppData => emptyData();
const aguaShown = (d: AppData, now: string) => dayToques(d, TODAY, now, d.settings.notices.dismissed).some((t) => t.id === 'agua');

test('Água: +passo soma, tira o toque "Beber água" do sino e Desfazer devolve os dois', () => {
  const d = base();
  assert.equal(waterNow(d, TODAY).amount, 0);
  assert.ok(aguaShown(d, '10:30'));
  const r = drinkWater(d, TODAY, '10:30', 250);
  assert.equal(waterNow(r.data, TODAY).amount, 250);
  assert.ok(!aguaShown(r.data, '10:30'));
  const back = undoWater(r.data, TODAY, 0, r.keys);
  assert.equal(waterNow(back, TODAY).amount, 0);
  assert.ok(aguaShown(back, '10:30'));
  // O próximo horário de água (14h) volta a lembrar: dispensou só o que estava à mostra.
  assert.ok(aguaShown(r.data, '14:30'));
});

test('Água com hábito ligado: grava no hábito (o mesmo anel do Núcleo)', () => {
  const h = normalizeHabit({ id: 'agua', name: 'Água', kind: 'ritual', goal: 2000, unit: 'ml', days: [0, 1, 2, 3, 4, 5, 6], createdAt: '2026-12-01T12:00:00' });
  const d0 = base();
  const d: AppData = { ...d0, habits: [h], health: { ...d0.health, water: { ...d0.health.water, habitId: 'agua' } } };
  const r = drinkWater(d, TODAY, '09:00', 500);
  assert.equal(r.data.habits[0].amounts[TODAY], 500);
  assert.equal(waterNow(r.data, TODAY).left, 1500);
  assert.equal(waterDays(r.data, TODAY).at(-1)?.amount, 500);
});

test('Sono: Vou dormir e Acordei com a hora de agora; Desfazer volta como estava', () => {
  const d = base();
  const bed = tapBed(d, '2026-12-14', '23:10');
  assert.equal(bed.health.sleepOpen?.bed, '23:10');
  const snap = sleepSnap(bed, TODAY);
  const woke = tapWake(bed, TODAY, '07:00');
  assert.deepEqual([woke.health.sleep[TODAY]?.bed, woke.health.sleep[TODAY]?.wake], ['23:10', '07:00']);
  assert.equal(woke.health.sleepOpen, null);
  // Acordar tira o toque "Registrar o sono".
  assert.ok(!dayToques(woke, TODAY, '09:00', {}).some((t) => t.id === 'sono'));
  const back = restoreSleep(woke, snap);
  assert.equal(back.health.sleep[TODAY], undefined);
  assert.equal(back.health.sleepOpen?.bed, '23:10');
  assert.equal(sleepNights(woke, TODAY).at(-1)?.min, 470);
  assert.equal(sleepAverage(woke, TODAY), 470);
  assert.equal(sleepAverage(d, TODAY), null);
});

test('Remédios: próxima dose, atrasada e Tomei (tocar de novo desfaz)', () => {
  const d0 = base();
  const m = { ...newMed('vit', '2026-12-01', '2026-12-01T10:00:00'), name: 'Vitamina D', times: ['08:00', '20:00'] };
  const d: AppData = { ...d0, health: { ...d0.health, meds: [m] } };
  const t = medsToday(d, TODAY);
  assert.deepEqual([t.doses.length, t.taken, t.next?.time], [2, 0, '08:00']);
  assert.ok(doseLate(t.next!, '09:00'));
  const took = tapDose(d, TODAY, t.next!, '09:00');
  const t2 = medsToday(took, TODAY);
  assert.deepEqual([t2.taken, t2.next?.time], [1, '20:00']);
  assert.equal(took.health.taken[TODAY]['vit@08:00'], '09:00');
  assert.equal(medsToday(tapDose(took, TODAY, t.next!, '09:01'), TODAY).taken, 0);
});

test('Grade: o Sono entra logo depois da Água, uma vez só', () => {
  const g = [slot('tempo'), slot('saude', 'G'), slot('mes')];
  const out = sonoIntoGrid(g)!;
  assert.deepEqual(out.map((s) => s.widgets[0]), ['tempo', 'saude', 'sono', 'mes']);
  assert.equal(sonoIntoGrid(out), out);
  assert.deepEqual(sonoIntoGrid([slot('mes')])!.map((s) => s.widgets[0]), ['mes']);
  assert.equal(sonoIntoGrid(null), null);
});

test('Girar sozinha: Água e Sono (de Corpo e mente) aparecem de manhã', () => {
  const ids = ['nucleo', 'sono', 'mes'];
  const mods = ['nucleo', 'nucleo', 'financas'];
  assert.equal(rotateIndex(ids.map((id, i) => rotateKey(id, mods[i])), 8), 1);
  assert.equal(rotateIndex(['nucleo', 'saude'].map((id) => rotateKey(id, 'nucleo')), 9), 1);
});
