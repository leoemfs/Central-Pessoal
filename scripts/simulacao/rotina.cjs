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

/** Lista de um campo (E95 e E99): abre no menu colado no campo, fora da janela. */
async function escolher(r, campo, opcao) {
  await campo.click();
  await r.tocar(opcao, r.p.locator('.page-menu').last());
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
  await escolher(r, f.locator('.select-trigger').first(), d.cat); // já vem com a do último gasto (E79)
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
  await r.tocar('Excluir');
  await r.confirmar();
  await r.p.waitForTimeout(500);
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
  await escolher(r, f.getByRole('button', { name: /^Dia de fechamento/ }), `Dia ${fecha}`);
  await escolher(r, f.getByRole('button', { name: /^Dia de vencimento/ }), `Dia ${vence}`);
  await r.dinheiro(f.getByLabel('Limite do cartão'), 300000);
  await r.tocar('Salvar cartão', f);
  await r.p.waitForTimeout(400);
}

async function receita(r, d) {
  await r.ir('financas');
  await r.mais('Nova entrada');
  const f = r.folha();
  await r.dinheiro(f.getByLabel('Valor da entrada'), d.valor);
  await escolher(r, f.locator('.select-trigger').first(), d.fonte);
  await f.getByPlaceholder('Ex.: Salário de novembro, Site da Ana').fill(d.desc);
  await ligar(sw(f, 'Já entrou'), !!d.entrou);
  await f.locator('input[type=date]').first().fill(d.data);
  await r.tocar('Salvar entrada', f);
  await r.p.waitForTimeout(500);
  r.caderno.receitas.push({ desc: d.desc, valor: d.valor, data: d.data, entrou: !!d.entrou });
}

async function caixinha(r, nome, meta, plano) {
  await r.ir('financas');
  await r.mais('Nova caixinha');
  const f = r.folha();
  await f.getByPlaceholder('Ex.: Viagem, Reserva').fill(nome);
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
  await r.mais('Hábito');
  const f = r.folha();
  await f.getByPlaceholder('Ex.: Ler 10 páginas, academia').fill(nome);
  await r.tocar('Todos os dias', f);
  await r.tocar('Salvar', f);
  await r.p.waitForTimeout(400);
  r.caderno.habitos[nome] = [];
}

async function marcarHabito(r, nome) {
  await r.ir('nucleo/rituais');
  await r.p.getByRole('button', { name: `Marcar "${nome}"` }).click();
  await r.p.waitForTimeout(400);
  r.caderno.habitos[nome].push(r.iso(r.n));
}

