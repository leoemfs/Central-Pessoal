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
