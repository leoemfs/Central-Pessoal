import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { balance, newBox, savedInMonth } from './boxes.ts';
import { accountBalance } from './accounts.ts';
import {
  apagarMovimento, atualizarSaldo, credito, diferencaSaldo, tiposDiferenca, escada, escolher, gerarValores, guardado, guardarNoDesafio, marcado, mudarSituacao, novoDesafio,
  periodos, retirarDoDesafio, sortearDeNovo, viavel, desafioDaCaixinha, aliquotaIR, fator, estimar, lotes, previsao, definirRendimento,
} from './desafios.ts';
import { addDays } from './utils.ts';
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

// ---------- Parte B: lembretes ----------
import { adiar, lembrete, lembretes, periodoDe, periodosRestantes, pular, trocarValor, valorSugerido, vezesGuardadas } from './desafios.ts';
import { allNotices, noticeDone } from './notices.ts';
import { savePlans, saveNow } from './finWidgets.ts';
import { missionsToday } from './jornada/missions.ts';

const lem = (data: AppData, day: string) => lembrete(desafio(data), caixinha(data), day);

test('período: semana contada do início, mês do calendário, nada antes do início', () => {
  const d = { inicio: '2026-12-02', frequencia: 'semana' as const };
  assert.deepEqual(periodoDe(d, '2026-12-10'), { key: '2026-12-09', start: '2026-12-09', end: '2026-12-15' });
  assert.equal(periodoDe(d, '2026-12-01'), null);
  assert.deepEqual(periodoDe({ ...d, frequencia: 'mes' }, '2027-02-10'), { key: '2027-02', start: '2027-02-01', end: '2027-02-28' });
  assert.equal(periodoDe({ ...d, frequencia: 'dia' }, '2026-12-05')?.key, '2026-12-05');
});

test('valor sugerido: com prazo, o que falta ÷ vezes restantes no quadradinho aberto mais perto; sem prazo, um médio', () => {
  const sem = montar(1000, { inicio: '2026-12-01' });
  const vals = sem.d.quadrados.map((q) => q.valor).sort((a, b) => a - b);
  assert.equal(valorSugerido(sem.d, caixinha(sem.data), '2026-12-01'), vals[Math.floor((vals.length - 1) / 2)]);
  const com = montar(1000, { inicio: '2026-12-01', prazo: '2027-02-22' }); // 12 semanas → ~83 por vez
  assert.equal(periodosRestantes(com.d, '2026-12-01'), 12);
  const alvo = 1000 / 12;
  const perto = Math.min(...com.d.quadrados.map((q) => Math.abs(q.valor - alvo)));
  const v = valorSugerido(com.d, caixinha(com.data), '2026-12-01')!;
  assert.equal(Math.abs(v - alvo), perto);
  // Trocar o valor manda; null volta para o automático.
  const trocado = trocarValor(com.d.id, 55)(com.data);
  assert.equal(valorSugerido(desafio(trocado), caixinha(trocado), '2026-12-01'), 55);
  const auto = trocarValor(com.d.id, null)(trocado);
  assert.equal(valorSugerido(desafio(auto), caixinha(auto), '2026-12-01'), v);
});

test('pôr e tirar o prazo muda o jeito de sugerir', () => {
  const { data, d } = montar(1000, { inicio: '2026-12-01' });
  const comPrazo = { ...d, prazo: '2026-12-29' }; // 5 semanas → ~200, o mais perto é o maior (100)
  assert.equal(periodosRestantes(comPrazo, '2026-12-01'), 5);
  assert.equal(valorSugerido(comPrazo, caixinha(data), '2026-12-01'), Math.max(...d.quadrados.map((q) => q.valor)));
  assert.equal(periodosRestantes(d, '2026-12-01'), null);
});

test('lembrete: some ao guardar no período, ao pular e ao adiar; volta no período seguinte, sem dívida', () => {
  let { data } = montar(1000, { inicio: '2026-12-01' });
  assert.ok(lem(data, '2026-12-03'));
  const guardou = guardarNoDesafio(desafio(data).id, 50, '2026-12-02')(data);
  assert.equal(lem(guardou, '2026-12-03'), null);
  assert.ok(lem(guardou, '2026-12-08'), 'semana nova, lembrete novo');
  const pulou = pular(desafio(data).id, '2026-12-01')(data);
  assert.equal(lem(pulou, '2026-12-03'), null);
  const l2 = lem(pulou, '2026-12-08')!;
  assert.equal(l2.valor, lem(data, '2026-12-08')!.valor, 'pular não acumula');
  data = adiar(desafio(data).id, '2026-12-04')(data);
  assert.equal(lem(data, '2026-12-03'), null);
  assert.ok(lem(data, '2026-12-04'));
  assert.equal(lem(mudarSituacao(desafio(data).id, 'pausado')(data), '2026-12-05'), null, 'pausado não lembra');
});

