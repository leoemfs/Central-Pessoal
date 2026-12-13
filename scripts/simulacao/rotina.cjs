// C24: a pessoa fictícia e o que ela faz em cada dia da simulação.
// Cada passo é [nome, async (r, caderno) => {...}]; `r` são as ações do robô (robo.cjs).
// O caderno guarda o que a pessoa espera ver; as conferências comparam com o app.

const PESSOA = {
  nome: 'Marina Duarte (fictícia)',
  perfil: '31 anos, designer, mora sozinha, salário no fim do mês, um cartão de crédito, quer juntar para uma viagem.',
  inicio: '2026-12-28', // segunda-feira; a virada do mês cai no dia 5
};

// ---------- ações ----------
const sw = (folha, nome) => folha.getByRole('switch', { name: nome });
async function ligar(chave, quer) {
  if ((await chave.getAttribute('aria-checked')) !== String(quer)) await chave.click();
}

async function pularMontagem(r) {
  const b = r.p.getByText('Pular e usar o app', { exact: true });
  if (await b.count()) await b.click();
  await r.p.waitForTimeout(400);
}

async function humor(r, como) {
  await r.ir('inicio');
  await r.p.locator('main').getByText(como, { exact: true }).first().click();
  await r.p.waitForTimeout(400);
  anotar(r, 'humor', r.iso(r.n));
}

/** Lança uma despesa e anota no caderno. `mes` = mês em que ela deve aparecer em Finanças. */
async function despesa(r, d) {
  await r.ir('financas');
  await r.mais('Nova despesa');
  const f = r.folha();
  if (d.tipo) await r.tocar(d.tipo, f);
  await r.dinheiro(f.getByLabel('Valor da despesa'), d.valor);
  await r.tocar(d.metodo, f);
  if (d.cartao) await r.tocar(d.cartao, f);
  await f.locator('input[type=date]').first().fill(d.data);
  await f.getByPlaceholder('Ex.: Parcela da moto, internet…').fill(d.desc);
  await r.tocar('Selecione uma categoria', f);
  await r.tocar(d.cat, f);
  const paga = f.getByRole('switch', { name: 'Já está paga' });
  if (await paga.count()) await ligar(paga, !!d.paga);
  await r.tocar(d.tipo === 'Conta fixa' ? 'Salvar conta fixa' : 'Salvar despesa', f).catch(async () => r.tocar('Salvar despesa', f));
  await r.p.waitForTimeout(500);
  if (await r.p.locator('.sheet').count()) throw new Error('a janela da despesa não fechou depois de salvar');
  r.caderno.despesas.push({ desc: d.desc, valor: d.valor, mes: d.mes || r.mesDe(d.data), paga: !!d.paga });
}

