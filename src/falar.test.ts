import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import type { AppData, CreditCard } from './types.ts';
import { entender, falta, itemDeLista, juntarFala, lerAgua, lerNumero, lerValor, qualTipo, salvarVoz } from './falar.ts';
import { waterOn } from './saude.ts';

const TER = '2026-12-22'; // terça
const NOW = '2026-12-22T15:00:00.000Z';
const base = (): AppData => normalize({});
const cat = (d: AppData, id: string | null) => d.categories.find((c) => c.id === id)?.name ?? null;
const card = (id: string, name: string): CreditCard => ({ id, name, closingDay: 1, dueDay: 10, limit: null, color: '#fff', paidInvoices: {}, createdAt: NOW });

test('qual é o tipo de cada frase', () => {
  const casos: [string, string][] = [
    ['gastei 35 no mercado no débito', 'despesa'],
    ['paguei R$ 89,90 de luz no pix', 'despesa'],
    ['hoje eu gastei 20 reais no almoço', 'despesa'],
    ['gasolina 80 reais', 'despesa'],
    ['recebi 150 de freela', 'receita'],
    ['dentista sexta às 15h', 'compromisso'],
    ['reunião amanhã', 'compromisso'],
    ['hoje eu tenho dentista às 15h', 'compromisso'],
    ['tarefa pagar o IPVA', 'tarefa'],
    ['lembrar de pagar a internet amanhã', 'tarefa'],
    ['pagar o IPVA amanhã', 'tarefa'],
    ['comprar presente amanhã', 'tarefa'],
    ['nota: ideia de presente para a Ana', 'nota'],
    ['anotar ideia para o projeto', 'nota'],
    ['o projeto podia ter duas telas', 'nota'],
    ['hoje foi um dia corrido mas produtivo', 'diario'],
    ['diário acordei cedo', 'diario'],
    ['bebi meio litro de água', 'agua'],
    ['tomei 2 copos de água', 'agua'],
    ['bebi 300 ml', 'agua'],
    ['bebi um copo de suco', 'nota'],
    ['comprar leite e ovos', 'compras'],
    ['coloca arroz na lista', 'compras'],
  ];
  for (const [f, t] of casos) assert.equal(qualTipo(f, TER), t, f);
});

test('números e valores', () => {
  assert.equal(lerNumero('1.200,50'), 1200.5);
  assert.equal(lerNumero('2 mil'), 2000);
  assert.equal(lerNumero('mil e duzentos'), 1200);
  assert.equal(lerNumero('cento e vinte e cinco'), 125);
  const v = (s: string) => lerValor(s, true)?.cents;
  assert.equal(v('gastei 35 no mercado'), 3500);
  assert.equal(v('gastei R$ 35,50 no mercado'), 3550);
  assert.equal(v('gastei 35 reais e 50 centavos'), 3550);
  assert.equal(v('gastei trinta reais e cinquenta'), 3050);
  assert.equal(v('gastei cinquenta no mercado'), 5000);
  assert.equal(v('2 kg de carne 40 reais'), 4000);
  assert.equal(v('comprei um tênis'), undefined);
});

test('despesa: valor, descrição, categoria e forma de pagamento', () => {
  const d = base();
  const e = entender(d, 'gastei 35 no mercado no débito', TER);
  assert.ok(e.tipo === 'despesa');
  assert.deepEqual([e.cents, e.description, cat(d, e.categoryId), e.method, e.date], [3500, 'Mercado', 'Alimentação', 'debito', TER]);
  assert.equal(falta(e), null);
  const luz = entender(d, 'paguei 89,90 de luz no pix ontem', TER);
  assert.ok(luz.tipo === 'despesa');
  assert.deepEqual([luz.cents, luz.description, cat(d, luz.categoryId), luz.method, luz.date], [8990, 'Luz', 'Contas de casa', 'pix', '2026-12-21']);
  const tenis = entender(d, 'comprei um tênis por 200 reais', TER);
  assert.ok(tenis.tipo === 'despesa');
  assert.deepEqual([tenis.cents, tenis.description, cat(d, tenis.categoryId)], [20000, 'Tênis', 'Compras']);
  // Sem categoria conhecida ou sem valor: completa no formulário.
  assert.equal(falta(entender(d, 'gastei 10 com parafuso', TER)), 'a categoria');
  assert.equal(falta(entender(d, 'paguei a internet', TER)), 'o valor');
});

