import test from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';

test('E71: práticas em grade por padrão; a lista escolhida fica guardada', () => {
  const view = (settings: object) => normalize({ settings }).settings.practiceView;
  assert.equal(view({}), 'grade');
  assert.equal(view({ practiceView: 'outra' }), 'grade');
  assert.equal(view({ practiceView: 'lista' }), 'lista');
});
