import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import { aplicarComando, faltaComando, ouvirComando, type Comando } from './falarMarcar.ts';
import { addExpense } from './finance.ts';
import { addIncome } from './incomes.ts';
import { newMed } from './remedios.ts';
import { waterOn } from './saude.ts';
import type { AppData, BankAccount, CreditCard, Medicine } from './types.ts';

const HOJE = '2026-12-22'; // terça
const NOW = '2026-12-22T15:00:00.000Z';
const min = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const card = (id: string, name: string): CreditCard => ({ id, name, closingDay: 1, dueDay: 28, limit: null, color: '#fff', paidInvoices: {}, createdAt: NOW });
const conta = (id: string, name: string): BankAccount => ({ id, name, color: '#fff', kind: 'banco', startBalance: 0, startDate: '2026-01-01', createdAt: NOW });
const med = (id: string, name: string, times: string[]): Medicine => ({ ...newMed(id, '2026-01-01', NOW), name, times, stock: { left: 10, per: 1, box: 30 } });
const habito = (id: string, name: string, x = {}) => ({ id, name, kind: 'ritual', days: [0, 1, 2, 3, 4, 5, 6], period: 'tarde', time: '', checks: [], createdAt: '2026-01-01T00:00:00Z', ...x });

function dados(meds: Medicine[] = [med('l', 'Losartana 50 mg', ['06:30', '18:30']), med('d', 'Vitamina D', ['08:00'])]): AppData {
  let d = normalize({ habits: [habito('ler', 'Leitura'), habito('pag', 'Estudar inglês', { goal: 20, unit: 'min', step: 5, amounts: { [HOJE]: 5 } })] });
  d = { ...d, cards: [card('nu', 'Nubank')], accounts: [conta('nuc', 'Nubank'), conta('mp', 'Mercado Pago')], health: { ...d.health, meds } };
  const cat = d.categories[0].id;
  const base = { categoryId: cat, cardId: null, paidAt: null, accountId: 'nuc' };
  d = addExpense(d, { ...base, kind: 'fixa', description: 'Conta de luz', method: 'boleto', date: '2026-12-20', amounts: [100] }, HOJE);
  d = addExpense(d, { ...base, kind: 'fixa', description: 'Internet Vivo', method: 'pix', date: '2026-12-28', amounts: [99.9] }, HOJE);
  return addExpense(d, { ...base, kind: 'avulsa', description: 'Tênis', method: 'cartao', cardId: 'nu', date: '2026-11-20', amounts: [200] }, HOJE);
}
const ouve = (f: string, agora = '07:00', d = dados()) => ouvirComando(d, f, HOJE, min(agora));
/** Resumo do comando, para comparar numa linha. */
const diz = (c: Comando | null): string | null => {
  switch (c?.acao) {
    case undefined:
      return null;
    case 'agua':
      return `agua ${c.qty}`;
    case 'remedio':
      return `${c.doses.map((x) => `${x.med.id} ${x.time}`).join(' + ')} às ${c.at}${c.ja ? ' ja' : ''}`;
    case 'habito':
      return `habito ${c.habit.id}${c.ja ? ' ja' : ''}`;
    case 'conta':
      return `conta ${c.bill.title} ${c.amount} ${c.accountId ?? '-'}`;
    case 'entrada':
      return `entrada ${c.income.description} ${c.income.date} ${c.amount} ${c.date} ${c.accountId ?? '-'}`;
    default:
      return c!.acao;
  }
};
const salva = (d: AppData, c: Comando, agora = '07:00') => {
  assert.equal(faltaComando(c), null);
  const r = aplicarComando(c, HOJE, min(agora));
  const depois = r.fn(d);
  return { depois, volta: r.undo(d)(depois) };
};

test('meta de água: completa o que falta e desfaz só isso', () => {
  for (const f of ['meta de água', 'Meta de água feita', 'rotina do dia marcar concluído meta de água', 'bati a meta de água', 'marque meta de água como concluída para hoje']) assert.equal(diz(ouve(f)), 'agua 2000', f);
  for (const f of ['criar meta de água', 'mudar meta de água para 3 litros', 'água 250']) assert.equal(ouve(f), null, f);
  const d = dados();
  const c = ouve('meta de água', '07:00', { ...d, health: { ...d.health, water: { ...d.health.water, days: { [HOJE]: 750 } } } })!;
  assert.equal(diz(c), 'agua 1250');
  const { depois, volta } = salva(d, ouve('meta de água')!);
  assert.equal(waterOn(depois, HOJE), 2000);
  assert.equal(waterOn(volta, HOJE), 0);
  assert.match(faltaComando(ouvirComando(depois, 'meta de água', HOJE, 600)!)!, /já foi batida/);
});