test('despesa: cartão pelo nome, cartão sem cadastro e parcelas', () => {
  const d = { ...base(), cards: [card('a', 'Inter'), card('b', 'Nubank')] };
  const e = entender(d, 'gastei 60 no uber no cartão Nubank', TER);
  assert.ok(e.tipo === 'despesa');
  assert.deepEqual([e.description, e.method, e.cardId], ['Uber', 'cartao', 'b']);
  const p = entender(d, 'comprei uma televisão de 1200 reais em 10 vezes no crédito', TER);
  assert.ok(p.tipo === 'despesa');
  assert.deepEqual([p.cents, p.description, p.parcelas, p.cardId], [120000, 'Televisão', { count: 10, mode: 'total' }, 'a']);
  const x = entender(d, 'comprei um sofá em 10x de 150', TER);
  assert.ok(x.tipo === 'despesa');
  assert.deepEqual([x.cents, x.description, x.parcelas], [15000, 'Sofá', { count: 10, mode: 'parcela' }]);
  assert.equal(falta(entender(base(), 'gastei 60 no mercado no cartão', TER)), 'o cartão');
});

test('despesa repete a categoria do último gasto com o mesmo nome', () => {
  const d = base();
  const lazer = d.categories.find((c) => c.name === 'Lazer')!.id;
  const e = entender(d, 'gastei 10 com parafuso', TER);
  assert.ok(e.tipo === 'despesa');
  const { data } = salvarVoz(d, { ...e, categoryId: lazer }, TER, NOW);
  const de = entender(data, 'gastei 12 com parafuso', TER);
  assert.ok(de.tipo === 'despesa');
  assert.equal(de.categoryId, lazer);
});

test('entrada: valor e fonte', () => {
  const d = base();
  const e = entender(d, 'recebi 150 de freela', TER);
  assert.ok(e.tipo === 'receita');
  assert.deepEqual([e.cents, e.description, d.incomeSources.find((s) => s.id === e.sourceId)?.name], [15000, 'Freela', 'Freelance']);
  const s = entender(d, 'recebi meu salário de 2.500 reais', TER);
  assert.ok(s.tipo === 'receita');
  assert.deepEqual([s.cents, d.incomeSources.find((x) => x.id === s.sourceId)?.name], [250000, 'Salário']);
  assert.equal(falta(entender(d, 'recebi 50 da Ana', TER)), 'a fonte');
});

test('tarefa e compromisso', () => {
  const d = base();
  assert.deepEqual(entender(d, 'lembrar de pagar a internet amanhã', TER), { tipo: 'tarefa', title: 'Pagar a internet', due: '2026-12-23' });
  assert.deepEqual(entender(d, 'tarefa pagar o IPVA', TER), { tipo: 'tarefa', title: 'Pagar o IPVA', due: null });
  assert.deepEqual(entender(d, 'dentista sexta às 15h na clínica Sorriso', TER), { tipo: 'compromisso', title: 'Dentista', date: '2026-12-25', time: '15:00', location: 'Clínica Sorriso' });
  // Trocar o tipo guarda a frase.
  assert.deepEqual(entender(d, 'dentista sexta às 15h', TER, 'tarefa'), { tipo: 'tarefa', title: 'Dentista (15:00)', due: '2026-12-25' });
  assert.deepEqual(entender(d, 'dentista sexta às 15h', TER, 'nota'), { tipo: 'nota', text: 'Dentista sexta às 15h' });
});

test('água: quantidade e unidade; sem dizer quanto, um toque', () => {
  assert.equal(lerAgua('meio litro'), 500);
  assert.equal(lerAgua('um litro e meio de água'), 1500);
  assert.equal(lerAgua('dois copos'), 500);
  assert.equal(lerAgua('300 ml'), 300);
  const d = base();
  assert.deepEqual(entender(d, 'bebi meio litro de água', TER), { tipo: 'agua', qty: 500, unit: 'ml' });
  assert.deepEqual(entender(d, 'bebi água', TER), { tipo: 'agua', qty: 250, unit: 'ml' });
});

test('compras: itens separados, quantidades e a lista certa', () => {
  assert.equal(itemDeLista('dois quilos de tomate'), '2 kg tomate');
  assert.equal(itemDeLista('3 leites'), '3 leites');
  assert.equal(itemDeLista('pão de queijo'), 'Pão de queijo');
  const d = base();
  assert.deepEqual(entender(d, 'comprar leite, ovos e dois quilos de tomate', TER), { tipo: 'compras', items: ['Leite', 'Ovos', '2 kg tomate'], listId: null, listName: 'Mercado' });
  const r = salvarVoz(d, entender(d, 'comprar leite e ovos', TER), TER, NOW);
  const l = r.data.lists.find((x) => x.name === 'Mercado')!;
  assert.deepEqual(l.items.map((i) => i.text), ['Leite', 'Ovos']);
  const e2 = entender(r.data, 'coloca arroz na lista de mercado', TER);
  assert.deepEqual(e2, { tipo: 'compras', items: ['Arroz'], listId: l.id, listName: 'Mercado' });
  const r2 = salvarVoz(r.data, e2, TER, NOW);
  assert.equal(r2.data.lists.length, r.data.lists.length);
  assert.deepEqual(r2.undo(r2.data).lists, r.data.lists);
  assert.equal(r.undo(r.data).lists.length, d.lists.length);
});

