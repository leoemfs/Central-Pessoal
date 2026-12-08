import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classSeconds, FIRST_CLASS, POSES, poseVideoKey, switchSide, YOGA, yogaCue } from './yoga.ts';
import { FIGURES } from './bonecos.ts';

test('toda postura tem boneco e texto', () => {
  assert.equal(Object.keys(POSES).length, 15);
  for (const [id, p] of Object.entries(POSES)) {
    assert.ok(FIGURES[p.fig], `boneco de ${id}`);
    assert.ok(p.how && p.breath && p.support, `texto de ${id}`);
  }
});

test('aulas: posturas existem e a duração bate com os minutos', () => {
  assert.deepEqual(Object.keys(YOGA), ['comecar', 'bomdia', 'costas', 'dormir', 'forca']);
  assert.equal(Object.keys(YOGA)[0], FIRST_CLASS);
  for (const [id, c] of Object.entries(YOGA)) {
    for (const [p] of c.moves) assert.ok(POSES[p], `${id}: ${p}`);
    assert.ok(Math.abs(classSeconds(c) / 60 - c.minutes) <= 0.5, `${id}: ${classSeconds(c)} s`);
  }
});

test('voz e troca de lado', () => {
  assert.equal(yogaCue(POSES.ponte), 'Ponte. Deitado, joelhos dobrados. Suba o quadril e desça devagar. Inspire ao subir, expire ao descer.');
  assert.equal(switchSide(POSES.arvore, 120, 60), true);
  assert.equal(switchSide(POSES.arvore, 120, 59), false);
  assert.equal(switchSide(POSES.ponte, 120, 60), false);
  assert.equal(poseVideoKey('cobra'), 'yoga:cobra');
});
