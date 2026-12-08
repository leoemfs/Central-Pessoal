import { test } from 'node:test';
import assert from 'node:assert/strict';
import { amountSpoken, asSound, exerciseCue, nextSound, restCue, spoken, stretchCue, tenLeft } from './voz.ts';

test('modo do som: padrão e ciclo', () => {
  assert.equal(asSound(undefined), 'voz');
  assert.equal(asSound('sino'), 'sino');
  assert.equal(nextSound('voz'), 'sino');
  assert.equal(nextSound('sino'), 'silencio');
  assert.equal(nextSound('silencio'), 'voz');
});

test('textos falados', () => {
  assert.equal(spoken('Inclinação lateral · direita'), 'Inclinação lateral, direita');
  assert.equal(stretchCue('Ponte', 'Deitado(a), suba o quadril.'), 'Ponte. Deitado, suba o quadril.');
  assert.equal(amountSpoken('reps', 12), '12 vezes');
  assert.equal(amountSpoken('tempo', 30), '30 segundos');
  assert.equal(exerciseCue('Agachamento', 'reps', 12), 'Agachamento, 12 vezes.');
  assert.equal(restCue(false, 30, 'Flexão', 'reps', 10), 'Descanso de 30 segundos. Próximo: Flexão, 10 vezes.');
  assert.equal(restCue(true, 30, 'Prancha', 'tempo', 20), 'Prepare-se. Primeiro: Prancha, 20 segundos.');
});

test('faltam 10 segundos só em etapas longas', () => {
  assert.equal(tenLeft(30, 10), true);
  assert.equal(tenLeft(30, 9), false);
  assert.equal(tenLeft(15, 10), false);
});