test('salvar e desfazer em cada tipo', () => {
  const d = base();
  for (const f of ['gastei 35 no mercado', 'recebi 150 de freela', 'tarefa pagar o IPVA', 'dentista sexta 15h', 'nota: ideia', 'hoje foi bom', 'bebi 300 ml']) {
    const e = entender(d, f, TER);
    assert.equal(falta(e), null, f);
    const r = salvarVoz(d, e, TER, NOW);
    assert.notDeepEqual(r.data, d, f);
    const u = r.undo(r.data);
    for (const k of ['expenses', 'incomes', 'tasks', 'events', 'notes', 'journal'] as const) assert.deepEqual(u[k], d[k], `${f}: ${k}`);
    assert.equal(waterOn(u, TER), 0);
  }
  const g = salvarVoz(d, entender(d, 'gastei 35 no mercado', TER), TER, NOW).data.expenses[0];
  assert.deepEqual([g.amount, g.description, g.paidAt], [35, 'Mercado', TER]);
});

test('juntarFala: pedaços repetidos do Android não duplicam a frase', () => {
  assert.equal(juntarFala(['gastei', 'gastei 35', 'gastei 35 no mercado']), 'gastei 35 no mercado');
  assert.equal(juntarFala(['Gastei 35', ' no mercado']), 'Gastei 35 no mercado');
  assert.equal(juntarFala(['', 'dentista', 'dentista']), 'dentista');
});

test('M81: jeito curto, sem verbo nem "reais"', () => {
  const d = base();
  const tipo = (f: string) => entender(d, f, TER).tipo;
  for (const f of ['32 mercado', 'mercado 32', 'uber 18,50', 'R$ 32 mercado', '32 no mercado no débito', 'mercado 32 pix', 'mercado 32 ontem', 'padaria 12', 'bolo 12,50', 'jantar 45', '1.200 aluguel']) assert.equal(tipo(f), 'despesa', f);
  for (const f of ['salário 3000', '150 freela']) assert.equal(tipo(f), 'receita', f);
  for (const f of ['500 ml de água', '2 copos de água', 'água 300 ml', 'meio litro de água']) assert.equal(tipo(f), 'agua', f);
  for (const f of ['7 receitas rápidas', 'sala 12', 'quarto 203', '3 ideias para o projeto', 'o projeto podia ter duas telas', '32', '12,50', 'curso 2 aula 5', 'pagar luz 80', 'Mercado abre às segundas']) assert.equal(tipo(f), 'nota', f);
  for (const f of ['dentista sexta 15h', 'cinema sábado', 'show 20h', 'dentista 15/01']) assert.equal(tipo(f), 'compromisso', f);
  const e = entender(d, '32 mercado', TER);
  assert.ok(e.tipo === 'despesa' && e.cents === 3200 && e.description === 'Mercado' && e.categoryId && e.date === TER);
  const o = entender(d, 'mercado 32 ontem no débito', TER);
  assert.ok(o.tipo === 'despesa' && o.cents === 3200 && o.date === '2026-12-21' && o.method === 'debito' && o.description === 'Mercado');
  const a = entender(d, '500 ml de água', TER);
  assert.ok(a.tipo === 'agua' && falta(a) === null);
});

test('M81: gasto que já existe ensina o jeito curto', () => {
  const d = base();
  assert.equal(entender(d, 'barbeiro 40', TER).tipo, 'nota');
  const com = salvarVoz(d, { ...(entender(d, 'gastei 40 no barbeiro', TER) as Extract<ReturnType<typeof entender>, { tipo: 'despesa' }>), categoryId: d.categories[0].id }, TER, NOW).data;
  const e = entender(com, 'barbeiro 45', TER);
  assert.ok(e.tipo === 'despesa' && e.cents === 4500 && e.categoryId === d.categories[0].id);
});