async function compromisso(r, d) {
  await r.ir('agenda');
  await r.mais();
  const f = r.folha();
  await f.getByPlaceholder('Ex.: Dentista', { exact: true }).fill(d.titulo);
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
  await r.tocar('Atualização no diário', r.folha()); // E79: o + do Diário virou menu
  const f = r.p.locator('.dia-cheio'); // E97: tela cheia, sem botão de publicar; sair guarda sozinho
  await f.getByLabel('Título').fill(titulo);
  await f.locator('[contenteditable=true]').first().fill(texto);
  await f.getByRole('button', { name: /^Voltar/ }).first().click();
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
    const campo = f.getByRole('button', { name: /^Unidade:/ });
    if (!(await campo.innerText()).trim().startsWith(unidade)) await escolher(r, campo, unidade);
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


// ---------- parte 2: sino, toques, tarefas, backup e Jornada ----------
const fs = require('node:fs');
const path = require('node:path');

/** Abre o sino e devolve o que está nele: avisos {titulo, meta} e toques do dia. */
async function abrirSino(r) {
  await r.p.locator('button.nc-bell').first().click();
  await r.p.waitForTimeout(600);
  for (const nome of ['Abrir Avisos', 'Abrir Toques do dia']) {
    const b = r.p.getByRole('button', { name: nome, exact: true });
    if (await b.count()) { await b.first().click(); await r.p.waitForTimeout(300); }
  }
  const c = r.p.locator('.notice-center');
  const avisos = await c.locator('.nc-item').evaluateAll((els) => els.map((e) => ({
    titulo: e.querySelector('.nc-title')?.textContent.trim(), meta: e.querySelector('.nc-meta')?.textContent.trim(),
  })));
  const toques = await c.locator('.nc-toque-title').allInnerTexts();
  return { avisos, toques };
}

async function fecharSino(r) {
  await r.p.locator('.notice-dim.on').click({ force: true, position: { x: 20, y: 20 } }).catch(() => {});
  await r.p.waitForTimeout(500);
}

async function contadorSino(r) {
  const l = (await r.p.locator('button.nc-bell').first().getAttribute('aria-label')) || '';
  return Number(l.match(/: (\d+)/)?.[1] || 0);
}

/** Abre o sino, anota tudo e confere os avisos esperados (presentes) e proibidos (ausentes). */
async function conferirSino(r, { tem = [], naoTem = [], captura } = {}) {
  await r.ir('inicio');
  const n = await contadorSino(r);
  const dica = await r.p.locator('.bell-tip').count();
  if (dica) r.anotar('dica "puxe" do sino ainda à mostra');
  const s = await abrirSino(r);
  r.anotar(`sino (${n}): ` + (s.avisos.map((a) => `${a.titulo} [${a.meta}]`).join(' · ') || 'nenhum aviso') + (s.toques.length ? ` | toques: ${s.toques.join(' · ')}` : ''));
  if (captura) await r.captura(captura);
  const titulos = s.avisos.map((a) => `${a.titulo} ${a.meta}`);
  for (const t of tem) r.conferir(`Sino: tem "${t}"`, titulos.some((x) => x.includes(t)), true);
  for (const t of naoTem) r.conferir(`Sino: não tem "${t}"`, titulos.some((x) => x.includes(t)), false);
  await fecharSino(r);
  return s;
}

/** Toca num botão de um aviso do sino (ex.: "Fiz", "Feita", "Paguei", "Sim"). */
async function acaoNoSino(r, titulo, botao) {
  await r.ir('inicio');
  await abrirSino(r);
  const item = r.p.locator('.notice-center .nc-item', { hasText: titulo }).first();
  await item.getByRole('button', { name: botao, exact: true }).click();
  await r.p.waitForTimeout(700);
  await fecharSino(r);
}

async function tarefa(r, titulo, prazo) {
  await r.ir('tarefas');
  await r.mais();
  const f = r.folha();
  await f.getByPlaceholder('Ex.: Renovar documento').fill(titulo);
  await f.locator('input[type=date]').first().fill(prazo);
  await r.tocar('Salvar tarefa', f);
  await r.p.waitForTimeout(400);
  anotar(r, 'tarefas', titulo);
}

/** Marca itens da lista. Cada item é [nome] (só marcar) ou [nome, centavos, embalagem] (anota o preço ao marcar). */
async function marcarItemLista(r, nomeLista, itens) {
  await r.ir('listas');
  await r.p.locator('main').getByText(nomeLista, { exact: true }).first().click();
  await r.p.waitForTimeout(500);
  for (const [it, valor, emb] of itens) {
    await r.p.getByRole('button', { name: new RegExp('^Marcar .*' + it, 'i') }).first().click();
    await r.p.waitForTimeout(400);
    // Item de mercado pergunta "Quanto custou aqui?" ao marcar.
    if (await r.p.locator('.sheet').count()) {
      const f = r.folha();
      if (valor) {
        if (emb) await r.tocar(emb, f);
        await f.getByPlaceholder('0,00').fill((valor / 100).toFixed(2).replace('.', ','));
        await f.getByRole('button', { name: 'Marcar', exact: true }).click();
        r.caderno.extras.precos = (r.caderno.extras.precos || 0) + 1;
      } else await f.getByRole('button', { name: 'Só marcar', exact: true }).click();
      await r.p.waitForTimeout(400);
    }
  }
  await r.captura('lista');
  const d = await r.dados();
  const l = d.lists.find((x) => x.name === nomeLista);
  const feitos = (l?.items || []).filter((x) => x.done).length;
  r.conferir(`Lista "${nomeLista}": itens marcados`, feitos, itens.length);
}

/** Resumo do que importa nos dados, para comparar dois aparelhos ou antes/depois. */
function resumoDados(d) {
  const nomes = (xs, k = 'title') => (xs || []).map((x) => x[k] ?? x.name ?? x.description).filter(Boolean).sort().join(' | ');
  return {
    despesas: (d.expenses || []).map((e) => `${e.description}:${e.amount}:${e.date}:${e.paidAt ? 'pg' : 'ab'}`).sort().join(' | '),
    receitas: (d.incomes || []).map((i) => `${i.description}:${i.amount}:${i.receivedAt ? 'ok' : 'nao'}`).sort().join(' | '),
    cartoes: nomes(d.cards, 'name'),
    caixinhas: JSON.stringify((d.boxes || []).map((b) => [b.name, (b.entries || b.moves || []).length])),
    habitos: (d.habits || []).map((h) => `${h.name}:${(h.checks || []).slice().sort().join(',')}`).join(' | '),
    notas: nomes(d.notes),
    diario: nomes(d.journal),
    agenda: nomes(d.events),
    tarefas: (d.tasks || []).map((t) => `${t.title}:${t.done ? 'feita' : 'aberta'}`).sort().join(' | '),
    listas: nomes(d.lists, 'name'),
    precos: String((d.prices || []).length),
    estudos: String((d.study?.notebooks || []).length),
    humor: Object.keys(d.moods || {}).sort().join(','),
    diasDeUso: (d.settings?.activeDays || []).slice().sort().join(','),
  };
}

function compararResumos(r, rotulo, a, b) {
  for (const k of Object.keys(a)) r.conferir(`${rotulo}: ${k} iguais`, b[k] === a[k] ? 'iguais' : `diferente (${String(b[k]).slice(0, 80)})`, 'iguais');
}

async function exportarBackup(r) {
  await r.ir('ajustes/backup');
  const [dl] = await Promise.all([r.p.waitForEvent('download'), r.p.getByRole('button', { name: 'Exportar', exact: true }).click()]);
  const arq = path.join(r.saida, 'backup-' + dl.suggestedFilename());
  await dl.saveAs(arq);
  await r.p.waitForTimeout(500);
  const json = JSON.parse(fs.readFileSync(arq, 'utf8'));
  r.conferir('Backup: nome do arquivo', dl.suggestedFilename(), `mykhaos-backup-${r.iso(r.n)}.json`);
  r.caderno.extras.backup = arq;
  compararResumos(r, 'Backup × aparelho', resumoDados(await r.dados()), resumoDados(json));
  const t = await r.p.locator('main').innerText();
  r.conferir('Backup: tela mostra o último', /Último: \d\d\/\d\d\/\d{4}/.test(t), true);
  await r.captura('backup-exportado');
}

/** Celular novo: abre o app vazio, importa o backup e confere que tudo voltou igual. */
async function celularNovo(r) {
  const antes = resumoDados(JSON.parse(fs.readFileSync(r.caderno.extras.backup, 'utf8')));
  const cel = await r.outroCelular('10:30');
  try {
    const p2 = cel.p;
    await p2.goto(r.base + '#/inicio');
    await p2.waitForTimeout(1200);
    const pular = p2.getByText('Pular e usar o app', { exact: true });
    if (await pular.count()) await pular.click();
    await p2.waitForTimeout(400);
    await p2.goto(r.base + '#/ajustes/backup');
    await p2.waitForTimeout(700);
    await p2.locator('input[type=file]').setInputFiles(r.caderno.extras.backup);
    await r.confirmar(p2);
    await p2.waitForTimeout(1200);
    const msg = await p2.locator('main').innerText();
    r.anotar('celular novo, depois de importar: ' + (msg.match(/Backup importado[^\n]*/)?.[0] || 'sem mensagem de sucesso'));
    await p2.screenshot({ path: path.join(r.saida, 'capturas', `dia-${String(r.n).padStart(2, '0')}-celular-novo-importado.jpg`), type: 'jpeg', quality: 55, scale: 'css' });
    const depois = resumoDados(await r.dados(p2));
    compararResumos(r, 'Celular novo × arquivo do backup', antes, depois);
    // Abre Finanças no celular novo e confere o total de janeiro.
    await p2.goto(r.base + '#/financas');
    await p2.waitForTimeout(800);
    const t = await p2.locator('section[aria-label="Resumo do mês"]').first().innerText();
    r.conferir('Celular novo: total de janeiro (R$)', r.lerReais(t.match(/Total do mês\s*R\$\s*([\d.,]+)/)?.[1]), r.esperadoDespesas(r.iso(r.n).slice(0, 7)).total);
    r.conferir('Celular novo: já pago em janeiro (R$)', r.lerReais(t.match(/Já pago\s*R\$\s*([\d.,]+)/)?.[1]), r.esperadoDespesas(r.iso(r.n).slice(0, 7)).pago);
    await p2.screenshot({ path: path.join(r.saida, 'capturas', `dia-${String(r.n).padStart(2, '0')}-celular-novo-financas.jpg`), type: 'jpeg', quality: 55, scale: 'css' });
  } finally {
    await cel.close();
  }
}

/** Apaga tudo por engano e usa o Desfazer de Configurações › Backup. */
async function apagarEDesfazer(r) {
  const antes = resumoDados(await r.dados());
  await r.ir('ajustes/armazenamento');
  await r.p.locator('#aj-apagar').click();
  await r.confirmar();
  await r.p.waitForTimeout(800);
  const vazio = await r.dados();
  r.conferir('Apagar tudo: despesas no aparelho', (vazio.expenses || []).length, 0);
  await r.captura('depois-de-apagar');
  await r.ir('ajustes/backup');
  const desfazer = r.p.getByRole('button', { name: /^Desfazer "excluir tudo"/ });
  r.conferir('Apagar tudo: botão Desfazer aparece', await desfazer.count() > 0, true);
  await desfazer.click();
  await r.confirmar();
  await r.p.waitForTimeout(1000);
  compararResumos(r, 'Desfazer apagar × antes', antes, resumoDados(await r.dados()));
}

async function conferirFaturaPaga(r, cartao, mes) {
  const d = await r.dados();
  const c = d.cards.find((x) => x.name === cartao);
  r.conferir(`Dados: fatura ${mes} do ${cartao} paga`, !!c?.paidInvoices?.[mes], true);
}

async function habitoPeloSino(r, nome) {
  await acaoNoSino(r, nome, 'Fiz');
  r.caderno.habitos[nome].push(r.iso(r.n));
}

async function conferirTarefa(r, titulo, feita) {
  const d = await r.dados();
  r.conferir(`Dados: tarefa "${titulo}" ${feita ? 'feita' : 'aberta'}`, !!d.tasks.find((t) => t.title === titulo)?.done, feita);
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
  await r.tocar('Entradas', r.p.locator('main'));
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

/** Quem é novo começa com a Jornada em Guardados (E94): antes dos 14 dias, nada dela no Início; depois, o convite. */
const convite = (r) => r.p.locator('section[aria-label="Convite da Jornada"]');
async function conferirJornada(r, dias = r.caderno.diasDeUso.size) {
  await r.ir('inicio');
  r.conferir('Dados: dias de uso da Jornada', ((await r.dados()).settings.activeDays || []).length, dias);
  r.conferir('Início: convite da Jornada à vista', (await convite(r).count()) > 0, dias >= 14);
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
      ['captura do hábito', async (r) => { await r.ir('nucleo/rituais'); await r.captura('habitos'); }],
      ['captura da agenda', async (r) => { await r.ir('agenda'); await r.captura('agenda'); }],
      ['captura do diário', async (r) => { await r.ir('diario'); await r.captura('diario'); }],
    ],
  },

  // ---------- parte 2: dias 8 a 14 (+ dia 15 para ver a Jornada abrir) ----------
  {
    n: 8, titulo: 'Segunda cedo: sino com dentista, revisão e backup; hábito pelo sino', hora: '07:50',
    passos: [
      ['sino de manhã', (r) => conferirSino(r, { tem: ['Dentista', 'Hora da revisão semanal', 'Beber 2 litros de água', 'backup'], naoTem: ['Aluguel', 'Logo da padaria'], captura: 'sino-manha' })],
      ['dentista com "Me lembrar" gravado', async (r) => {
        const e = (await r.dados()).events.find((x) => x.title === 'Dentista');
        r.anotar('Dentista gravado: ' + JSON.stringify({ data: e?.date, hora: e?.time, lembrar: e?.remind ?? e?.reminder ?? null }));
        r.conferir('Dados: Dentista com "Me lembrar" ligado', !!(e?.remind ?? e?.reminder), true);
      }],
      ['marcar o hábito pelo sino ("Fiz")', (r) => habitoPeloSino(r, 'Beber 2 litros de água')],
      ['humor do dia (Bem)', (r) => humor(r, 'Bem')],
      ['às 11h: dentista e hábito saem do sino', async (r) => { await r.hora('11:00'); await conferirSino(r, { naoTem: ['Dentista', 'Beber 2 litros de água'] }); }],
      ['captura do Início', (r) => r.captura('inicio')],
    ],
  },
  {
    n: 9, titulo: 'Dia de fechar o cartão: Uber no cartão (vai para fevereiro), fatura no sino', hora: '08:10',
    passos: [
      ['sino: fatura do cartão aparece', (r) => conferirSino(r, { tem: ['236,40'], captura: 'sino-fatura' })],
      ['a conta fixa do aluguel se repete em fevereiro', async (r) => { r.caderno.despesas.push({ desc: 'Aluguel', valor: 180000, mes: '2027-02', paga: false }); }],
      ['despesa: Uber no cartão no dia do fechamento', (r) => despesa(r, { valor: 3200, metodo: 'Cartão de crédito', cartao: 'Cartão Roxo', data: D(9), desc: 'Uber', cat: 'Transporte', mes: '2027-02' })],
      ['marcar o hábito', (r) => marcarHabito(r, 'Beber 2 litros de água')],
      ['conferir Finanças (jan e fev)', (r) => conferirFinancas(r, ['2027-01', '2027-02'])],
    ],
  },
  {
    n: 10, titulo: 'Quarta à noite: tarefa com prazo, restaurante, esquece o hábito', hora: '21:00',
    passos: [
      ['tarefa: Renovar a CNH até sexta', (r) => tarefa(r, 'Renovar a CNH', D(12))],
      ['despesa: restaurante no Pix', (r) => despesa(r, { valor: 6490, metodo: 'Pix', data: D(10), desc: 'Restaurante', cat: 'Alimentação', paga: true })],
      ['sino à noite (tarefa e toques)', (r) => conferirSino(r, { tem: ['Renovar a CNH', 'Beber 2 litros de água'], captura: 'sino-noite' })],
      ['às 21h40: toque do Diário', async (r) => { await r.hora('21:40'); await conferirSino(r, {}); }],
    ],
  },
  {
    n: 11, titulo: 'Quinta no almoço: diário, guarda dinheiro, volta ao hábito', hora: '12:30',
    passos: [
      ['diário: semana corrida', (r) => diario(r, 'Semana corrida', 'Ontem esqueci da água. Hoje volto.')],
      ['guardar R$ 150 na Viagem', (r) => guardar(r, 'Viagem', 15000)],
      ['marcar o hábito', (r) => marcarHabito(r, 'Beber 2 litros de água')],
      ['conferir caixinhas', (r) => conferirCaixinhas(r)],
      ['conferir dados gravados', (r) => conferirDados(r)],
      ['captura do hábito (sequência recomeça)', async (r) => { await r.ir('nucleo/rituais'); await r.captura('habitos'); }],
    ],
  },
  {
    n: 12, titulo: 'Sexta: conclui a tarefa pelo sino e faz o primeiro backup', hora: '18:00',
    passos: [
      ['sino: tarefa de hoje', (r) => conferirSino(r, { tem: ['Renovar a CNH'] })],
      ['concluir a tarefa pelo sino ("Feita")', async (r) => { await acaoNoSino(r, 'Renovar a CNH', 'Feita'); await conferirTarefa(r, 'Renovar a CNH', true); }],
      ['exportar backup', (r) => exportarBackup(r)],
      ['sino sem o aviso de backup', (r) => conferirSino(r, { naoTem: ['backup', 'Renovar a CNH'] })],
      ['marcar o hábito pelo sino ("Fiz")', (r) => habitoPeloSino(r, 'Beber 2 litros de água')],
    ],
  },
  {
    n: 13, titulo: 'Sábado: celular novo com o backup; apaga tudo por engano e desfaz', hora: '10:00',
    passos: [
      ['celular novo: importar o backup', (r) => celularNovo(r)],
      ['apagar tudo por engano e desfazer', (r) => apagarEDesfazer(r)],
      ['lista: marcar café e leite', (r) => marcarItemLista(r, 'Mercado da semana', [['café', 1890, '500 g'], ['leite']])],
      ['marcar o hábito', (r) => marcarHabito(r, 'Beber 2 litros de água')],
      ['conferir Finanças (jan e fev)', (r) => conferirFinancas(r, ['2027-01', '2027-02'])],
      ['conferir dados gravados', (r) => conferirDados(r)],
    ],
  },
  {
    n: 14, titulo: 'Domingo, dia 14: freela caiu, paga a fatura pelo sino, balanço e Jornada', hora: '20:00',
    passos: [
      ['sino do domingo', (r) => conferirSino(r, { tem: ['Logo da padaria caiu?', 'Hora da revisão semanal', '236,40'], captura: 'sino-domingo' })],
      ['freela caiu: "Sim" no sino', async (r) => {
        await acaoNoSino(r, 'Logo da padaria caiu?', 'Sim');
        r.caderno.receitas.find((x) => x.desc === 'Logo da padaria').entrou = true;
      }],
      ['pagar a fatura pelo sino ("Paguei")', async (r) => {
        await acaoNoSino(r, '236,40', 'Paguei');
        const s = r.folha();
        if (await r.p.locator('.sheet').count()) { r.anotar('"Paguei" abriu uma janela: ' + (await s.innerText()).slice(0, 120).replace(/\n/g, ' / ')); await s.getByRole('button', { name: /^(Confirmar|Paguei|Pagar|Salvar)/ }).last().click(); await r.p.waitForTimeout(500); }
        r.caderno.despesas.find((x) => x.desc === 'Mercado').paga = true;
        await conferirFaturaPaga(r, 'Cartão Roxo', '2027-01');
      }],
      ['marcar o hábito', (r) => marcarHabito(r, 'Beber 2 litros de água')],
      ['conferir Finanças (jan e fev)', (r) => conferirFinancas(r, ['2027-01', '2027-02'])],
      ['conferir caixinhas', (r) => conferirCaixinhas(r)],
      ['conferir dados gravados', (r) => conferirDados(r)],
      ['Jornada: dias de uso (13, por causa do dia esquecido)', (r) => conferirJornada(r)],
      ['captura do Início', (r) => r.captura('inicio')],
      ['captura da Jornada', async (r) => { await r.ir('jornada'); await r.captura('jornada'); }],
      ['captura do hábito', async (r) => { await r.ir('nucleo/rituais'); await r.captura('habitos'); }],
    ],
  },
  {
    n: 15, titulo: 'Extra: segunda, 14º dia de uso, a Jornada desbloqueia', hora: '08:00',
    passos: [
      ['só abrir o app: ainda 13 de 14', async (r) => {
        await conferirJornada(r, 13);
        r.caderno.diasDeUso.delete(r.iso(r.n)); // abrir não conta: o dia só conta ao registrar algo
      }],
      ['marcar o hábito (registra algo)', async (r) => { await marcarHabito(r, 'Beber 2 litros de água'); r.caderno.diasDeUso.add(r.iso(r.n)); }],
      ['Início: convite da Jornada', async (r) => {
        await conferirJornada(r);
        await r.p.waitForTimeout(800);
        await r.captura('inicio');
      }],
      ['aceitar o convite abre a Jornada', async (r) => {
        await convite(r).getByRole('button', { name: 'Quero a Jornada' }).click();
        await r.p.waitForTimeout(1500);
        r.conferir('Convite leva à Jornada', new URL(r.p.url()).hash.startsWith('#/jornada'), true);
        const s = (await r.dados()).settings;
        r.conferir('Dados: Jornada ligada e fora de Guardados', s.journeyChoice === 'quero' && !s.hiddenModules.includes('jornada'), true); await r.captura('jornada');
        r.anotar('Jornada: ' + (await r.p.locator('main').innerText()).slice(0, 200).replace(/\n/g, ' / '));
        await r.ir('inicio');
        r.conferir('Início: convite some depois de aceito', await convite(r).count(), 0);
      }],
      ['dados: Jornada desbloqueada hoje', async (r) => r.conferir('Dados: Jornada desbloqueada em', (await r.dados()).settings.journeyUnlockedAt, r.iso(r.n))],
    ],
  },
];

module.exports = { PESSOA, DIAS };