test('sino, Guardar hoje e Jornada mostram o "Dia de guardar"; Guardei guarda o sugerido', () => {
  const { data } = montar(1000, { inicio: '2026-12-01' });
  const day = '2026-12-03';
  const l = lembretes(data, day)[0];
  const n = allNotices(data, day, new Date(2026, 11, 3, 9)).find((x) => x.kind === 'desafio')!;
  assert.match(n.title, /Dia de guardar/);
  const depois = noticeDone(data, n, day);
  assert.equal(guardado(desafio(depois), caixinha(depois)), l.valor);
  assert.ok(!allNotices(depois, day, new Date(2026, 11, 3, 9)).some((x) => x.kind === 'desafio'));

  const row = savePlans(data, day).find((p) => p.id.startsWith('dz:'))!;
  assert.equal(row.pending, true);
  assert.equal(row.amount, l.valor);
  const salvo = saveNow(data, row.id, day);
  assert.equal(guardado(desafio(salvo), caixinha(salvo)), l.valor);
  const rowDepois = savePlans(salvo, day).find((p) => p.id.startsWith('dz:'))!;
  assert.equal(rowDepois.pending, false);
  assert.equal(rowDepois.next, '2026-12-08');

  const m = missionsToday(data, day).find((x) => x.id.startsWith('dz:'))!;
  assert.equal(m.done, false);
  assert.ok(missionsToday(salvo, day).find((x) => x.id.startsWith('dz:'))!.done);
  assert.equal(vezesGuardadas(guardarNoDesafio(desafio(salvo).id, 20, '2026-12-04')(salvo), day), 1, 'uma vez por período');
});

test('atualizar saldo: rendimento conta para a meta, não sai da conta nem entra no guardado do mês; ajuste só acerta a caixinha', () => {
  let { data, d } = montar(1000);
  const acc = { id: 'c1', name: 'Banco', color: '#000', kind: 'banco' as const, startBalance: 2000, startDate: '2026-12-01', createdAt: '' };
  data = { ...data, accounts: [acc], boxes: [{ ...caixinha(data), accountId: 'c1' }] };
  data = guardarNoDesafio(d.id, 500, '2026-12-10')(data);
  assert.equal(accountBalance(data, acc), 1500);
  assert.equal(diferencaSaldo(caixinha(data), 520), 20);
  assert.deepEqual(tiposDiferenca(20), ['rendimento', 'fora', 'ajuste']);
  assert.deepEqual(tiposDiferenca(-5), ['fora', 'ajuste']);
  data = atualizarSaldo(d.id, 520, 'rendimento', '2026-12-15')(data);
  assert.equal(balance(caixinha(data)), 520);
  assert.equal(guardado(desafio(data), caixinha(data)), 520);
  assert.equal(accountBalance(data, acc), 1500, 'rendimento não sai da conta');
  assert.equal(savedInMonth(data.boxes, '2026-12'), 500, 'rendimento não conta como guardado no mês');
  assert.equal(credito(desafio(data), caixinha(data)), 500 - marcado(desafio(data)), 'rendimento não vira crédito');
  data = atualizarSaldo(d.id, 510, 'ajuste', '2026-12-16')(data);
  assert.equal(balance(caixinha(data)), 510);
  assert.equal(guardado(desafio(data), caixinha(data)), 520, 'ajuste não conta para a meta');
  assert.equal(accountBalance(data, acc), 1500);
  assert.deepEqual(desafio(data).saldosInformados.map((x) => x.valor), [520, 510]);
  // Sem escolher o tipo (ou tipo que não serve), só anota o saldo.
  data = atualizarSaldo(d.id, 600, null, '2026-12-17')(data);
  data = atualizarSaldo(d.id, 400, 'rendimento', '2026-12-17')(data);
  assert.equal(balance(caixinha(data)), 510);
  assert.equal(desafio(data).saldosInformados.length, 4);
});

test('atualizar saldo: dinheiro de fora marca ou desmarca quadradinhos sem mexer na conta', () => {
  let { data, d } = montar(1000);
  const acc = { id: 'c1', name: 'Banco', color: '#000', kind: 'banco' as const, startBalance: 0, startDate: '2026-12-01', createdAt: '' };
  data = { ...data, accounts: [acc], boxes: [{ ...caixinha(data), accountId: 'c1' }] };
  data = atualizarSaldo(d.id, 300, 'fora', '2026-12-10')(data);
  assert.equal(marcado(desafio(data)) + credito(desafio(data), caixinha(data)), 300);
  assert.equal(accountBalance(data, acc), 0);
  assert.equal(savedInMonth(data.boxes, '2026-12'), 0);
  data = atualizarSaldo(d.id, 100, 'fora', '2026-12-11')(data);
  assert.equal(guardado(desafio(data), caixinha(data)), 100);
  assert.ok(marcado(desafio(data)) <= 100);
  assert.equal(accountBalance(data, acc), 0);
});