const contaB = (id: string, name: string, kind: 'banco' | 'dinheiro' = 'banco') => ({ id, name, kind, color: '#fff', startBalance: 0, startDate: '2026-01-01', createdAt: NOW });
const comContas = (): AppData => ({
  ...base(),
  cards: [card('nu', 'Nubank Ultravioleta'), card('pp', 'PicPay'), card('rn', 'Renner')],
  accounts: [contaB('nuc', 'Conta Nubank'), contaB('mp', 'Mercado Pago'), contaB('ppc', 'PicPay'), contaB('cx', 'Caixa')],
});
type Gasto = Extract<ReturnType<typeof entender>, { tipo: 'despesa' }>;

test('M87: conta, cartão e forma de pagamento pelo nome', () => {
  const d = comContas();
  const le = (f: string) => {
    const e = entender(d, f, TER) as Gasto;
    assert.equal(e.tipo, 'despesa', f);
    return [e.cents, e.description, cat(d, e.categoryId), e.method, e.cardId ?? e.accountId, e.paid];
  };
  assert.deepEqual(le('Compra no débito conta Mercado Pago 27,50 pago'), [2750, '', null, 'debito', 'mp', true]);
  assert.deepEqual(le('compra farmácia no débito conta Mercado Pago R$ 27,50 pago'), [2750, 'Farmácia', 'Saúde', 'debito', 'mp', true]);
  assert.deepEqual(le('gastei 40 no pix pela conta Mercado Pago farmácia'), [4000, 'Farmácia', 'Saúde', 'pix', 'mp', true]);
  assert.deepEqual(le('mercado 32 débito mercadopago'), [3200, 'Mercado', 'Alimentação', 'debito', 'mp', true]);
  // Mesmo nome em conta e cartão: a forma de pagamento decide; sem ela, o cartão.
  assert.deepEqual(le('gastei 50 no débito do nubank com almoço'), [5000, 'Almoço', 'Alimentação', 'debito', 'nuc', true]);
  assert.deepEqual(le('gastei 50 no nu bank com almoço'), [5000, 'Almoço', 'Alimentação', 'cartao', 'nu', false]);
  assert.deepEqual(le('almoço 50 conta picpay'), [5000, 'Almoço', 'Alimentação', 'debito', 'ppc', true]);
  // Loja e palavra comum só são cartão ou conta com a forma do lado.
  assert.deepEqual(le('paguei 120 na Renner no pix'), [12000, 'Renner', 'Compras', 'pix', 'nuc', true]);
  assert.deepEqual(le('comprei uma blusa 89,90 no cartão Renner'), [8990, 'Blusa', null, 'cartao', 'rn', false]);
  assert.deepEqual(le('gastei 15 em caixa de leite'), [1500, 'Caixa de leite', null, 'pix', 'nuc', true]);
  assert.deepEqual(le('gastei 60 com almoço no débito da Caixa'), [6000, 'Almoço', 'Alimentação', 'debito', 'cx', true]);
  // "Crédito" de um nome que só existe como conta: pergunta o cartão.
  assert.equal(falta(entender(d, 'gastei 200 no mercado no crédito mercado pago', TER)), 'o cartão');
  assert.equal(entender(d, 'transferi 50 no pix', TER).tipo, 'nota');
});

test('M87: pago e a pagar', () => {
  const d = comContas();
  const le = (f: string) => {
    const e = entender(d, f, TER) as Gasto;
    return [e.tipo, e.description, e.method, e.paid, e.date];
  };
  assert.deepEqual(le('compra boleto faculdade 350 a pagar dia 10'), ['despesa', 'Faculdade', 'boleto', false, '2027-01-10']);
  assert.deepEqual(le('conta de luz 120 a pagar dia 10'), ['despesa', 'Conta de luz', 'pix', false, '2027-01-10']);
  assert.deepEqual(le('não paguei o aluguel 900'), ['despesa', 'Aluguel', 'pix', false, TER]);
  assert.deepEqual(le('despesa faculdade 350 boleto pago'), ['despesa', 'Faculdade', 'boleto', true, TER]);
  const salvo = (f: string) => salvarVoz(d, entender(d, f, TER), TER, NOW).data.expenses[0];
  assert.equal(salvo('compra boleto faculdade 350 a pagar dia 10').paidAt, null);
  assert.deepEqual([salvo('compra farmácia débito mercado pago 27,50 pago').paidAt, salvo('compra farmácia débito mercado pago 27,50').accountId], [TER, 'mp']);
});