test('remédio: a dose mais perto da hora dita, ou de agora', () => {
  const casos: [string, string, string][] = [
    ['tomei meu remédio diário às 6:30 marque concluído para hoje', '07:00', 'l 06:30 às 06:30'],
    ['tomei o remédio às 6h30', '07:00', 'l 06:30 às 06:30'],
    ['remédio 6:30', '07:00', 'l 06:30 às 06:30'],
    ['remédio 6 30', '07:00', 'l 06:30 às 06:30'],
    ['remédio seis e meia', '07:00', 'l 06:30 às 06:30'],
    ['remédio 6:30 da noite', '19:00', 'l 18:30 às 18:30'],
    ['tomei o remédio', '06:40', 'l 06:30 às 06:40'],
    ['remédio', '08:10', 'd 08:00 às 08:10'],
    ['tomei a losartana', '08:10', 'l 06:30 às 08:10'],
    ['tomei a lozartana', '08:10', 'l 06:30 às 08:10'],
    ['tomei a vitamina D', '21:00', 'd 08:00 às 21:00'],
    ['remédio da noite', '17:00', 'l 18:30 às 17:00'],
    ['tomei a losartana', '14:00', 'l 06:30 às 14:00'],
    ['tomei a losartana', '18:40', 'l 18:30 às 18:40'],
    ['tomei todos os remédios', '09:00', 'l 06:30 + d 08:00 às 09:00'],
    ['tomei 2 comprimidos de losartana', '07:00', 'l 06:30 às 07:00'],
  ];
  for (const [f, agora, sai] of casos) assert.equal(diz(ouve(f, agora)), sai, f);
  for (const f of ['tomei café', 'tomei 2 copos de água', 'remédio 45', 'remédio 45,90', 'remédio para dor acabou', 'comprar remédio', 'tomar remédio às 8h', 'gastei 30 em remédio']) assert.equal(ouve(f), null, f);
  assert.equal(ouve('tomei o remédio', '07:00', dados([]))?.acao, 'nada');
  assert.equal(ouve('tomei o remédio de coceira')?.acao, 'nada');
});

test('remédio: marca com a hora, mexe no estoque, desfaz, e não adianta a próxima dose', () => {
  const d = dados();
  const { depois, volta } = salva(d, ouve('remédio 6:30')!);
  assert.deepEqual(depois.health.taken[HOJE], { 'l@06:30': '06:30' });
  assert.equal(depois.health.meds[0].stock!.left, 9);
  assert.deepEqual([volta.health.taken, volta.health.meds], [d.health.taken, d.health.meds]);
  // A das 06:30 já foi: falar de novo avisa, em vez de marcar a da noite.
  const outra = ouve('remédio 6:30', '07:10', depois)!;
  assert.equal(diz(outra), 'l 06:30 às 06:30 ja');
  assert.match(faltaComando(outra)!, /às 06:30/);
  assert.equal(diz(ouve('tomei a losartana', '07:10', depois)), 'l 06:30 às 07:10 ja');
  // Sem dizer qual, vale a que já é da hora e falta, mesmo com a da noite mais perto.
  assert.equal(diz(ouve('tomei o remédio', '14:00', depois)), 'd 08:00 às 14:00');
  assert.equal(diz(ouve('tomei a losartana', '14:00', depois)), 'l 06:30 às 14:00 ja');
  assert.equal(ouve('remédio 12:30', '13:00', dados([med('l', 'Losartana', ['06:30', '22:00'])]))?.acao, 'nada');
});