test('cobertos pelo rendimento: com o rendimento, o guardado chega à meta e os abertos mudam de cor; abaixo, reabrem', () => {
  let { data, d } = montar(200);
  data = guardarNoDesafio(d.id, 190, '2026-12-10')(data);
  assert.ok(desafio(data).quadrados.some((q) => !q.por));
  data = atualizarSaldo(d.id, 200, 'rendimento', '2026-12-20')(data);
  assert.ok(desafio(data).quadrados.every((q) => q.por));
  assert.ok(desafio(data).quadrados.some((q) => q.por === 'rendimento'));
  assert.equal(marcado(desafio(data)) <= 190, true, 'os cobertos não contam como depositados');
  data = retirarDoDesafio(d.id, 50, '2026-12-21', null)(data);
  assert.ok(!desafio(data).quadrados.some((q) => q.por === 'rendimento'), 'abaixo da meta, reabrem');
  // Apagar o rendimento também reabre.
  ({ data, d } = montar(100));
  data = guardarNoDesafio(d.id, 90, '2026-12-10')(data);
  data = atualizarSaldo(d.id, 100, 'rendimento', '2026-12-11')(data);
  const rid = caixinha(data).moves.find((m) => m.kind === 'rendimento')!.id;
  assert.ok(desafio(data).quadrados.some((q) => q.por === 'rendimento'));
  data = apagarMovimento(caixinha(data).id, rid)(data);
  assert.ok(!desafio(data).quadrados.some((q) => q.por === 'rendimento'));
});

test('normalize: movimento de rendimento, ajuste negativo e dinheiro de fora voltam iguais', () => {
  const { data } = montar(100);
  const box = { ...caixinha(data), moves: [
    { id: 'a', date: '2026-12-01', amount: 5, kind: 'rendimento' as const, reason: null, note: '' },
    { id: 'b', date: '2026-12-02', amount: -3, kind: 'ajuste' as const, reason: null, note: '' },
    { id: 'c', date: '2026-12-03', amount: 10, kind: 'extra' as const, reason: null, note: '', fora: true as const },
  ] };
  const n = normalize({ ...data, boxes: [box] } as never).boxes[0];
  assert.deepEqual(n.moves, box.moves);
  assert.equal(balance(n), 12);
});

test('simulação: juros compostos por depósito e IR regressivo pelo tempo de cada um; poupança e isento sem IR', () => {
  const base = montar(10000).d;
  const cdi = { ...base, rendimento: { tipo: 'cdi' as const, taxaAno: 10, pct: 100, isentoIR: false } };
  assert.equal(aliquotaIR(180), 0.225);
  assert.equal(aliquotaIR(181), 0.2);
  assert.equal(aliquotaIR(720), 0.175);
  assert.equal(aliquotaIR(721), 0.15);
  assert.ok(Math.abs(fator(cdi, 365) - 1.1) < 1e-9);
  assert.ok(Math.abs(fator({ rendimento: { tipo: 'cdi', taxaAno: 10, pct: 110, isentoIR: false } }, 365) - 1.11) < 1e-9);
  assert.ok(Math.abs(fator({ rendimento: { tipo: 'poupanca', taxaMes: 0.5, isentoIR: false } }, 365) - Math.pow(1.005, 12)) < 1e-9);
  assert.equal(fator({ rendimento: { tipo: 'nenhum', isentoIR: false } }, 365), 1);
  // Dois depósitos de 1000: um com 365 dias (IR 17,5%) e um com 100 dias (IR 22,5%).
  const ls = [{ data: '2026-01-01', valor: 1000 }, { data: '2026-09-23', valor: 1000 }];
  const r = estimar(cdi, ls, '2027-01-01');
  const r2 = 1000 * (Math.pow(1.1, 100 / 365) - 1);
  assert.equal(r.bruto, Math.round((100 + r2) * 100) / 100);
  assert.equal(r.liquido, Math.round((100 * 0.825 + r2 * 0.775) * 100) / 100);
  const isento = estimar({ ...cdi, rendimento: { ...cdi.rendimento, isentoIR: true } }, ls, '2027-01-01');
  assert.equal(isento.liquido, isento.bruto);
});

