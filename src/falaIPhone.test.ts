import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ehIPhone, escutaIPhone, recomecou } from './falaIPhone.ts';

test('ehIPhone: iPhone e iPad sim; Android, Mac e Windows não', () => {
  assert.equal(ehIPhone({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15' }), true);
  assert.equal(ehIPhone({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', maxTouchPoints: 5 }), true);
  assert.equal(ehIPhone({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', maxTouchPoints: 0 }), false);
  assert.equal(ehIPhone({ userAgent: 'Mozilla/5.0 (Linux; Android 16; Pixel 7) Chrome/143', platform: 'Linux armv81', maxTouchPoints: 5 }), false);
});

/** Cada passo: [milésimos, lista que o iPhone mandou]; devolve o último texto. */
const ouve = (passos: [number, string[]][]) => {
  const escuta = escutaIPhone();
  return passos.map(([t, l]) => escuta(l, t).join(' | ')).at(-1);
};

test('pausa: o texto recomeça e o começo da frase não se perde', () => {
  assert.equal(ouve([[500, ['Gastei']], [900, ['Gastei 35']], [3000, ['No']], [3300, ['No mercado']]]), 'Gastei 35 No mercado');
  assert.equal(ouve([[500, ['dentista']], [2500, ['sexta']], [2800, ['sexta às 15h']]]), 'dentista sexta às 15h');
});

test('duas pausas seguidas guardam os três pedaços', () => {
  assert.equal(ouve([[500, ['gastei 35']], [2600, ['no mercado']], [5000, ['débito']]]), 'gastei 35 no mercado débito');
});

test('correção do que ouviu não vira pedaço novo', () => {
  assert.equal(ouve([[500, ['gastei trinta e cinco']], [900, ['gastei 35']]]), 'gastei 35');
  assert.equal(ouve([[500, ['cesta']], [800, ['sexta']]]), 'sexta'); // rápido: ainda é a mesma fala
  assert.equal(ouve([[500, ['dentista cesta']], [2500, ['dentista sexta']]]), 'dentista sexta');
  assert.equal(recomecou('a gente gastei 35', 'gastei 35'), false);
});

test('continuar depois da pausa sem recomeçar segue igual', () => {
  assert.equal(ouve([[500, ['gastei 35']], [3000, ['gastei 35 no mercado']]]), 'gastei 35 no mercado');
});

test('no fim, texto vazio não apaga a frase, e a frase inteira não duplica', () => {
  assert.equal(ouve([[500, ['água 250']], [900, ['']]]), 'água 250');
  assert.equal(ouve([[500, ['gastei 35']], [3000, ['no']], [3300, ['no mercado']], [3500, ['Gastei 35 no mercado']]]), 'Gastei 35 no mercado');
});

test('trechos já fechados ficam no lugar', () => {
  assert.equal(ouve([[500, ['gastei 35']], [2500, ['gastei 35', 'no']], [2700, ['gastei 35', 'no mercado']]]), 'gastei 35 | no mercado');
});
