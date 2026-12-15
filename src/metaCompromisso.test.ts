import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { canSign, COMMITMENT_TEXT, eventBarOn, signCommitment, startEdition } from './metamorfose.ts';
import type { AppData } from './types.ts';

const T = '2026-12-11';
function accepted(): AppData {
  const d = startEdition(emptyData(), 2027, T);
  const ed = d.metamorfoses[0];
  return { ...d, metamorfoses: [{ ...ed, proposal: { newHabits: [], choices: {}, quits: [], once: [], goals: [], created: [], acceptedAt: T } }] };
}

test('N13 2b: só assina depois da proposta aceita, com texto e nome; vira ativa e ganha a barra', () => {
  const cru = startEdition(emptyData(), 2027, T);
  const id = cru.metamorfoses[0].id;
  assert.equal(canSign(cru.metamorfoses[0]), false);
  assert.equal(signCommitment(cru, id, COMMITMENT_TEXT, 'Leo', T), cru, 'sem proposta aceita, nada muda');
  const d = accepted();
  const id2 = d.metamorfoses[0].id;
  assert.equal(eventBarOn(d), false);
  assert.equal(signCommitment(d, id2, COMMITMENT_TEXT, '  ', T), d, 'sem nome, nada muda');
  const s = signCommitment(d, id2, ` ${COMMITMENT_TEXT} `, ' Leo ', T);
  const ed = s.metamorfoses[0];
  assert.equal(ed.status, 'ativa');
  assert.deepEqual(ed.commitment, { text: COMMITMENT_TEXT, name: 'Leo', signedAt: T, past: [] });
  assert.equal(eventBarOn(s), true);
});

test('N13 2b: rever guarda a versão anterior; backup antigo ganha compromisso null', () => {
  const d = accepted();
  const id = d.metamorfoses[0].id;
  const r = signCommitment(signCommitment(d, id, 'Primeiro', 'Leo', T), id, 'Segundo', 'Leo', '2027-03-11');
  assert.equal(r.metamorfoses[0].commitment?.text, 'Segundo');
  assert.deepEqual(r.metamorfoses[0].commitment?.past, [{ text: 'Primeiro', name: 'Leo', signedAt: T }]);
  const b = normalize({ ...r, metamorfoses: [{ id: 'a', year: 2026 }, { id: 'b', year: 2027, commitment: { text: 'x', name: '', signedAt: T } }, r.metamorfoses[0]] } as unknown as AppData);
  assert.equal(b.metamorfoses[0].commitment, null);
  assert.equal(b.metamorfoses[1].commitment, null);
  assert.deepEqual(b.metamorfoses[2].commitment, r.metamorfoses[0].commitment);
});
