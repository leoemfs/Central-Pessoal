import { test } from 'node:test';
import assert from 'node:assert/strict';
import { destacar, lerTexto } from './textoLivre.ts';

const TER = '2026-12-22'; // terça
const ev = (s: string, hoje = TER) => {
  const r = lerTexto(s, hoje, { local: true });
  return [r.title, r.date, r.time, r.location];
};

test('dentista sexta 15h, com e sem local', () => {
  assert.deepEqual(ev('dentista sexta 15h'), ['Dentista', '2026-12-25', '15:00', '']);
  assert.deepEqual(ev('dentista sexta às 15h na clínica Sorriso'), ['Dentista', '2026-12-25', '15:00', 'Clínica Sorriso']);
  assert.deepEqual(ev('reunião sexta 15h no escritório com o João'), ['Reunião com o João', '2026-12-25', '15:00', 'Escritório']);
  assert.deepEqual(ev('dentista às 15h na clínica Sorriso amanhã'), ['Dentista', '2026-12-23', '15:00', 'Clínica Sorriso']);
  assert.deepEqual(ev('marcar uma consulta amanhã às 9h'), ['Consulta', '2026-12-23', '09:00', '']);
});

test('dias: hoje, amanhã, semana, dia 20, 20/11, 20 de novembro', () => {
  const d = (s: string, hoje = TER, passado = false) => lerTexto(s, hoje, { passado }).date;
  assert.equal(d('x hoje'), TER);
  assert.equal(d('x amanhã'), '2026-12-23');
  assert.equal(d('x depois de amanhã'), '2026-12-24');
  assert.equal(d('x segunda-feira'), '2026-12-28');
  assert.equal(d('x sexta que vem'), '2026-12-25');
  assert.equal(d('x na próxima sexta'), '2026-12-25');
  assert.equal(d('x sexta da semana que vem'), '2027-01-01');
  assert.equal(d('x domingo'), '2026-12-27');
  assert.equal(d('x sexta', '2026-12-25'), '2027-01-01', 'sexta dita numa sexta é a próxima');
  assert.equal(d('x dia 20'), '2027-01-20', 'já passou: mês (e ano) seguinte');
  assert.equal(d('x dia 22'), TER);
  assert.equal(d('x dia 31', '2026-11-05'), '2026-12-31', 'novembro não tem 31');
  assert.equal(d('x 20/11'), '2027-11-20');
  assert.equal(d('x 05/01/27'), '2027-01-05');
  assert.equal(d('x 20 de novembro'), '2027-11-20');
  assert.equal(d('x dia 1º de março'), '2027-03-01');
  assert.equal(d('x 31/02'), null);
  assert.equal(d('renovar a segunda via'), null);
  // O que já aconteceu olha para trás.
  assert.equal(d('x sexta', TER, true), '2026-12-18');
  assert.equal(d('x ontem', TER, true), '2026-12-21');
  assert.equal(d('x dia 30', TER, true), '2026-11-30');
});

test('horas: 15h, 15h30, 15:30, da tarde, da manhã, meio-dia, às 3', () => {
  const h = (s: string) => lerTexto(s, TER).time;
  assert.equal(h('x 15h'), '15:00');
  assert.equal(h('x 15h30'), '15:30');
  assert.equal(h('x 15:30'), '15:30');
  assert.equal(h('x às 15 horas'), '15:00');
  assert.equal(h('x às 15 horas e 30 minutos'), '15:30');
  assert.equal(h('x às 3 da tarde'), '15:00');
  assert.equal(h('x às três e meia da tarde'), '15:30');
  assert.equal(h('x 9 da manhã'), '09:00');
  assert.equal(h('x às 8 da noite'), '20:00');
  assert.equal(h('x meio-dia'), '12:00');
  assert.equal(h('x ao meio dia e meia'), '12:30');
  assert.equal(h('x às 3'), '15:00');
  assert.equal(h('x às 7 amanhã'), '07:00');
  assert.equal(h('x às 25h'), '');
  assert.equal(h('comprar as 3 camisas'), '');
  assert.equal(h('estudar 2h de inglês'), '');
});

test('sem data nem hora, tudo é título; o título não fica com palavra solta', () => {
  assert.deepEqual(ev('ligar para a Ana'), ['Ligar para a Ana', null, '', '']);
  assert.deepEqual(ev(''), ['', null, '', '']);
  assert.equal(lerTexto('pagar a internet até sexta', TER).title, 'Pagar a internet');
  assert.equal(lerTexto('levar bolo na escola amanhã', TER).title, 'Levar bolo na escola');
});

test('destacar marca só o que foi entendido e não perde texto', () => {
  const f = 'dentista sexta às 15h';
  const p = destacar(f, lerTexto(f, TER).spans);
  assert.equal(p.map((x) => x.text).join(''), f);
  assert.deepEqual(p.filter((x) => x.on).map((x) => x.text), ['sexta', 'às 15h']);
});
