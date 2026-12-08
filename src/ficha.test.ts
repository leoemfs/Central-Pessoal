import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import { fichaTecnica, longestStreak, since } from './ficha.ts';
import type { AppData } from './types.ts';

const TODAY = '2026-12-08';
const base = (): AppData => normalize({});
const block = (d: AppData, id: string) => fichaTecnica(d, TODAY).blocks.find((b) => b.id === id);
const line = (d: AppData, id: string, label: string) => block(d, id)?.lines.find((l) => l.label === label);

test('sem dados: nenhum bloco e nenhuma linha do tempo', () => {
  const f = fichaTecnica(base(), TODAY);
  assert.deepEqual(f.blocks, []);
  assert.deepEqual(f.timeline, []);
});

test('Você: desde quando, dias de uso e áreas', () => {
  const d = base();
  d.settings.activeDays = ['2026-10-01', '2026-10-02'];
  d.settings.visitDays = ['2026-10-02', '2026-10-05'];
  d.profile.areas = ['corpo', 'dinheiro'];
  assert.equal(line(d, 'voce', 'Dias de uso')?.value, '3');
  assert.match(line(d, 'voce', 'No app desde')?.value ?? '', /^01\/10\/2026 \(há 2 meses\)$/);
  assert.equal(line(d, 'voce', 'Quer melhorar')?.value, 'Corpo e saúde, Dinheiro');
  assert.equal(line(d, 'voce', 'Dias de uso')?.from, 'Uso do app');
});

test('sono médio só das noites (cochilos fora) e água média com dias na meta', () => {
  const d = base();
  d.health.sleep = { '2026-12-06': { bed: '23:00', wake: '07:00', feel: null }, '2026-12-07': { bed: '00:00', wake: '06:00', feel: null } };
  d.health.naps = { '2026-12-07': [{ start: '14:00', end: '16:00' }] };
  d.health.water.goal = 2000;
  d.health.water.days = { '2026-12-06': 2000, '2026-12-07': 1000 };
  assert.match(line(d, 'saude', 'Sono médio')?.value ?? '', /^7h .*2 noites/);
  assert.equal(line(d, 'saude', 'Água média')?.value, '1.500 ml por dia');
  assert.equal(line(d, 'saude', 'Dias na meta de água')?.value, '1 de 2');
});

test('rendas e gastos por mês: média dos meses fechados, sem o mês atual', () => {
  const d = normalize({
    incomes: [
      { id: 'i1', description: 'Salário', sourceId: 's', amount: 5000, date: '2026-10-05', receivedAt: '2026-10-05' },
      { id: 'i2', description: 'Salário', sourceId: 's', amount: 6000, date: '2026-11-05', receivedAt: '2026-11-05' },
      { id: 'i3', description: 'Salário', sourceId: 's', amount: 9000, date: '2026-12-05', receivedAt: '2026-12-05' },
      { id: 'i4', description: 'Previsto', sourceId: 's', amount: 100, date: '2026-11-20', receivedAt: null },
    ],
  });
  assert.equal(line(d, 'dinheiro', 'Rendas por mês')?.value.replace(/\s/g, ' '), 'R$ 5.500,00 em média');
});

test('carreira e caixinha completa entram na linha do tempo, da mais nova para a mais antiga', () => {
  const d = base();
  d.career.changes = [{ id: 'c1', date: '2026-03-01', kind: 'entrada', role: 'Analista', company: 'Acme', salary: 4000, note: '' }];
  d.boxes = [
    { id: 'b1', name: 'Viagem', color: '#22c55e', target: 1000, deadline: null, plan: null, marks: [], realizedAt: null, accountId: null, createdAt: '2026-01-01',
      moves: [
        { id: 'm1', date: '2026-05-01', amount: 600, kind: 'extra', reason: null, note: '' },
        { id: 'm2', date: '2026-06-01', amount: 500, kind: 'extra', reason: null, note: '' },
      ] },
  ];
  assert.equal(line(d, 'dinheiro', 'Cargo')?.value, 'Analista · Acme');
  assert.equal(line(d, 'conquistas', 'Caixinhas completas')?.value, '1');
  const tl = fichaTecnica(d, TODAY).timeline;
  assert.deepEqual(tl.map((m) => m.date), ['2026-06-01', '2026-03-01']);
});

test('sequência mais longa: dias programados seguidos', () => {
  const d = normalize({ habits: [{ id: 'h1', name: 'Ler', kind: 'construir', createdAt: '2026-12-01', checks: ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05', '2026-12-06'] }] });
  const h = d.habits[0];
  assert.equal(longestStreak(h, TODAY), 3);
  assert.equal(line(d, 'rotina', 'Sequência mais longa')?.value, '3 dias · Ler');
  assert.equal(line(d, 'rotina', 'Hábitos feitos')?.value, '5 vezes');
});

test('Jornada só aparece ligada', () => {
  const d = base();
  assert.equal(block(d, 'jornada'), undefined);
  d.settings.journeyChoice = 'quero';
  d.settings.journeyUnlockedAt = '2026-11-01';
  assert.match(line(d, 'jornada', 'Nível')?.value ?? '', /^\d+/);
});

test('since', () => {
  assert.equal(since(TODAY, TODAY), 'hoje');
  assert.equal(since('2026-12-01', TODAY), 'há 7 dias');
  assert.equal(since('2025-10-01', TODAY), 'há 1 ano e 2 meses');
});
