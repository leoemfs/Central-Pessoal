import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GAMES } from './jornada/games.ts';
import { TUNES } from './jornada/trilhas.ts';

test('Todo mini game tem som: música de fundo, a do próprio jogo ou a respiração', () => {
  const own = ['brilho', 'piano', 'respira'];
  assert.deepEqual([...Object.keys(TUNES), ...own].sort(), GAMES.map((g) => g.id).sort());
});

test('Músicas: em ordem, sem buraco grande, baixinhas e com notas que o celular toca', () => {
  for (const [id, t] of Object.entries(TUNES)) {
    assert.equal(t.steps[0].at, 0, `${id} começa na hora`);
    t.steps.forEach((s, i) => {
      const next = t.steps[i + 1]?.at ?? t.length;
      assert.ok(next >= s.at && (next - s.at) * t.beat < 2.5, `${id} ${s.at}`);
      assert.ok(s.level <= 0.5 && s.notes.every((n) => n >= 40 && n <= 88), `${id} ${s.at}`);
    });
    const seconds = t.length * t.beat;
    assert.ok(seconds > 20 && seconds < 80, `${id}: ${seconds} s até repetir`);
  }
});

test('A última passada vem sem a melodia', () => {
  for (const [id, t] of Object.entries(TUNES)) {
    const passes = ['sudoku', 'g2048', 'trio'].includes(id) ? 2 : 3;
    const size = t.length / passes;
    const count = (p: number) => t.steps.filter((s) => Math.floor(s.at / size) === p).length;
    assert.ok(count(passes - 1) < count(0), id);
  }
});