test('hábito: marca o de hoje, sem confundir com compromisso e tarefa', () => {
  for (const f of ['marcar leitura', 'leitura feita', 'marcar leitura como feito', 'fiz a leitura', 'hábito leitura', 'marcar hábito de leitura', 'rotina do dia: leitura concluída']) assert.equal(diz(ouve(f)), 'habito ler', f);
  for (const f of ['marcar dentista', 'marcar leitura sexta às 15h', 'marcar leitura amanhã', 'leitura', 'comprar livro', 'marcar reunião às 10h']) assert.equal(ouve(f), null, f);
  const d = dados();
  const { depois, volta } = salva(d, ouve('marcar leitura')!);
  assert.deepEqual(depois.habits[0].checks, [HOJE]);
  assert.deepEqual(volta.habits[0].checks, []);
  assert.equal(diz(ouve('marcar leitura', '07:00', depois)), 'habito ler ja');
  // Com quantidade: vai até a meta e desfazer volta ao que já tinha.
  const q = salva(d, ouve('marcar inglês')!);
  assert.equal(q.depois.habits[1].amounts[HOJE], 20);
  assert.equal(q.volta.habits[1].amounts[HOJE], 5);
  // Sem remédio cadastrado, vale o hábito de remédio.
  const h = { ...dados([]), habits: normalize({ habits: [habito('rem', 'Tomar remédio')] }).habits };
  assert.equal(diz(ouve('tomei meu remédio diário às 6:30', '07:00', h)), 'habito rem');
});

test('hábito com bloco na rotina: marca pelo bloco, e o hábito vem junto', () => {
  const d = dados();
  const bloco = { id: 'lei', start: '15:00', end: '15:30', name: 'Leitura', color: '#22c55e', link: 'habito:ler' };
  const m = { ...d.rotinas.models.find((x) => !x.base)!, id: 'meu', name: 'Meu dia', blocks: [bloco], nights: [], off: false };
  const com = normalize({ ...d, rotinas: { ...d.rotinas, models: [...d.rotinas.models.filter((x) => x.base), m], week: Array(7).fill('meu') } });
  const c = ouve('marcar leitura', '15:10', com)!;
  assert.equal(c.acao, 'marcar');
  assert.deepEqual(aplicarComando(c, HOJE, 910).fn(com).habits[0].checks, [HOJE]);
});

test('conta a pagar cadastrada: marca a que existe em vez de criar outra', () => {
  const casos: [string, string][] = [
    ['paguei a luz', 'conta Conta de luz 100 -'],
    ['paguei a conta de luz', 'conta Conta de luz 100 -'],
    ['já paguei 112,30 de luz no débito Mercado Pago', 'conta Conta de luz 112.3 mp'],
    ['paguei a internet', 'conta Internet Vivo 99.9 -'],
    ['marcar luz como paga', 'conta Conta de luz 100 -'],
    ['conta de luz paga', 'conta Conta de luz 100 -'],
    ['paguei a fatura do Nubank pela conta Mercado Pago', 'conta Fatura Nubank 200 mp'],
    ['paguei a fatura', 'conta Fatura Nubank 200 -'],
  ];
  for (const [f, sai] of casos) assert.equal(diz(ouve(f)), sai, f);
  for (const f of ['paguei 50 no mercado', 'pagar a luz', 'gastei 30 no uber', 'paguei a luz no crédito Nubank', 'não paguei a luz', 'paguei a conta']) assert.equal(ouve(f), null, f);

  const d = dados();
  const { depois, volta } = salva(d, ouve('paguei 112,30 de luz no débito Mercado Pago', '07:00', d)!);
  assert.equal(depois.expenses.length, d.expenses.length);
  const paga = depois.expenses.filter((e) => e.paidAt === HOJE);
  assert.deepEqual(paga.map((e) => [e.description, e.amount, e.accountId]), [['Conta de luz', 112.3, 'mp']]);
  const limpo = (x: AppData) => x.expenses.map(({ updatedAt: _, ...e }) => e);
  assert.deepEqual(limpo(volta), limpo(d));
  assert.deepEqual(volta.series, d.series);

  const f = salva(d, ouve('paguei a fatura do Nubank', '07:00', d)!);
  assert.equal(Object.values(f.depois.cards[0].paidInvoices)[0], HOJE);
  assert.deepEqual(f.volta.cards, d.cards);
});

test('os comandos das Rotinas continuam, e o resto segue para os outros tipos', () => {
  assert.equal(ouve('começar meditação')?.acao, 'abrir');
  for (const f of ['gastei 35 no mercado', 'dentista sexta às 15h', 'comprar leite', 'nota: paguei a luz', 'Diário tomei o remédio e dormi', 'o projeto podia ter duas telas']) assert.equal(ouve(f), null, f);
});

