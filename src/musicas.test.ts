import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addMusic, musicChips, musicGroups } from './musicas.ts';
import { emptyStudy, normalizeStudy } from './estudos.ts';

const at = '2026-12-20T10:00:00.000Z';

test('normalize: dados antigos ganham lista vazia, categorias iniciais e watchedAt null', () => {
  const s = normalizeStudy({ sources: [{ id: 'a', title: 'X', url: 'https://youtu.be/dQw4w9WgXcQ', kind: 'video' }] });
  assert.deepEqual(s.music, []);
  assert.deepEqual(s.musicCats, ['Foco', 'Leitura', 'Aulas']);
  assert.equal(s.sources[0].watchedAt, null);
  assert.deepEqual(normalizeStudy({ musicCats: [] }).musicCats, []);
});

test('guardar música: só YouTube, sem repetir, categoria nova entra nas fichas', () => {
  let s = emptyStudy();
  s = addMusic(s, { id: '1', title: '', url: 'music.youtube.com/playlist?list=PLabcdefghijKLMNOP', cat: 'Foco', createdAt: at });
  s = addMusic(s, { id: '2', title: 'Chuva', url: 'https://youtu.be/dQw4w9WgXcQ', cat: 'Relax', createdAt: at });
  s = addMusic(s, { id: '3', title: 'De novo', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', cat: null, createdAt: at });
  s = addMusic(s, { id: '4', title: 'Fora', url: 'https://vimeo.com/1', cat: null, createdAt: at });
  assert.deepEqual(s.music.map((m) => m.id), ['2', '1']);
  assert.equal(s.music[1].title, 'Playlist');
  assert.deepEqual(s.musicCats, ['Foco', 'Leitura', 'Aulas', 'Relax']);
  const g = musicGroups(s.music, 'todas');
  assert.deepEqual([g.playlists.length, g.tracks.length], [1, 1]);
  assert.equal(musicGroups(s.music, 'Foco').tracks.length, 0);
  assert.deepEqual(musicChips(s).map((c) => `${c.label} ${c.count}`), ['Todas 2', 'Foco 1', 'Leitura 0', 'Aulas 0', 'Relax 1']);
});
