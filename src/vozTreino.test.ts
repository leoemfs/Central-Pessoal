import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import { addExpense } from './finance.ts';
import { newMed } from './remedios.ts';
import type { AppData } from './types.ts';
import { linhas } from './vozCartao.ts';
import { assunto, confere, frasesDaVoz, frasesDoTreino, lerFala } from './vozTreino.ts';

const HOJE = '2026-12-28'; // segunda
const NOW = `${HOJE}T15:00:00.000Z`;
const AGORA = 10 * 60;
const conta = (id: string, name: string, kind: 'banco' | 'dinheiro' = 'banco') => ({ id, name, color: '#fff', kind, startBalance: 0, startDate: '2026-01-01', createdAt: NOW });
const card = (id: string, name: string) => ({ id, name, closingDay: 1, dueDay: 28, limit: null, color: '#fff', paidInvoices: {}, createdAt: NOW });
const habito = (id: string, name: string, x = {}) => ({ id, name, kind: 'ritual', days: [0, 1, 2, 3, 4, 5, 6], period: 'tarde', time: '', checks: [], createdAt: '2026-01-01T00:00:00Z', ...x });
const textos = (d: AppData) => frasesDaVoz(d, HOJE, AGORA).flatMap((g) => g.frases.map((f) => f.texto));
const esconde = (d: AppData, ...m: string[]): AppData => ({ ...d, settings: { ...d.settings, hiddenModules: m } });

function dados(): AppData {
  let d = normalize({ habits: [habito('ler', 'Leitura')] });
  d = { ...d, accounts: [conta('ca', 'Carteira', 'dinheiro'), conta('nu', 'Nubank')], cards: [card('pp', 'PicPay')], health: { ...d.health, meds: [{ ...newMed('l', '2026-01-01', NOW), name: 'Losartana 50 mg', times: ['08:00'] }] } };
  return addExpense(d, { categoryId: d.categories[0].id, cardId: null, paidAt: null, accountId: 'nu', kind: 'fixa', description: 'Conta de luz', method: 'boleto', date: '2026-12-30', amounts: [100] }, HOJE);
}

test('as frases usam os nomes da pessoa', () => {
  assert.deepEqual(textos(dados()), [
    'Gastei 35 no mercado no débito Nubank', 'Compra crédito PicPay 80 farmácia', 'Paguei a luz', 'Entrada 150 freela',
    'Dentista sexta às 15h', 'Tarefa pagar o IPVA',
    'Água 250', 'Tomei a losartana', 'Marcar leitura',
    'Nota ideia de presente', 'Diário hoje foi um dia bom', 'Comprar leite e ovos',
  ]);
});

test('quem é novo vê frases sem nome nenhum', () => {
  const t = textos(normalize({}));
  assert.deepEqual(t.slice(0, 3), ['Gastei 35 no mercado', 'Compra no pix 80 farmácia', 'Paguei 90 de luz no pix']);
  assert.ok(!t.some((x) => /tomei|marcar/i.test(x)));
});

test('toda frase mostrada dá certo no leitor de verdade', () => {
  const raros = dados();
  raros.accounts = [conta('x', 'Casa'), conta('y', 'Conta Itaú'), conta('z', 'Mercado Pago')];
  raros.cards = [card('r', 'Renner'), card('m', 'Mercado Livre')];
  raros.habits = [...raros.habits, ...normalize({ habits: [habito('b', 'Beber água'), habito('m', 'Meditação 10 min')] }).habits];
  for (const d of [dados(), normalize({}), raros]) {
    for (const f of frasesDaVoz(d, HOJE, AGORA).flatMap((g) => g.frases)) {
      assert.equal(confere(f.espera, lerFala(d, f.texto, HOJE, AGORA)), null, f.texto);
      if (f.nome) assert.ok(f.texto.includes(f.nome), f.texto);
    }
  }
});

test('só entram frases dos módulos à vista, e o treino completa 3', () => {
  const d = dados();
  const treino = (x: AppData) => frasesDoTreino(frasesDaVoz(x, HOJE, AGORA));
  assert.deepEqual(treino(d).map((f) => f.id), ['gasto', 'compromisso', 'agua']);
  assert.deepEqual(treino(d).map(assunto), ['Um gasto', 'Um compromisso', 'Água']);
  assert.deepEqual(treino(esconde(d, 'financas')).map((f) => f.id), ['compromisso', 'agua', 'nota']);
  assert.ok(!textos(esconde(d, 'nucleo')).some((x) => /água|losartana|leitura/i.test(x)));
  assert.deepEqual(textos(esconde(d, 'financas', 'agenda', 'nucleo', 'diario', 'arquivo')), ['Nota ideia de presente']);
});

test('quando vira outra coisa, diz o que faltou', () => {
  const d = dados();
  const diz = (espera: Parameters<typeof confere>[0], f: string) => confere(espera, lerFala(d, f, HOJE, AGORA));
  assert.equal(diz('despesa', 'deu 35 no mercado'), 'Era para ser um gasto, mas virou **nota**. Comece com **Gastei** ou **Compra** e diga o valor: a primeira palavra manda.');
  assert.match(diz('despesa', 'gastei no mercado')!, /^Quase: faltou o valor\./);
  assert.match(diz('agua', 'água 89,90')!, /mas virou \*\*despesa\*\*/);
  // Outro valor, outro lugar ou uma conta que já existe: também está certo.
  assert.equal(diz('despesa', 'compra 12,50 padaria no pix'), null);
  assert.equal(diz('despesa', 'paguei a luz'), null);
  assert.equal(diz('despesa', 'gastei 40 com xpto'), null); // falta só a categoria: um toque resolve
  assert.equal(diz('compromisso', 'reunião amanhã às 14h'), null);
});

test('o cartão do treino é o mesmo do uso normal', () => {
  const d = dados();
  const { e } = lerFala(d, 'Gastei 35 no mercado no débito Nubank', HOJE, AGORA);
  assert.deepEqual(linhas(d, e).slice(0, 4).map(([k, v]) => [k, v.replace(/\u00a0/g, ' ')]), [['Valor', 'R$ 35,00'], ['Descrição', 'Mercado'], ['Categoria', 'Alimentação'], ['Pago com', 'Débito · Nubank']]);
});
