import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { balance, newBox } from './boxes.ts';
import {
  apagarMovimento, credito, escada, escolher, gerarValores, guardado, guardarNoDesafio, marcado, mudarSituacao, novoDesafio,
  periodos, retirarDoDesafio, sortearDeNovo, viavel, desafioDaCaixinha,
} from './desafios.ts';
import type { AppData, Desafio } from './types.ts';

/** Sorteio previsível para os testes. */
function seeded(seed = 7) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
const soma = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) * 100) / 100;

function montar(meta = 1000, extra: Partial<Parameters<typeof novoDesafio>[0]> = {}): { data: AppData; d: Desafio } {
  const box = newBox({ name: 'Viagem', target: null, color: '#22c55e', plan: null });
  const d = novoDesafio({ boxId: box.id, nome: 'Viagem', meta, prazo: null, frequencia: 'semana', min: 10, max: 100, passo: 10, contarSaldoInicial: false, saldoInicial: 0, ...extra }, seeded());
  return { data: { ...emptyData(), boxes: [box], desafios: [d] }, d };
}
const desafio = (data: AppData) => data.desafios[0];
const caixinha = (data: AppData) => data.boxes[0];

test('escada: valores redondos entre o mínimo e o máximo, nos múltiplos do passo', () => {
  assert.deepEqual(escada(10, 100, 10), [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
  assert.deepEqual(escada(5, 30, 5), [5, 10, 15, 20, 25, 30]);
  assert.deepEqual(escada(200, 1000, 10), [200, 250, 300, 350, 400, 450, 500, 600, 700, 800, 900, 1000]);
});

test('grade: a soma é sempre exatamente a meta, e cada quadradinho fica entre o mínimo e o máximo', () => {
  for (const [meta, min, max, passo] of [[1000, 10, 100, 10], [1234.5, 5, 50, 5], [5000, 50, 300, 10], [95, 10, 100, 10], [7, 10, 100, 10], [205, 20, 100, 10]] as const) {
    for (let seed = 1; seed < 30; seed++) {
      const vs = gerarValores({ meta, min, max, passo }, seeded(seed));
      assert.equal(soma(vs), meta, `meta ${meta} seed ${seed}`);
      if (meta >= min) for (const v of vs) assert.ok(v <= max + 0.001 && v >= min / 2 - 0.001, `${v} fora (${meta})`);
    }
  }
});

test('grade com prazo: mira em uns N quadradinhos; prazo curto demais é inviável', () => {
  const n = periodos('2026-12-20', '2027-06-20', 'semana');
  assert.equal(n, 27);
  const vs = gerarValores({ meta: 2700, min: 10, max: 200, passo: 10, n }, seeded(3));
  assert.equal(soma(vs), 2700);
  assert.ok(vs.length >= 18 && vs.length <= 45, `${vs.length} quadradinhos`);
  assert.equal(viavel(2700, 100, 20), false);
  assert.equal(viavel(2700, 200, 20), true);
  assert.equal(viavel(2700, 50, null), true);
});

test('períodos: dia, semana e mês contam o início e o prazo', () => {
  assert.equal(periodos('2026-12-01', '2026-12-10', 'dia'), 10);
  assert.equal(periodos('2026-12-01', '2026-12-07', 'semana'), 1);
  assert.equal(periodos('2026-12-01', '2026-12-08', 'semana'), 2);
  assert.equal(periodos('2026-12-20', '2027-03-20', 'mes'), 4);
  assert.equal(periodos('2026-12-20', '2027-03-19', 'mes'), 3);
  assert.equal(periodos('2026-12-20', '2026-12-01', 'dia'), 0);
});

test('escolher: combinação exata com menos quadradinhos; sem exata, a maior que cabe', () => {
  const qs = [{ id: 'a', valor: 20 }, { id: 'b', valor: 50 }, { id: 'c', valor: 100 }, { id: 'd', valor: 30 }];
  assert.deepEqual(escolher(qs, 150, 'ate').sort(), ['b', 'c']);
  assert.deepEqual(escolher(qs, 45, 'ate').sort(), ['d']);
  assert.deepEqual(escolher(qs, 10, 'ate'), []);
  assert.deepEqual(escolher(qs, 25, 'pelomenos').sort(), ['d']);
});

test('guardar marca a combinação exata; depósito parcial vira crédito e fecha depois', () => {
  const { data, d } = montar();
  const q = d.quadrados;
  const alvo = q[0].valor + q[1].valor;
  let x = guardarNoDesafio(d.id, alvo, '2026-12-20')(data);
  assert.equal(guardado(desafio(x), caixinha(x)), alvo);
  assert.equal(marcado(desafio(x)), alvo);
  assert.equal(credito(desafio(x), caixinha(x)), 0);
  assert.equal(caixinha(x).moves[0].desafioId, d.id);
  // Menos que o menor quadradinho aberto não fecha nenhum: vira crédito ("meio cheio").
  const menor = Math.min(...desafio(x).quadrados.filter((q) => !q.por).map((q) => q.valor));
  x = guardarNoDesafio(d.id, menor - 5, '2026-12-21')(x);
  assert.equal(credito(desafio(x), caixinha(x)), menor - 5);
  x = guardarNoDesafio(d.id, 5, '2026-12-22')(x);
  assert.equal(credito(desafio(x), caixinha(x)), 0);
  assert.equal(marcado(desafio(x)), alvo + menor);
});

test('guardar com escolha da pessoa respeita o disponível; escolha que passa volta para a proposta', () => {
  const { data, d } = montar();
  const grande = [...d.quadrados].sort((a, b) => b.valor - a.valor)[0];
  const x = guardarNoDesafio(d.id, grande.valor, '2026-12-20', [grande.id])(data);
  assert.ok(desafio(x).quadrados.find((q) => q.id === grande.id)!.por === 'deposito');
  const pequeno = [...d.quadrados].sort((a, b) => a.valor - b.valor)[0];
  const y = guardarNoDesafio(d.id, pequeno.valor, '2026-12-20', [grande.id, pequeno.id])(data);
  assert.equal(marcado(desafio(y)), pequeno.valor);
});

test('retirada consome o crédito e desmarca o mínimo; o histórico da caixinha fica', () => {
  const { data, d } = montar();
  let x = guardarNoDesafio(d.id, 300, '2026-12-20')(data);
  x = guardarNoDesafio(d.id, 5, '2026-12-20')(x);
  const antes = marcado(desafio(x));
  x = retirarDoDesafio(d.id, 5, '2026-12-21', null)(x);
  assert.equal(marcado(desafio(x)), antes, 'o crédito pagou a retirada');
  x = retirarDoDesafio(d.id, 40, '2026-12-21', 'emergencia')(x);
  const g = guardado(desafio(x), caixinha(x));
  assert.equal(g, 260);
  assert.ok(marcado(desafio(x)) <= g);
  assert.equal(caixinha(x).moves.length, 4);
  assert.equal(balance(caixinha(x)), 260);
});

test('apagar um depósito reabre os quadradinhos dele', () => {
  const { data, d } = montar();
  const x = guardarNoDesafio(d.id, 100, '2026-12-20')(data);
  const moveId = caixinha(x).moves[0].id;
  const y = apagarMovimento(caixinha(x).id, moveId)(x);
  assert.equal(marcado(desafio(y)), 0);
  assert.equal(caixinha(y).moves.length, 0);
});

test('transformar caixinha com saldo: o saldo inicial conta e já marca quadradinhos', () => {
  const { data, d } = montar(1000, { contarSaldoInicial: true, saldoInicial: 120 });
  assert.equal(guardado(d, caixinha(data)), 120);
  assert.ok(marcado(d) <= 120 && marcado(d) >= 110);
  const sem = novoDesafio({ ...d, contarSaldoInicial: false, saldoInicial: 120 }, seeded());
  assert.equal(guardado(sem, caixinha(data)), 0);
});

test('sortear de novo mexe só nos abertos e mantém a soma', () => {
  const { data, d } = montar();
  const x = guardarNoDesafio(d.id, 100, '2026-12-20')(data);
  const antes = desafio(x).quadrados.filter((q) => q.por);
  const novo = sortearDeNovo(desafio(x), seeded(99));
  assert.deepEqual(novo.quadrados.filter((q) => q.por), antes);
  assert.equal(soma(novo.quadrados.map((q) => q.valor)), 1000);
});

test('pausar e arquivar: arquivado libera a caixinha', () => {
  const { data, d } = montar();
  let x = mudarSituacao(d.id, 'pausado')(data);
  assert.equal(desafioDaCaixinha(x, d.boxId)?.situacao, 'pausado');
  x = mudarSituacao(d.id, 'arquivado')(x);
  assert.equal(desafioDaCaixinha(x, d.boxId), undefined);
  assert.equal(x.desafios.length, 1);
});

test('normalize: dados antigos ganham lista vazia; desafio salvo volta igual', () => {
  assert.deepEqual(normalize({}).desafios, []);
  const { data } = montar();
  const x = guardarNoDesafio(data.desafios[0].id, 100, '2026-12-20')(data);
  const back = normalize(JSON.parse(JSON.stringify(x)));
  assert.deepEqual(back.desafios, x.desafios);
  assert.equal(back.boxes[0].moves[0].desafioId, x.desafios[0].id);
});
