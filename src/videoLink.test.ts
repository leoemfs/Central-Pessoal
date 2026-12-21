import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appName, oembedUrl, parseVideoLink, titleFromOembed } from './videoLink.ts';

const ID = 'dQw4w9WgXcQ';

test('vídeo do YouTube em vários formatos', () => {
  for (const link of [
    `https://www.youtube.com/watch?v=${ID}`,
    `youtube.com/watch?v=${ID}&t=42s`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://youtu.be/${ID}?si=abc`,
    `https://www.youtube.com/shorts/${ID}`,
    `https://www.youtube.com/embed/${ID}`,
  ]) {
    const v = parseVideoLink(link);
    assert.ok(v, link);
    assert.equal(v.kind, 'video');
    assert.equal(v.id, ID);
    assert.equal(v.app, 'youtube');
    assert.equal(v.thumb, `https://i.ytimg.com/vi/${ID}/hqdefault.jpg`);
    assert.equal(v.url, `https://www.youtube.com/watch?v=${ID}`);
  }
});

test('YT Music: música e playlist', () => {
  const m = parseVideoLink(`https://music.youtube.com/watch?v=${ID}&feature=share`);
  assert.equal(m?.app, 'ytmusic');
  assert.equal(m?.kind, 'video');
  assert.equal(m?.url, `https://music.youtube.com/watch?v=${ID}`);
  assert.equal(appName(m!), 'YT Music');
  const p = parseVideoLink('https://music.youtube.com/playlist?list=PLabcdefghijKLMNOP');
  assert.deepEqual(p, { kind: 'playlist', id: 'PLabcdefghijKLMNOP', app: 'ytmusic', thumb: null, url: 'https://music.youtube.com/playlist?list=PLabcdefghijKLMNOP' });
});

test('playlist do YouTube; vídeo dentro de playlist guarda os dois', () => {
  assert.equal(parseVideoLink('youtube.com/playlist?list=PLabcdefghijKLMNOP')?.kind, 'playlist');
  const v = parseVideoLink(`https://www.youtube.com/watch?v=${ID}&list=PLabcdefghijKLMNOP`);
  assert.equal(v?.kind, 'video');
  assert.equal(v?.url, `https://www.youtube.com/watch?v=${ID}&list=PLabcdefghijKLMNOP`);
});

test('links estranhos e de fora ficam como link comum', () => {
  for (const link of ['', '   ', 'https://vimeo.com/123', 'https://example.com/watch?v=dQw4w9WgXcQ', 'https://www.youtube.com/', 'https://www.youtube.com/watch?v=curto', 'https://www.youtube.com/@canal', 'texto com youtube.com/watch?v=dQw4w9WgXcQ', 'notyoutube.com/watch?v=dQw4w9WgXcQ', 'http://']) {
    assert.equal(parseVideoLink(link), null, link);
  }
});

test('oEmbed: endereço e título', () => {
  assert.match(oembedUrl(parseVideoLink(`youtu.be/${ID}`)!), /^https:\/\/www\.youtube\.com\/oembed\?format=json&url=https%3A%2F%2Fwww\.youtube\.com%2Fwatch%3Fv%3DdQw4w9WgXcQ$/);
  assert.equal(titleFromOembed({ title: ' Aula 1 ' }), 'Aula 1');
  assert.equal(titleFromOembed(null), '');
  assert.equal(titleFromOembed({ title: 3 }), '');
});
