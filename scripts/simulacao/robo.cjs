// C24: robô que usa o app como uma pessoa fictícia, dia a dia, no celular (Pixel 7, pt-BR).
// Uso: npm run build && node scripts/simulacao/robo.cjs [ultimoDia]   (padrão: 7)
// Ele sobe o `vite preview`, roda os dias da rotina (scripts/simulacao/rotina.cjs) e grava
// em scripts/simulacao/saida/: relatorio.json, log.txt e capturas (dia-NN-*.jpg).
// Só testa e anota: não muda nada no código do app.
const { chromium, devices } = require('playwright');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { PESSOA, DIAS } = require('./rotina.cjs');

const RAIZ = path.resolve(__dirname, '../..');
const SAIDA = path.join(__dirname, 'saida');
const PORTA = 4179;
const BASE = `http://localhost:${PORTA}/`;
const ULTIMO = Number(process.argv[2] || 7);
// --de N: começa no dia N, com os dados e o caderno guardados ao fim do dia N-1 (saida/estados/).
const DE = Number((process.argv.find((a) => a.startsWith('--de=')) || '--de=1').slice(5));
const ESTADOS = path.join(__dirname, 'estados');

// ---------- dinheiro e datas ----------
const reais = (c) => 'R$ ' + (c / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const lerReais = (s) => (s == null ? null : Math.round(Number(String(s).replace(/[^\d,-]/g, '').replace(',', '.')) * 100));
/** Data do dia N da simulação (dia 1 = PESSOA.inicio), no fuso de São Paulo. */
const dataDoDia = (n, hora = '09:00') => {
  const d = new Date(PESSOA.inicio + 'T12:00:00-03:00');
  d.setUTCDate(d.getUTCDate() + n - 1);
  return new Date(d.toISOString().slice(0, 10) + `T${hora}:00-03:00`);
};
const iso = (n) => dataDoDia(n).toISOString().slice(0, 10);

// ---------- caderno: o que a pessoa espera ver (conferido contra o app) ----------
const caderno = { despesas: [], receitas: [], caixinhas: {}, habitos: {}, diasDeUso: new Set(), extras: {} };
const mesDe = (data) => data.slice(0, 7);
function esperadoDespesas(mes) {
  const xs = caderno.despesas.filter((d) => !d.apagada && d.mes === mes);
  const total = xs.reduce((n, d) => n + d.valor, 0);
  const pago = xs.filter((d) => d.paga).reduce((n, d) => n + d.valor, 0);
  return { total, pago, aberto: total - pago };
}
function esperadoReceitas(mes) {
  const xs = caderno.receitas.filter((r) => mesDe(r.data) === mes);
  const total = xs.reduce((n, r) => n + r.valor, 0);
  const entrou = xs.filter((r) => r.entrou).reduce((n, r) => n + r.valor, 0);
  return { total, entrou, aReceber: total - entrou };
}

// ---------- registro ----------
const rel = { pessoa: PESSOA, inicio: new Date().toISOString(), dias: [] };
let diaAtual = null;
const linhas = [];
const log = (s) => { linhas.push(s); console.log(s); };

async function main() {
  fs.rmSync(SAIDA, { recursive: true, force: true });
  fs.mkdirSync(path.join(SAIDA, 'capturas'), { recursive: true });
  fs.mkdirSync(ESTADOS, { recursive: true });
  let estado;
  if (DE > 1) {
    const arq = path.join(ESTADOS, `dia-${String(DE - 1).padStart(2, '0')}`);
    estado = JSON.parse(fs.readFileSync(arq + '-aparelho.json', 'utf8'));
    const c = JSON.parse(fs.readFileSync(arq + '-caderno.json', 'utf8'));
    Object.assign(caderno, c, { diasDeUso: new Set(c.diasDeUso) });
    log(`(começando no dia ${DE} com os dados do fim do dia ${DE - 1})`);
  }
  if (!fs.existsSync(path.join(RAIZ, 'dist/index.html'))) throw new Error('Rode antes: npm run build');
  const preview = spawn('npx', ['vite', 'preview', '--port', String(PORTA), '--strictPort'], { cwd: RAIZ, stdio: 'ignore' });
  try {
    await esperarServidor();
    const browser = await chromium.launch();
    const ctx = await browser.newContext({ ...devices['Pixel 7'], locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', storageState: estado });
    ctx.setDefaultTimeout(8000); // botão que mudou de nome falha logo, sem travar o dia
    for (const dia of DIAS.filter((d) => d.n >= DE && d.n <= ULTIMO)) {
      await rodarDia(ctx, dia);
    }
    await browser.close();
  } finally {
    preview.kill();
  }
  rel.fim = new Date().toISOString();
  fs.writeFileSync(path.join(SAIDA, 'relatorio.json'), JSON.stringify(rel, null, 2));
  fs.writeFileSync(path.join(SAIDA, 'log.txt'), linhas.join('\n') + '\n');
  const falhas = rel.dias.flatMap((d) => d.conferencias.filter((c) => !c.ok)).length;
  const erros = rel.dias.flatMap((d) => d.passos.filter((p) => !p.ok)).length;
  const consoleN = rel.dias.reduce((n, d) => n + d.console.length, 0);
  log(`\nFIM: ${rel.dias.length} dias · ${falhas} conta(s) que não bateram · ${erros} passo(s) que falharam · ${consoleN} erro(s) no console`);
}

/** Guarda os dados do aparelho e o caderno ao fim do dia, para recomeçar dali com --de. */
async function guardarEstado(ctx, n) {
  const arq = path.join(ESTADOS, `dia-${String(n).padStart(2, '0')}`);
  // Chamado com a página do dia ainda aberta (com o relógio do dia), para ler o IndexedDB.
  fs.writeFileSync(arq + '-aparelho.json', JSON.stringify(await ctx.storageState({ indexedDB: true })));
  fs.writeFileSync(arq + '-caderno.json', JSON.stringify({ ...caderno, diasDeUso: [...caderno.diasDeUso] }));
}

async function esperarServidor() {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(BASE)).ok) return; } catch { /* ainda subindo */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('vite preview não subiu');
}

// ---------- um dia ----------
async function rodarDia(ctx, dia) {
  diaAtual = { n: dia.n, data: iso(dia.n), titulo: dia.titulo, passos: [], conferencias: [], console: [], capturas: [] };
  rel.dias.push(diaAtual);
  log(`\n=== Dia ${dia.n} (${diaAtual.data}) · ${dia.titulo}`);
  if (dia.esquecer) {
    log('  (a pessoa esqueceu do app hoje: nada aberto)');
    const ant = path.join(ESTADOS, `dia-${String(dia.n - 1).padStart(2, '0')}-aparelho.json`);
    if (fs.existsSync(ant)) fs.copyFileSync(ant, path.join(ESTADOS, `dia-${String(dia.n).padStart(2, '0')}-aparelho.json`));
    fs.writeFileSync(path.join(ESTADOS, `dia-${String(dia.n).padStart(2, '0')}-caderno.json`), JSON.stringify({ ...caderno, diasDeUso: [...caderno.diasDeUso] }));
    return;
  }
  const p = await prepararPagina(ctx, dia.n, dia.hora || '08:30');
  const r = robo(p, dia.n);
  // O app não usa mais a janela do navegador (C26): se aparecer uma, é defeito.
  p.on('dialog', async (dlg) => { registrarConsole('JANELA DO NAVEGADOR: ' + dlg.message()); await dlg.dismiss(); });
  await p.goto(BASE + '#/inicio');
  await p.waitForTimeout(1200);
  caderno.diasDeUso.add(diaAtual.data);
  for (const [nome, fn] of dia.passos) await r.passo(nome, () => fn(r, caderno));
  await guardarEstado(ctx, dia.n);
  await p.close();
}

/** Abre uma página com o relógio do dia N e anota os erros do console. */
async function prepararPagina(ctx, n, hora) {
  const p = await ctx.newPage();
  // Relógio do dia: só a data/hora (Date) muda; os timers e animações seguem normais.
  // A hora mudada no meio do dia (r.hora) fica guardada na aba e vale também depois de trocar de tela.
  await p.addInitScript((t) => {
    const R = Date;
    let off = t - R.now();
    try { const x = sessionStorage.getItem('__simHora'); if (x) off = Number(x) - R.now(); } catch { /* página vazia */ }
    class D extends R {
      constructor(...a) { if (a.length === 0) super(R.now() + off); else super(...a); }
      static now() { return R.now() + off; }
    }
    window.Date = D;
    window.__simHora = (x) => { off = x - R.now(); try { sessionStorage.setItem('__simHora', String(x)); } catch { /* sem aba */ } };
  }, dataDoDia(n, hora).getTime());
  p.on('console', (m) => { if (m.type() === 'error') registrarConsole(m.text()); });
  p.on('pageerror', (e) => registrarConsole('ERRO DE PÁGINA: ' + e.message));
  return p;
}

function registrarConsole(txt) {
  if (!diaAtual) return;
  if (diaAtual.console.includes(txt)) return;
  diaAtual.console.push(txt);
  log('  [console] ' + txt.slice(0, 200));
}

// ---------- ações da pessoa no app ----------
function robo(p, n) {
  const folha = () => p.locator('.sheet').last();
  const r = {
    p, n, folha, reais, lerReais, iso, mesDe, esperadoDespesas, esperadoReceitas, caderno, saida: SAIDA, base: BASE,
    /** Anota algo que a pessoa viu (vai para o log e o relatório, sem ser conta). */
    anotar(txt) {
      diaAtual.notas = diaAtual.notas || [];
      diaAtual.notas.push(txt);
      log('  · ' + txt);
    },
    /** Outro celular (aparelho vazio), com o mesmo relógio do dia. Feche com .close(). */
    async outroCelular(hora) {
      const c = await p.context().browser().newContext({ ...devices['Pixel 7'], locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' });
      const p2 = await prepararPagina(c, n, hora || '10:00');
      p2.on('dialog', async (dlg) => { registrarConsole('JANELA DO NAVEGADOR (outro celular): ' + dlg.message()); await dlg.dismiss(); });
      return { p: p2, close: () => c.close() };
    },
    async passo(nome, fn) {
      try {
        await fn();
        diaAtual.passos.push({ nome, ok: true });
        log('  ✓ ' + nome);
      } catch (e) {
        const msg = String(e.message || e).split('\n')[0].slice(0, 300);
        diaAtual.passos.push({ nome, ok: false, erro: msg });
        log('  ✗ ' + nome + ' → ' + msg);
        await r.captura('falha-' + nome).catch(() => {});
        // Fecha janelas abertas para o próximo passo começar limpo.
        await p.goto(BASE + '#/inicio').catch(() => {});
        await p.waitForTimeout(600);
      }
    },
    /** Confere um número do app contra o caderno. */
    conferir(oque, obtido, esperado) {
      const ok = obtido === esperado;
      const fmt = (v) => (typeof v === 'number' && Number.isInteger(v) && oque.includes('R$') ? reais(v) : String(v));
      diaAtual.conferencias.push({ oque, ok, obtido: fmt(obtido), esperado: fmt(esperado) });
      log(`  ${ok ? '=' : '≠'} ${oque}: app ${fmt(obtido)} · esperado ${fmt(esperado)}`);
      return ok;
    },
    async captura(nome) {
      const arq = `dia-${String(n).padStart(2, '0')}-${nome.replace(/[^\w-]+/g, '-').toLowerCase().slice(0, 40)}.jpg`;
      await p.screenshot({ path: path.join(SAIDA, 'capturas', arq), type: 'jpeg', quality: 55, scale: 'css' });
      diaAtual.capturas.push(arq);
    },
    async ir(rota) {
      await p.goto(BASE + '#/' + rota);
      await p.waitForTimeout(700);
    },
    /** Avança o relógio no mesmo dia. Recarrega a página, como quem volta ao app horas depois. */
    async hora(hhmm) {
      await p.evaluate((t) => window.__simHora(t), dataDoDia(n, hhmm).getTime());
      await p.reload();
      await p.waitForTimeout(1000);
    },
    /** Toca no + da barra de baixo e escolhe um item do menu. */
    async mais(item) {
      await p.locator('button.tb-plus').click();
      await p.waitForTimeout(350);
      if (item) {
        await p.getByText(item, { exact: true }).last().click();
        await p.waitForTimeout(450);
      }
    },
    /** Responde "sim" à confirmação do app (C26) e anota a pergunta. */
    async confirmar(pg = p) {
      const sim = pg.locator('[data-confirm="sim"]');
      await sim.waitFor({ timeout: 5000 });
      const txt = (await pg.locator('.sheet').last().locator('h2').innerText()).trim();
      diaAtual.dialogos = diaAtual.dialogos || [];
      diaAtual.dialogos.push(txt);
      log('  [confirmação] ' + txt);
      await sim.click();
      await sim.waitFor({ state: 'detached', timeout: 5000 });
    },
    async tocar(texto, onde) {
      await (onde || folha()).getByText(texto, { exact: true }).first().click();
      await p.waitForTimeout(250);
    },
    /** Campo de dinheiro: toca, apaga e digita os centavos, como no teclado do celular. */
    async dinheiro(campo, centavos) {
      // Como no celular: toca, apaga o que havia com ⌫ e digita os centavos.
      await campo.tap();
      await p.waitForTimeout(150);
      for (let i = 0; i < 14; i++) await p.keyboard.press('Backspace');
      await p.keyboard.type(String(centavos), { delay: 30 });
      const v = lerReais(await campo.inputValue());
      if (v !== centavos) throw new Error(`campo de valor mostrou ${reais(v)} em vez de ${reais(centavos)}`);
    },
    async aviso() {
      const t = await p.locator('.toast, .notify, [role=status]').allInnerTexts().catch(() => []);
      return t.join(' | ');
    },
    /** Lê os dados gravados no aparelho (IndexedDB, uma chave "parte:<nome>" por parte; ver src/dados.ts). */
    async dados(pg = p) {
      return pg.evaluate(() => new Promise((ok, erro) => {
        const req = indexedDB.open('central-pessoal');
        req.onsuccess = () => {
          const tx = req.result.transaction('kv');
          const faixa = IDBKeyRange.bound('parte:', 'parte:\uffff');
          const chaves = tx.objectStore('kv').getAllKeys(faixa);
          const valores = tx.objectStore('kv').getAll(faixa);
          tx.onerror = () => erro(tx.error);
          tx.oncomplete = () => {
            const d = { stamps: {} };
            chaves.result.forEach((c, i) => {
              const nome = c.slice('parte:'.length);
              if (nome.startsWith('stamps/')) Object.assign(d.stamps, valores.result[i]);
              else d[nome] = valores.result[i];
            });
            ok(d);
          };
        };
        req.onerror = () => erro(req.error);
      }));
    },
    /** Resumo de Finanças › Despesas do mês na tela. */
    async resumoDespesas() {
      const t = await p.locator('section[aria-label="Resumo do mês"]').first().innerText();
      return {
        total: lerReais(t.match(/Total do mês\s*R\$\s*([\d.,]+)/)?.[1]),
        pago: lerReais(t.match(/Já pago\s*R\$\s*([\d.,]+)/)?.[1]),
        aberto: lerReais(t.match(/Em aberto[\s\S]*?R\$\s*([\d.,]+)/)?.[1]),
      };
    },
    async mesNaTela() {
      return (await p.locator('main').getByRole('button', { name: /de 20\d\d$/ }).first().innerText()).trim();
    },
    async conferirDespesas(mes, rotulo) {
      const tela = await r.resumoDespesas();
      const esp = esperadoDespesas(mes);
      r.conferir(`Despesas ${rotulo}: total do mês (R$)`, tela.total, esp.total);
      r.conferir(`Despesas ${rotulo}: já pago (R$)`, tela.pago, esp.pago);
      r.conferir(`Despesas ${rotulo}: em aberto (R$)`, tela.aberto, esp.aberto);
    },
    async conferirReceitas(mes, rotulo) {
      const t = await p.locator('main').innerText();
      const esp = esperadoReceitas(mes);
      r.conferir(`Receitas ${rotulo}: previsto (R$)`, lerReais(t.match(/Previsto no mês\s*R\$\s*([\d.,]+)/)?.[1]), esp.total);
      r.conferir(`Receitas ${rotulo}: já entrou (R$)`, lerReais(t.match(/Já entrou\s*R\$\s*([\d.,]+)/)?.[1]), esp.entrou);
      r.conferir(`Receitas ${rotulo}: a receber (R$)`, lerReais(t.match(/A receber\s*R\$\s*([\d.,]+)/)?.[1]), esp.aReceber);
    },
  };
  return r;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
