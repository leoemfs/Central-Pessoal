import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import { aplicarRotina, faltaRotina, ouvirRotina, type ComandoRotina } from './falarRotina.ts';
import { blocksFor, markOf } from './rotinas.ts';
import type { AppData, RoutineBlock } from './types.ts';

const HOJE = '2026-12-22'; // terça
const h = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const b = (id: string, start: string, end: string, name: string, link = ''): RoutineBlock => ({ id, start, end, name, color: '#22c55e', link }) as RoutineBlock;
const BLOCOS = [
  b('med', '07:00', '07:20', 'Pausa da manhã', 'pratica:meditacao'),
  b('est', '09:00', '11:00', 'Estudos', 'estudos'),
  b('liv', '12:00', '13:00', 'Almoço'),
  b('lei', '15:00', '15:30', 'Leitura', 'habito:ler'),
  b('tre', '18:00', '19:00', 'Treino', 'pratica:treino'),
  b('est2', '20:00', '21:00', 'Estudos', 'estudos'),
];
function dados(blocks = BLOCOS): AppData {
  const d = normalize({ habits: [{ id: 'ler', name: 'Ler 10 páginas', kind: 'ritual', days: [0, 1, 2, 3, 4, 5, 6], period: 'tarde', time: '', checks: [], createdAt: '2026-01-01T00:00:00Z' }] });
  const m = { ...d.rotinas.models.find((x) => !x.base)!, id: 'meu', name: 'Meu dia', blocks, nights: [], off: false };
  return normalize({ ...d, rotinas: { ...d.rotinas, models: [...d.rotinas.models.filter((x) => x.base), m], week: Array(7).fill('meu') } });
}
const ouve = (frase: string, agora = '09:30', d = dados()) => ouvirRotina(d, frase, HOJE, h(agora));
const abre = (frase: string) => {
  const c = ouve(frase);
  return c?.acao === 'abrir' ? decodeURIComponent(c.to) : null;
};
const marca = (c: ComandoRotina | null) => (c?.acao === 'marcar' ? `${c.block.id} ${c.mark}` : c && c.acao);

test('práticas abrem direto, com o nome certo', () => {
  const casos: [string, string][] = [
    ['Começar meditação', 'nucleo/pratica/meditacao'],
    ['meditar', 'nucleo/pratica/meditacao'],
    ['Vou meditar agora.', 'nucleo/pratica/meditacao'],
    ['fazer alongamento da lombar', 'nucleo/pratica/alongamento:lombar'],
    ['começar o alongamento de pescoço', 'nucleo/pratica/alongamento:ombros'],
    ['começar caminhada', 'nucleo/pratica/caminhada'],
    ['iniciar corrida', 'nucleo/pratica/caminhada'],
    ['começar yoga', 'nucleo/pratica/yoga'],
    ['fazer respiração em caixa', 'nucleo/pratica/respiracao:caixa'],
    ['começar treino A', 'nucleo/pratica/treino:A'],
    ['fazer treino em casa', 'nucleo/pratica/treino:casa'],
    ['começar o treino', 'nucleo/pratica/treino'],
    ['fazer três coisas boas', 'nucleo/pratica/gratidao'],
  ];
  for (const [frase, to] of casos) assert.equal(abre(frase), to, frase);
});

test('o que já funcionava continua igual: não é comando', () => {
  for (const f of [
    'começar meditação amanhã', 'yoga sexta às 15h', 'preciso fazer yoga', 'tarefa começar caminhada', 'nota: começar meditação', 'gastei 35 no treino',
    'fazer bolo', 'correr atrás do boleto', 'meditação', 'treino', 'terminei o livro', 'fiz o jantar', 'pular corda', 'adiar tudo para amanhã', 'atrasar a conta 30 dias', 'o projeto está feito', '',
  ]) assert.equal(ouve(f), null, f);
});

test('pular e terminar acham o bloco de hoje', () => {
  assert.equal(marca(ouve('pular o bloco de estudos')), 'est pulei');
  assert.equal(marca(ouve('Pular o bloco de estudos hoje')), 'est pulei');
  assert.equal(marca(ouve('pular este bloco')), 'est pulei');
  assert.equal(marca(ouve('pular estudos', '19:30')), 'est2 pulei');
  assert.equal(marca(ouve('Terminei a leitura')), 'lei feito');
  assert.equal(marca(ouve('já terminei de meditar')), 'med feito');
  assert.equal(marca(ouve('treino feito')), 'tre feito');
  assert.equal(marca(ouve('leitura pulada')), 'lei pulei');
  assert.equal(marca(ouve('terminei este bloco')), 'est feito');
  assert.equal(marca(ouve('fiz o almoço')), 'liv feito');
});

