import { test } from 'node:test';
import assert from 'node:assert/strict';
import { amountSpoken, cleanSpeech, homeSay, nextSoundMode, pickVoice, readSoundMode, secondsText, soundLabel, stretchSay, warnAt } from './fala.ts';

test('modo do som: padrão Sino e voz, respeitando o sino desligado de antes', () => {
  assert.equal(readSoundMode(null, null), 'voz');
  assert.equal(readSoundMode(null, '1'), 'voz');
  assert.equal(readSoundMode(null, '0'), 'silencio');
  assert.equal(readSoundMode('sino', '0'), 'sino');
  assert.equal(readSoundMode('xyz', null), 'voz');
});

test('botão do topo gira entre os três modos', () => {
  assert.equal(nextSoundMode('voz'), 'sino');
  assert.equal(nextSoundMode('sino'), 'silencio');
  assert.equal(nextSoundMode('silencio'), 'voz');
  assert.equal(soundLabel('sino'), 'Só sino');
});

test('tempo falado', () => {
  assert.equal(secondsText(1), '1 segundo');
  assert.equal(secondsText(30), '30 segundos');
  assert.equal(secondsText(60), '1 minuto');
  assert.equal(secondsText(90), '1 minuto e 30 segundos');
  assert.equal(secondsText(120), '2 minutos');
  assert.equal(amountSpoken('reps', 12), '12 vezes');
  assert.equal(amountSpoken('reps', 1), '1 vez');
  assert.equal(amountSpoken('tempo', 45), '45 segundos');
});

test('frases do alongamento e do treino em casa', () => {
  assert.equal(stretchSay('Ponte', 30, 'Suba o quadril.'), 'Ponte. 30 segundos. Suba o quadril.');
  const ag = { name: 'Agachamento', kind: 'reps' as const };
  assert.equal(homeSay('preparar', ag, 12), 'Prepare-se. Primeiro: Agachamento, 12 vezes.');
  assert.equal(homeSay('descanso', ag, 12, 30), 'Descanso de 30 segundos. A seguir: Agachamento, 12 vezes.');
  assert.equal(homeSay('agora', ag, 12), 'Agora: Agachamento, 12 vezes. Toque em Feito quando terminar.');
  assert.equal(homeSay('agora', { name: 'Prancha', kind: 'tempo' }, 30), 'Agora: Prancha, 30 segundos.');
});

test('aviso de 10 segundos só em trechos longos', () => {
  assert.equal(warnAt(10, 30), 'Faltam 10 segundos.');
  assert.equal(warnAt(10, 20), null);
  assert.equal(warnAt(11, 30), null);
});

test('texto limpo para falar', () => {
  assert.equal(cleanSpeech('Perceba o ar entrando pelo nariz…'), 'Perceba o ar entrando pelo nariz,');
  assert.equal(cleanSpeech('…e saindo devagar, sem forçar.'), 'e saindo devagar, sem forçar.');
  assert.equal(cleanSpeech('Fique parado(a) e escute.'), 'Fique parado e escute.');
});

test('escolhe voz em português do Brasil, de preferência sem internet', () => {
  const vs = [
    { name: 'English', lang: 'en-US', localService: true },
    { name: 'Portugal', lang: 'pt-PT', localService: true },
    { name: 'Google online', lang: 'pt-BR', localService: false },
    { name: 'Aparelho', lang: 'pt_BR', localService: true },
  ];
  assert.equal(pickVoice(vs)?.name, 'Aparelho');
  assert.equal(pickVoice(vs.slice(0, 2))?.name, 'Portugal');
  assert.equal(pickVoice(vs.slice(0, 1)), null);
});