async function abrirDespesa(r, desc, mes) {
  await r.ir('financas');
  await r.tocar('Despesas', r.p.locator('main')); // o app lembra a última aba
  if (mes) await irAoMes(r, mes);
  await r.p.locator('main').getByText(desc, { exact: true }).first().click();
  await r.p.waitForTimeout(450);
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const nomeMes = (mes) => `${MESES[Number(mes.slice(5)) - 1]} de ${mes.slice(0, 4)}`;
async function irAoMes(r, mes) {
  for (let i = 0; i < 24; i++) {
    const t = (await r.mesNaTela()).toLowerCase();
    if (t === nomeMes(mes)) return;
    const [a, m] = [t.split(' de ')[1], MESES.indexOf(t.split(' de ')[0]) + 1];
    const atual = `${a}-${String(m).padStart(2, '0')}`;
    await r.p.getByRole('button', { name: atual < mes ? 'Próximo mês' : 'Mês anterior' }).first().click();
    await r.p.waitForTimeout(350);
  }
  throw new Error('não achei o mês ' + mes);
}

async function editarValor(r, desc, mes, novo) {
  await abrirDespesa(r, desc, mes);
  await r.tocar('Editar');
  const f = r.folha();
  await r.dinheiro(f.getByLabel('Valor da despesa'), novo);
  await f.getByRole('button', { name: /^Salvar/ }).first().click();
  await r.p.waitForTimeout(500);
  // A edição de uma despesa avulsa pode perguntar o alcance; se perguntar, "só esta".
  const so = r.p.getByText(/^Só esta/).first();
  if (await so.count()) await so.click();
  await r.p.waitForTimeout(300);
  r.caderno.despesas.find((x) => x.desc === desc && !x.apagada).valor = novo;
}

async function excluirDespesa(r, desc, mes) {
  await abrirDespesa(r, desc, mes);
  r.aceitarConfirmacao = true; // "Excluir" usa a confirmação padrão do navegador
  await r.tocar('Excluir');
  await r.p.waitForTimeout(500);
  r.aceitarConfirmacao = false;
  if (await r.p.locator('main').getByText(desc, { exact: true }).count()) throw new Error('a despesa continua na lista depois de excluir');
  r.caderno.despesas.find((x) => x.desc === desc && !x.apagada).apagada = true;
}

async function pagarDespesa(r, desc, mes) {
  await abrirDespesa(r, desc, mes);
  await r.tocar('Marcar como paga');
  await r.p.waitForTimeout(300);
  await r.folha().getByRole('button', { name: /^(Confirmar|Marcar como paga|Pagar|Salvar)/ }).last().click();
  await r.p.waitForTimeout(500);
  r.caderno.despesas.find((x) => x.desc === desc && !x.apagada).paga = true;
}

async function cartao(r, nome, fecha, vence) {
  await r.ir('financas');
  await r.mais('Novo cartão');
  const f = r.folha();
  await f.getByPlaceholder('Nome do cartão').fill(nome);
  const sel = f.locator('select');
  await sel.nth(0).selectOption({ label: `Dia ${fecha}` });
  await sel.nth(1).selectOption({ label: `Dia ${vence}` });
  await r.dinheiro(f.getByLabel('Limite do cartão'), 300000);
  await r.tocar('Salvar cartão', f);
  await r.p.waitForTimeout(400);
}

async function receita(r, d) {
  await r.ir('financas');
  await r.mais('Nova receita');
  const f = r.folha();
  await r.dinheiro(f.getByLabel('Valor da receita'), d.valor);
  await r.tocar('Salário, freelance, bônus…', f);
  await r.tocar(d.fonte, f);
  await f.getByPlaceholder('Ex.: Salário de novembro, Site da Ana').fill(d.desc);
  await ligar(sw(f, 'Já entrou'), !!d.entrou);
  await f.locator('input[type=date]').first().fill(d.data);
  await r.tocar('Salvar receita', f);
  await r.p.waitForTimeout(500);
  r.caderno.receitas.push({ desc: d.desc, valor: d.valor, data: d.data, entrou: !!d.entrou });
}

async function caixinha(r, nome, meta, plano) {
  await r.ir('financas');
  await r.mais('Nova caixinha');
  const f = r.folha();
  await f.getByPlaceholder('Ex.: Viagem, Reserva de emergência').fill(nome);
  await r.dinheiro(f.getByLabel('Meta da caixinha'), meta);
  if (plano) await r.dinheiro(f.getByLabel('Quanto guardar em cada vez'), plano);
  await r.tocar('Salvar', f);
  await r.p.waitForTimeout(500);
  r.caderno.caixinhas[nome] = 0;
}

async function abrirCaixinha(r, nome) {
  await r.ir('financas');
  await r.tocar('Caixinhas', r.p.locator('main'));
  await r.p.locator('main').locator('button', { hasText: nome }).last().click();
  await r.p.waitForTimeout(400);
}

async function guardar(r, nome, valor, tirar) {
  await abrirCaixinha(r, nome);
  await r.tocar(tirar ? 'Tirar' : 'Guardar');
  const f = r.folha();
  await r.dinheiro(f.getByLabel('Valor'), valor);
  await f.getByRole('button', { name: tirar ? 'Registrar retirada' : 'Guardar', exact: true }).last().click();
  await r.p.waitForTimeout(500);
  r.caderno.caixinhas[nome] += tirar ? -valor : valor;
}

async function conferirCaixinhas(r) {
  await r.ir('financas');
  await r.tocar('Caixinhas', r.p.locator('main'));
  const t = await r.p.locator('main').innerText();
  const total = Object.values(r.caderno.caixinhas).reduce((a, b) => a + b, 0);
  r.conferir('Caixinhas: total guardado (R$)', r.lerReais(t.match(/Total guardado\s*R\$\s*([\d.,]+)/)?.[1]), total);
  await r.captura('caixinhas');
}

async function habito(r, nome) {
  await r.ir('nucleo');
  await r.mais();
  const f = r.folha();
  await r.tocar('Novo hábito', f);
  await f.getByPlaceholder('Ex.: Ler 10 páginas, academia').fill(nome);
  await r.tocar('Todos os dias', f);
  await r.tocar('Salvar', f);
  await r.p.waitForTimeout(400);
  r.caderno.habitos[nome] = [];
}

async function marcarHabito(r, nome) {
  await r.ir('nucleo');
  await r.p.getByRole('button', { name: `Marcar "${nome}"` }).click();
  await r.p.waitForTimeout(400);
  r.caderno.habitos[nome].push(r.iso(r.n));
}

async function compromisso(r, d) {
  await r.ir('agenda');
  await r.mais();
  const f = r.folha();
  await f.getByPlaceholder('Ex.: Dentista').fill(d.titulo);
  await f.locator('input[type=date]').fill(d.data);
  if (d.hora) await f.locator('input[type=time]').fill(d.hora);
  if (d.lembrar) await ligar(sw(f, 'Me lembrar'), true).catch(() => {});
  await r.tocar('Salvar compromisso', f);
  await r.p.waitForTimeout(400);
  anotar(r, 'agenda', d.titulo);
}

const anotar = (r, k, v) => { r.caderno.extras[k] = r.caderno.extras[k] || []; r.caderno.extras[k].push(v); };

async function nota(r, titulo, texto) {
  await r.ir('arquivo');
  await r.mais('Nova nota');
  await r.p.getByLabel('Título').last().fill(titulo);
  await r.p.getByLabel('Texto').last().fill(texto);
  await r.p.waitForTimeout(800); // salva sozinha
  anotar(r, 'notas', titulo);
}

async function diario(r, titulo, texto) {
  await r.ir('diario');
  await r.mais();
  const f = r.folha();
  await f.getByPlaceholder('Dê um título para sua atualização…').fill(titulo);
  await f.getByPlaceholder(/Escreva livremente/).fill(texto);
  await r.tocar('Pessoal', f);
  await r.tocar('Publicar atualização', f);
  await r.p.waitForTimeout(500);
  anotar(r, 'diario', titulo);
}

async function notebook(r, nome) {
  await r.ir('estudos');
  await r.mais('Novo notebook');
  const f = r.folha();
  await f.getByPlaceholder('Ex.: Inglês A1, Estudos de IA…').fill(nome);
  await r.tocar('Criar', f);
  await r.p.waitForTimeout(600);
  anotar(r, 'notebooks', nome);
}

async function lista(r, nome, itens) {
  await r.ir('listas');
  await r.mais('Nova lista');
  const f = r.folha();
  await f.getByPlaceholder('Ex.: Churrasco de sábado').fill(nome);
  await r.tocar('Mercado', f);
  for (const it of itens) {
    const campo = f.getByLabel('Buscar ou escrever item');
    await campo.fill(it);
    await f.getByRole('button', { name: 'Adicionar o que foi escrito' }).click();
    await r.p.waitForTimeout(200);
  }
  await f.getByRole('button', { name: /^(Criar|Salvar)/ }).last().click();
  await r.p.waitForTimeout(500);
  anotar(r, 'listas', nome);
}

async function preco(r, mercado, produto, valor, qtd, unidade) {
  await r.ir('precos');
  await r.tocar('Anotar preço', r.p.locator('main'));
  const f = r.folha();
  const existente = f.getByRole('button', { name: mercado, exact: true });
  if (await existente.count()) await existente.first().click();
  else {
    if (!(await f.getByPlaceholder('Nome do mercado').count())) await r.tocar('+ Novo', f);
    await f.getByPlaceholder('Nome do mercado').fill(mercado);
  }
  await f.getByPlaceholder('Comece a digitar: arr…').fill(produto.split(' ')[0]);
  await r.p.waitForTimeout(300);
  await f.getByRole('button', { name: new RegExp('^' + produto) }).first().click();
  await r.p.waitForTimeout(300);
  // Produto já conhecido: o app já escolhe o pacote (ex.: "5 kg") e não pede o tamanho de novo.
  const tamanho = f.locator('input:not([placeholder]):visible');
  if (qtd && (await tamanho.count())) {
    await f.locator('input:not([placeholder]):visible').first().fill(String(qtd)); // tamanho do pacote
    await f.locator('select').last().selectOption(unidade);
  }
  await f.getByPlaceholder('0,00').fill((valor / 100).toFixed(2).replace('.', ','));
  await r.tocar('Salvar e próximo', f);
  await r.p.waitForTimeout(400);
  await f.getByText('Fechar', { exact: true }).last().click();
  await r.p.waitForTimeout(300);
  r.caderno.extras.precos = (r.caderno.extras.precos || 0) + 1;
}

async function conferirPreco(r, produto, porUnidade, mercado) {
  await r.ir('precos');
  const t = await r.p.locator('main').innerText();
  const bloco = t.slice(t.indexOf(produto));
  r.conferir(`Preços: ${produto} mais barato em`, bloco.match(/Mais barato: no ([^·\n]+)/)?.[1]?.trim(), mercado);
  r.conferir(`Preços: ${produto} por kg (R$)`, r.lerReais(bloco.match(/R\$\s*([\d.,]+)/)?.[1]), porUnidade);
}

// ---------- conferências ----------
async function conferirFinancas(r, meses) {
  await r.ir('financas');
  for (const mes of meses) {
    await irAoMes(r, mes);
    await r.conferirDespesas(mes, mes);
    await r.captura('despesas-' + mes);
  }
  await irAoMes(r, r.mesDe(r.iso(r.n)));
  await r.tocar('Receitas', r.p.locator('main'));
  for (const mes of meses) {
    await irAoMes(r, mes);
    await r.conferirReceitas(mes, mes);
  }
  await r.captura('receitas');
}

async function conferirDados(r) {
  const d = await r.dados();
  const vivas = r.caderno.despesas.filter((x) => !x.apagada);
  // Despesa fixa gera um lançamento por mês; contamos só as descrições.
  const descs = new Set(d.expenses.map((e) => e.description));
  for (const x of vivas) r.conferir(`Dados: despesa "${x.desc}" gravada`, descs.has(x.desc), true);
  for (const x of r.caderno.despesas.filter((x) => x.apagada)) r.conferir(`Dados: despesa apagada "${x.desc}" sumiu`, descs.has(x.desc), false);
  r.conferir('Dados: receitas gravadas', d.incomes.length >= r.caderno.receitas.length, true);
  for (const [nome, checks] of Object.entries(r.caderno.habitos)) {
    const h = d.habits.find((x) => x.name === nome);
    r.conferir(`Dados: dias marcados em "${nome}"`, (h?.checks || []).slice().sort().join(','), checks.slice().sort().join(','));
  }
  const c = r.caderno.extras || {};
  if (c.listas) r.conferir('Dados: listas criadas', d.lists.map((l) => l.name).filter((x) => c.listas.includes(x)).length, c.listas.length);
  if (c.notas) r.conferir('Dados: notas salvas', d.notes.filter((n) => c.notas.includes(n.title)).length, c.notas.length);
  if (c.diario) r.conferir('Dados: registros no diário', d.journal.filter((j) => c.diario.includes(j.title)).length, c.diario.length);
  if (c.agenda) r.conferir('Dados: compromissos', d.events.filter((e) => c.agenda.includes(e.title)).length, c.agenda.length);
  if (c.humor) r.conferir('Dados: dias com humor', Object.keys(d.moods || {}).filter((k) => c.humor.includes(k)).sort().join(','), c.humor.slice().sort().join(','));
  if (c.notebooks) r.conferir('Dados: notebooks de estudo', d.study.notebooks.filter((n) => c.notebooks.includes(n.name ?? n.title)).length, c.notebooks.length);
  if (c.precos) r.conferir('Dados: preços anotados', d.prices.length, c.precos);
  r.conferir('Dados: dias de uso registrados', (d.settings.activeDays || []).slice().sort().join(','), [...r.caderno.diasDeUso].sort().join(','));
}

async function conferirJornada(r) {
  await r.ir('inicio');
  const t = await r.p.locator('main').innerText();
  const m = t.match(/(\d+) de 14 dias de uso/);
  r.conferir('Início: dias de uso da Jornada', m ? Number(m[1]) : null, r.caderno.diasDeUso.size);
}

// ---------- os dias ----------
const D = (n) => {
  const d = new Date(PESSOA.inicio + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n - 1);
  return d.toISOString().slice(0, 10);
};

const DIAS = [
  {
    n: 1, titulo: 'Primeiro uso: salário, aluguel, padaria, caixinha e hábito', hora: '08:30',
    passos: [
      ['pular a montagem do app', (r) => pularMontagem(r)],
      ['humor do dia (Bem)', (r) => humor(r, 'Bem')],
      ['captura do Início', (r) => r.captura('inicio')],
      ['receita: salário de dezembro, já entrou', (r) => receita(r, { valor: 520000, fonte: 'Salário', desc: 'Salário de dezembro', data: D(1), entrou: true })],
      ['despesa fixa: aluguel, vence dia 5', (r) => despesa(r, { tipo: 'Conta fixa', valor: 180000, metodo: 'Boleto', data: D(9), desc: 'Aluguel', cat: 'Contas de casa', paga: false })],
      ['despesa: padaria no Pix', (r) => despesa(r, { valor: 1850, metodo: 'Pix', data: D(1), desc: 'Padaria', cat: 'Alimentação', paga: true })],
      ['caixinha: Viagem (meta R$ 3.000, R$ 150 por semana)', (r) => caixinha(r, 'Viagem', 300000, 15000)],
      ['hábito: Beber 2 litros de água', (r) => habito(r, 'Beber 2 litros de água')],
      ['marcar o hábito hoje', (r) => marcarHabito(r, 'Beber 2 litros de água')],
      ['conferir Finanças', (r) => conferirFinancas(r, [D(1).slice(0, 7)])],
      ['conferir caixinhas', (r) => conferirCaixinhas(r)],
      ['conferir dados gravados', (r) => conferirDados(r)],
    ],
  },
  {
    n: 2, titulo: 'Mercado no cartão, lista, preços, nota e dentista', hora: '19:10',
    passos: [
      ['cadastrar cartão (fecha dia 5, vence dia 12)', (r) => cartao(r, 'Cartão Roxo', 5, 12)],
      ['despesa: mercado no cartão', (r) => despesa(r, { valor: 23640, metodo: 'Cartão de crédito', cartao: 'Cartão Roxo', data: D(2), desc: 'Mercado', cat: 'Alimentação', mes: D(16).slice(0, 7) })],
      ['lista de compras', (r) => lista(r, 'Mercado da semana', ['2 kg tomate', 'arroz 5 kg', 'café', 'leite'])],
      ['anotar preço: arroz no Super Bom', (r) => preco(r, 'Super Bom', 'Arroz branco', 2790, 5, 'kg')],
      ['conferir preço por kg', (r) => conferirPreco(r, 'Arroz branco', 558, 'Super Bom')],
      ['nota: ideias de presente', (r) => nota(r, 'Presentes de aniversário', 'Mãe: livro de receitas. Lucas: fone.')],
      ['compromisso: dentista dia 4/1 às 10h, com lembrete', (r) => compromisso(r, { titulo: 'Dentista', data: D(8), hora: '10:00', lembrar: true })],
      ['marcar o hábito', (r) => marcarHabito(r, 'Beber 2 litros de água')],
      ['conferir Finanças (dez e jan)', (r) => conferirFinancas(r, [D(1).slice(0, 7), D(9).slice(0, 7)])],
    ],
  },
  { n: 3, titulo: 'Esqueceu do app (não abriu)', esquecer: true, passos: [] },
  {
    n: 4, titulo: 'Último dia do ano: diário, guardar dinheiro, corrigir a padaria', hora: '22:15',
    passos: [
      ['humor do dia (Ótimo)', (r) => humor(r, 'Ótimo')],
      ['diário: último dia do ano', (r) => diario(r, 'Último dia do ano', 'Fechei o ano cansada, mas feliz. Ceia na casa da minha mãe.')],
      ['guardar R$ 150 na Viagem', (r) => guardar(r, 'Viagem', 15000)],
      ['editar a padaria: era R$ 21,50', (r) => editarValor(r, 'Padaria', D(1).slice(0, 7), 2150)],
      ['marcar o hábito', (r) => marcarHabito(r, 'Beber 2 litros de água')],
      ['conferir Finanças (dez)', (r) => conferirFinancas(r, [D(1).slice(0, 7)])],
      ['conferir caixinhas', (r) => conferirCaixinhas(r)],
    ],
  },
  {
    n: 5, titulo: 'Ano novo (virada do mês): farmácia, despesa errada apagada', hora: '11:40',
    passos: [
      ['captura do Início no ano novo', (r) => r.captura('inicio')],
      ['despesa: farmácia no débito', (r) => despesa(r, { valor: 4200, metodo: 'Débito', data: D(5), desc: 'Farmácia', cat: 'Saúde', paga: true })],
      ['despesa lançada por engano', (r) => despesa(r, { valor: 9999, metodo: 'Pix', data: D(5), desc: 'Teste errado', cat: 'Outros', paga: true })],
      ['apagar a despesa errada', (r) => excluirDespesa(r, 'Teste errado', D(5).slice(0, 7))],
      ['marcar o hábito', (r) => marcarHabito(r, 'Beber 2 litros de água')],
      ['conferir Finanças (dez e jan)', (r) => conferirFinancas(r, [D(1).slice(0, 7), D(5).slice(0, 7)])],
      ['conferir dados gravados', (r) => conferirDados(r)],
    ],
  },
  {
    n: 6, titulo: 'Sábado: estudos, preço em outro mercado, freela a receber', hora: '15:00',
    passos: [
      ['estudos: notebook Inglês', (r) => notebook(r, 'Inglês para viagem')],
      ['anotar preço: arroz no Mercado Central', (r) => preco(r, 'Mercado Central', 'Arroz branco', 2549, 5, 'kg')],
      ['conferir o mais barato', (r) => conferirPreco(r, 'Arroz branco', 510, 'Mercado Central')],
      ['conferir dados gravados', (r) => conferirDados(r)],
      ['receita: freela a receber dia 10', (r) => receita(r, { valor: 80000, fonte: 'Freelance', desc: 'Logo da padaria', data: D(14), entrou: false })],
      ['nota: lista de filmes', (r) => nota(r, 'Filmes para ver', 'Central do Brasil; Cidade de Deus.')],
      ['marcar o hábito', (r) => marcarHabito(r, 'Beber 2 litros de água')],
      ['captura de Preços', async (r) => { await r.ir('precos'); await r.captura('precos'); }],
    ],
  },
  {
    n: 7, titulo: 'Domingo: paga o aluguel adiantado, tira da caixinha, diário e balanço', hora: '20:30',
    passos: [
      ['pagar o aluguel de janeiro', (r) => pagarDespesa(r, 'Aluguel', D(9).slice(0, 7))],
      ['tirar R$ 40 da Viagem', (r) => guardar(r, 'Viagem', 4000, true)],
      ['diário: domingo', (r) => diario(r, 'Domingo tranquilo', 'Arrumei a casa e paguei o aluguel adiantado.')],
      ['marcar o hábito', (r) => marcarHabito(r, 'Beber 2 litros de água')],
      ['conferir Finanças (dez e jan)', (r) => conferirFinancas(r, [D(1).slice(0, 7), D(7).slice(0, 7)])],
      ['conferir caixinhas', (r) => conferirCaixinhas(r)],
      ['conferir dados gravados', (r) => conferirDados(r)],
      ['conferir dias de uso (Jornada)', (r) => conferirJornada(r)],
      ['captura do hábito', async (r) => { await r.ir('nucleo'); await r.captura('habitos'); }],
      ['captura da agenda', async (r) => { await r.ir('agenda'); await r.captura('agenda'); }],
      ['captura do diário', async (r) => { await r.ir('diario'); await r.captura('diario'); }],
    ],
  },
];

module.exports = { PESSOA, DIAS };
