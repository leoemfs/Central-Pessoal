import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { emptyStudy, normalizeStudy } from './estudos.ts';
import { applyPack, parsePack, type StudyPack } from './studyPack.ts';

const NOW = '2026-11-16T10:00:00.000Z';
for (const file of ['central-pessoal', 'curso-claude', 'curso-github']) {
  test(`E92: ${file} importado com o nome antigo vira MyKhaos, com os mesmos ids, e importar de novo não duplica`, () => {
    // M75: o link central-pessoal trouxe um curso novo, com id novo; quem importou o antigo tem o id cp-como-foi-feito.
    const raw = readFileSync(new URL(`../public/estudos/${file}.json`, import.meta.url), 'utf8').replace('"id": "central-pessoal"', '"id": "cp-como-foi-feito"');
    assert.ok(!raw.includes('Central Pessoal'));
    const neu = parsePack(raw) as StudyPack;
    const old = parsePack(raw.replaceAll('MyKhaos', 'Central Pessoal')) as StudyPack;
    const before = applyPack(emptyStudy(), old, NOW).study;
    before.notebooks[0].pages[0].explain = 'Meu Central Pessoal';
    const after = normalizeStudy(JSON.parse(JSON.stringify(before)));
    const text = JSON.stringify(after);
    assert.equal(text.split('Central Pessoal').length - 1, 1); // só o texto da pessoa
    assert.equal(after.notebooks[0].pages[0].explain, 'Meu Central Pessoal');
    const ids = (s: typeof after) => [s.themes, s.tracks, s.cycles, s.notebooks, s.maps, s.sources].map((l) => l.map((x) => x.id)).concat([s.notebooks[0].pages.map((p) => p.id), s.tracks.flatMap((t) => t.topics.map((x) => x.id))]);
    assert.deepEqual(ids(after), ids(before));
    const again = applyPack(after, neu, NOW).study;
    assert.deepEqual(ids(again), ids(before));
  });
}

test('E92: notebook da própria pessoa não muda', () => {
  const s = normalizeStudy({ notebooks: [{ id: 'n1', name: 'Ideias do Central Pessoal', pages: [] }] });
  assert.equal(s.notebooks[0].name, 'Ideias do Central Pessoal');
});