/** M89: salário todo dia 23, 13º e um freela previstos, e um vale que não é entrada de dinheiro. */
function comEntradas(): AppData {
  const fonte = (nome: string) => dados().incomeSources.find((s) => s.name === nome)!.id;
  const base = { sourceId: fonte('Salário'), recurring: false, receivedAt: null, accountId: 'nuc' };
  let d = addIncome(dados(), { ...base, description: 'Salário', amount: 3000, date: '2026-11-23', recurring: true }, HOJE);
  d = { ...d, incomes: d.incomes.map((i) => (i.date === '2026-11-23' ? { ...i, receivedAt: '2026-11-23' } : i)) };
  d = addIncome(d, { ...base, description: '13º salário', amount: 1500, date: '2026-12-20' }, HOJE);
  return addIncome(d, { ...base, sourceId: fonte('Freelance'), description: 'Site da Ana', amount: 2000, date: '2027-01-10' }, HOJE);
}

test('M89: entrada prevista é marcada como recebida, sem criar outra', () => {
  const d = comEntradas();
  const certas: [string, string][] = [
    ['caiu o salário', 'entrada Salário 2026-12-23 3000 2026-12-22 -'],
    ['O salário caiu!', 'entrada Salário 2026-12-23 3000 2026-12-22 -'],
    ['recebi meu salário', 'entrada Salário 2026-12-23 3000 2026-12-22 -'],
    ['caiu o salário de dezembro', 'entrada Salário 2026-12-23 3000 2026-12-22 -'],
    ['salário recebido', 'entrada Salário 2026-12-23 3000 2026-12-22 -'],
    ['marcar salário como recebido', 'entrada Salário 2026-12-23 3000 2026-12-22 -'],
    ['recebi 3.200 de salário', 'entrada Salário 2026-12-23 3200 2026-12-22 -'],
    ['o salário caiu ontem na conta Mercado Pago', 'entrada Salário 2026-12-23 3000 2026-12-21 mp'],
    ['caiu o 13º salário', 'entrada 13º salário 2026-12-20 1500 2026-12-22 -'],
    ['recebi o décimo terceiro', 'entrada 13º salário 2026-12-20 1500 2026-12-22 -'],
    ['entrou o site da Ana', 'entrada Site da Ana 2027-01-10 2000 2026-12-22 -'],
    ['caiu o freelance', 'entrada Site da Ana 2027-01-10 2000 2026-12-22 -'],
  ];
  for (const [f, esperado] of certas) assert.equal(diz(ouve(f, '07:00', d)), esperado, f);
});

test('M89: o que não é entrada prevista segue como antes', () => {
  const d = comEntradas();
  for (const f of ['não caiu o salário', 'ainda não recebi o salário', 'salário não caiu', 'quando o salário cair eu pago', 'entrada 150 freela', 'recebi 150 de freelance', 'recebi 50 da Bia', 'caiu a internet', 'caiu a luz aqui em casa', 'nota: caiu o salário', 'entrou água na sala', 'recebi uma visita']) assert.equal(ouve(f, '07:00', d), null, f);
  // Já recebido há poucos dias: avisa, em vez de marcar o do mês que vem.
  const pago = { ...d, incomes: d.incomes.map((i) => (i.date === '2026-12-23' ? { ...i, receivedAt: '2026-12-21' } : i)) };
  const c = ouve('caiu o salário', '07:00', pago);
  assert.equal(c?.acao === 'nada' && c.aviso, 'Salário já está como recebida em 21/12, então virou nota.');
});

test('M89: marca com valor e conta, e o desfazer devolve os meses seguintes', () => {
  const d = comEntradas();
  const { depois, volta } = salva(d, ouve('recebi 3200 de salário no pix do Mercado Pago', '07:00', d)!);
  const dez = depois.incomes.find((i) => i.description === 'Salário' && i.date === '2026-12-23')!;
  assert.deepEqual([dez.receivedAt, dez.amount, dez.accountId, depois.incomes.length], [HOJE, 3200, 'mp', d.incomes.length]);
  assert.equal(depois.incomes.find((i) => i.description === 'Salário' && i.date === '2027-01-23')!.amount, 3200);
  const limpo = (x: AppData) => [x.incomes.map(({ updatedAt: _u, ...i }) => i), x.incomeSeries];
  assert.deepEqual(limpo(volta), limpo(d));
});