test('simulação: a retirada sai dos depósitos mais antigos; rendimento real não vira depósito', () => {
  let { data, d } = montar(1000);
  data = guardarNoDesafio(d.id, 100, '2026-01-01')(data);
  data = guardarNoDesafio(d.id, 200, '2026-02-01')(data);
  data = retirarDoDesafio(d.id, 150, '2026-03-01', null)(data);
  data = atualizarSaldo(d.id, 160, 'rendimento', '2026-03-02')(data);
  assert.deepEqual(lotes(desafio(data), caixinha(data)), [{ data: '2026-02-01', valor: 150 }]);
});

test('previsão de conclusão: um depósito do ritmo por período, com e sem taxa', () => {
  let { data, d } = montar(1000, { inicio: '2026-01-05' } as never);
  d = { ...desafio(data), inicio: '2026-01-05', valorSugerido: 100 };
  data = { ...data, desafios: [d] };
  // Sem história: usa o valor sugerido (100 por semana); 10 semanas, começando hoje.
  const p = previsao(desafio(data), caixinha(data), '2026-01-05');
  assert.deepEqual(p.ritmo, { valor: 100, real: false });
  assert.equal(p.data, addDays('2026-01-05', 63));
  assert.equal(p.naMeta, null);
  // Já guardou nesta semana: a próxima vez é na semana que vem.
  data = guardarNoDesafio(d.id, 100, '2026-01-05')(data);
  assert.equal(previsao(desafio(data), caixinha(data), '2026-01-06').data, addDays('2026-01-12', 56));
  // Com taxa, chega antes ou no mesmo dia, e mostra a estimativa.
  data = definirRendimento(d.id, { tipo: 'fixa', taxaAno: 50, isentoIR: false }, '2026-01-06')(data);
  assert.equal(desafio(data).rendimento.taxaInformadaEm, '2026-01-06');
  const pt = previsao(desafio(data), caixinha(data), '2026-01-06');
  assert.ok(pt.data! <= addDays('2026-01-12', 56));
  assert.ok(pt.naMeta!.bruto > 0 && pt.naMeta!.liquido < pt.naMeta!.bruto);
  assert.ok(pt.ateHoje!.bruto > 0);
  // Meta batida: a previsão é hoje.
  data = guardarNoDesafio(d.id, 900, '2026-01-07')(data);
  assert.equal(previsao(desafio(data), caixinha(data), '2026-01-07').data, '2026-01-07');
});

test('N19E: marcos 25/50/75/100% pelo guardado dia a dia, sem perder com retirada; Revisão e Objetivos', async () => {
  const { marcosAlcancados, marcosDesafios, semanaDesafios } = await import('./desafios.ts');
  const { allGoals } = await import('./objetivos.ts');
  const { bigGoalView } = await import('./grandes.ts');
  let { data } = montar(1000);
  const id = desafio(data).id;
  data = guardarNoDesafio(id, 300, '2026-12-01')(data);
  assert.equal(marcosAlcancados(desafio(data), caixinha(data), '2026-12-20'), 1);
  data = guardarNoDesafio(id, 250, '2026-12-10')(data);
  assert.equal(marcosAlcancados(desafio(data), caixinha(data), '2026-12-05'), 1, 'antes do 2º depósito');
  assert.equal(marcosDesafios(data, '2026-12-20'), 2);
  data = retirarDoDesafio(id, 400, '2026-12-15', 'outro')(data);
  assert.equal(marcosDesafios(data, '2026-12-20'), 2, 'retirada não tira marco');
  data = atualizarSaldo(id, balance(caixinha(data)) + 50, 'rendimento', '2026-12-16')(data);

  assert.deepEqual(semanaDesafios(data, '2026-12-14', '2026-12-20'), [{ nome: 'Viagem', guardado: -400, rendimento: 50 }]);
  assert.deepEqual(semanaDesafios(data, '2026-12-02', '2026-12-08'), []);

  const metas = allGoals({ ...data, boxes: data.boxes.map((b) => ({ ...b, target: 1000 })) }, '2026-12-20');
  const g = metas.find((x) => x.kind === 'desafio')!;
  assert.equal(g.value.replace(/\s/g, ' '), 'R$ 200 de R$ 1.000');
  assert.equal(g.to, `financas/desafio/${id}`);
  assert.ok(!metas.some((x) => x.kind === 'caixinha'), 'a caixinha do desafio não aparece duas vezes');
  const big = { id: 'g', title: 'Viajar', deadline: null, priority: 'media' as const, criterion: '', note: '', links: [`caixinha:${caixinha(data).id}`], doneAt: null, createdAt: '', source: '' };
  assert.equal(bigGoalView(big, metas, '2026-12-20').pct, 20, 'objetivo grande que ligava a caixinha segue ligado pelo desafio');
});