test('M87: parcelas no cartão salvam direto e desfazem inteiras', () => {
  const d = comContas();
  for (const f of ['Compra Crédito PicPay roupas Renner 3 x de 47,50', 'compra crédito pic pay roupas Renner 3x de R$ 47,50', 'compra no crédito PicPay roupas Renner três vezes de 47,50 sem juros']) {
    const e = entender(d, f, TER) as Gasto;
    assert.deepEqual([e.cents, e.description, cat(d, e.categoryId), e.cardId, e.parcelas, falta(e)], [4750, 'Roupas Renner', 'Compras', 'pp', { count: 3, mode: 'parcela' }, null], f);
  }
  const r = salvarVoz(d, entender(d, 'compra crédito PicPay roupas Renner 3x de 47,50', TER), TER, NOW);
  assert.deepEqual(r.data.expenses.map((x) => [x.kind, x.installment, x.amount, x.cardId]), [1, 2, 3].map((n) => ['parcelada', n, 47.5, 'pp']));
  assert.equal(r.data.series.length, 1);
  const u = r.undo(r.data);
  assert.deepEqual([u.expenses, u.series], [d.expenses, d.series]);
  const total = salvarVoz(d, entender(d, 'compra roupas 100 em 3 vezes no crédito PicPay', TER), TER, NOW).data;
  assert.deepEqual(total.expenses.map((x) => x.amount), [33.33, 33.33, 33.34]);
  // Com a categoria Roupas, ela diz roupas e a descrição fica com a loja.
  const com = { ...d, categories: [...d.categories, { ...d.categories[0], id: 'r', name: 'Roupas' }] };
  const e = entender(com, 'compra crédito PicPay roupas Renner 3x de 47,50', TER) as Gasto;
  assert.deepEqual([e.description, e.categoryId], ['Renner', 'r']);
  // No boleto, cada parcela tem vencimento: confere no formulário.
  assert.equal(falta(entender(d, 'compra roupas 3x de 50 no boleto', TER)), 'conferir as parcelas');
});

test('M87: a primeira palavra manda', () => {
  const d = comContas();
  const tipo = (f: string) => entender(d, f, TER).tipo;
  for (const f of ['compra farmácia 45', 'compra de 50 no mercado', 'compra 30 mercado livre', 'Compra no crédito 80 reais']) assert.equal(tipo(f), 'despesa', f);
  for (const f of ['compra leite e ovos', 'compra 2 leites e pão', 'compras: arroz, feijão', 'colocar 2 garrafas de água na lista']) assert.equal(tipo(f), 'compras', f);
  assert.equal(tipo('compra presente amanhã'), 'tarefa');
  assert.deepEqual(entender(d, 'diário - hoje paguei 50 no almoço', TER), { tipo: 'diario', text: 'Hoje paguei 50 no almoço' });
  assert.deepEqual(entender(d, 'Compromisso reunião com o contador amanhã às 14h', TER), { tipo: 'compromisso', title: 'Reunião com o contador', date: '2026-12-23', time: '14:00', location: '' });
  assert.equal(tipo('tomei meu remédio às 6:30'), 'nota');
});

test('M87: água sem dizer ml', () => {
  const d = comContas();
  for (const f of ['Água 250', 'água 250 ml', 'mais 250 de água', 'Marque +250 de meta de água', 'marque mais 250 ml de água', 'bebi 250', 'anotar 250 de água.', 'mais 250 de água hoje']) assert.deepEqual(entender(d, f, TER), { tipo: 'agua', qty: 250, unit: 'ml' }, f);
  assert.deepEqual(entender(d, 'marque meio litro de água', TER), { tipo: 'agua', qty: 500, unit: 'ml' });
  // A conta de água continua sendo gasto.
  for (const f of ['água 89,90', 'paguei água 120', 'conta de água 120', 'água 80']) assert.equal(entender(d, f, TER).tipo, 'despesa', f);
  assert.deepEqual(entender(d, 'nota: comprar 500 ml de água', TER), { tipo: 'nota', text: 'Comprar 500 ml de água' });
});

test('M87: entrada na conta dita', () => {
  const d = comContas();
  const e = entender(d, 'recebi 500 no pix da conta PicPay de freela', TER);
  assert.ok(e.tipo === 'receita');
  assert.deepEqual([e.cents, e.description, e.accountId, falta(e)], [50000, 'Freela', 'ppc', null]);
  assert.equal(salvarVoz(d, e, TER, NOW).data.incomes[0].accountId, 'ppc');
  const n = entender(d, 'recebi 100 de freela no nubank', TER);
  assert.ok(n.tipo === 'receita' && n.accountId === 'nuc' && n.description === 'Freela');
  const v = entender(d, 'recebi 300 de vale alimentação', TER);
  assert.ok(v.tipo === 'receita' && v.description === 'Vale alimentação' && v.accountId === null);
});
