import { test } from 'node:test';
import assert from 'node:assert/strict';
import { homeToggles, setHomeCard } from './homeCards.ts';

test('lista só cartões sem trava e de módulos à vista', () => {
  const t = homeToggles(undefined, ['jornada']);
  const ids = t.map((c) => c.id);
  assert.ok(!ids.includes('humor') && !ids.includes('dia') && !ids.includes('backup'));
  assert.ok(!ids.includes('jornada'));
  assert.ok(ids.includes('mes') && t.every((c) => c.on));
});

test('desligar e ligar de novo guarda a posição', () => {
  const off = setHomeCard(undefined, 'objetivos', false);
  assert.ok(off.hidden.includes('objetivos'));
  assert.equal(homeToggles(off, []).find((c) => c.id === 'objetivos')?.on, false);
  const on = setHomeCard(off, 'objetivos', true);
  assert.ok(!on.hidden.includes('objetivos'));
  assert.deepEqual(on.order, off.order);
});

test('cartão com trava não desliga', () => {
  assert.ok(!setHomeCard(undefined, 'dia', false).hidden.includes('dia'));
});