test('sem o bloco na rotina: avisa só quando a pessoa disse "bloco"', () => {
  assert.equal(marca(ouve('pular o bloco de inglês')), 'nada');
  assert.equal(marca(ouve('pular este bloco', '23:30')), 'nada');
  assert.equal(marca(ouve('pular este bloco', '12:30')), 'nada'); // tempo livre não se pula
  assert.equal(marca(ouve('pular o almoço')), null);
  assert.equal(marca(ouve('pular o bloco de')), null);
  assert.equal(ouvirRotina(normalize({ rotinas: { ...dados().rotinas, skipped: [HOJE] } }), 'terminei a leitura', HOJE, 600), null);
});

test('começar o bloco abre o que está ligado a ele', () => {
  assert.equal(abre('começar o bloco de estudos'), 'ciclos/semana');
  assert.equal(abre('começar este bloco'), 'ciclos/semana');
  assert.equal(abre('começar o bloco de treino'), 'nucleo/pratica/treino');
  assert.equal(abre('começar o bloco de almoço'), '');
});

test('atrasar tudo: a duração e os blocos que mudam', () => {
  const min = (f: string) => {
    const c = ouve(f, '15:10');
    return c?.acao === 'atrasar' ? c.minutes : c && c.acao;
  };
  for (const [f, n] of [['atrasar tudo 30 minutos', 30], ['empurrar a rotina meia hora', 30], ['atrasar tudo em uma hora', 60], ['atrasar o dia 1h30', 90], ['adiar tudo uma hora e quinze', 75], ['atrasar tudo quinze minutos', 15], ['atrasar tudo uns 20 min', 20], ['atrasar tudo', 0]] as const) assert.equal(min(f), n, f);
  const c = ouve('atrasar tudo 30 minutos', '15:10')!;
  assert.deepEqual(c.acao === 'atrasar' && c.blocks, [{ name: 'Leitura', de: '15:00', para: '15:30' }, { name: 'Treino', de: '18:00', para: '18:30' }, { name: 'Estudos', de: '20:00', para: '20:30' }]);
  assert.equal(faltaRotina(c), null);
  assert.match(faltaRotina(ouve('atrasar tudo')!)!, /quanto/);
  assert.match(faltaRotina(ouve('atrasar tudo 5 horas')!)!, /3 horas/);
  assert.equal(marca(ouve('atrasar tudo 30 minutos', '23:00')), 'nada');
});

test('aplicar e desfazer: bloco marcado e horários do dia', () => {
  const d = dados();
  const c = ouve('terminei a leitura')!;
  const { fn, undo } = aplicarRotina(c, HOJE, h('09:30'));
  const feito = fn(d);
  assert.equal(markOf(feito.rotinas, HOJE, 'lei'), 'feito');
  assert.deepEqual(feito.habits[0].checks, [HOJE]); // o hábito ligado acompanha, como em Rotinas
  assert.match(faltaRotina(ouve('pular a leitura', '09:30', feito)!)!, /já está como Feito/);
  const volta = undo(d)(feito);
  assert.equal(markOf(volta.rotinas, HOJE, 'lei'), undefined);
  assert.deepEqual(volta.habits[0].checks, []);

  const horas = (x: AppData) => blocksFor(x.rotinas, HOJE).map((y) => y.start);
  const um = aplicarRotina(ouve('atrasar tudo 15 minutos', '14:00')!, HOJE, h('14:00'));
  const d1 = um.fn(d);
  const dois = aplicarRotina(ouve('atrasar tudo 30 minutos', '14:00', d1)!, HOJE, h('14:00'));
  const d2 = dois.fn(d1);
  assert.deepEqual(horas(d2), ['07:00', '09:00', '12:00', '15:45', '18:45', '20:45']);
  assert.deepEqual(horas(dois.undo(d1)(d2)), horas(d1)); // o primeiro atraso fica
  assert.deepEqual(horas(um.undo(d)(d1)), horas(d));
});
