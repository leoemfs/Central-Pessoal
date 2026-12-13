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
  if (!fs.existsSync(path.join(RAIZ, 'dist/index.html'))) throw new Error('Rode antes: npm run build');
  const preview = spawn('npx', ['vite', 'preview', '--port', String(PORTA), '--strictPort'], { cwd: RAIZ, stdio: 'ignore' });
  try {
    await esperarServidor();
    const browser = await chromium.launch();
    const ctx = await browser.newContext({ ...devices['Pixel 7'], locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' });
    for (const dia of DIAS.filter((d) => d.n <= ULTIMO)) await rodarDia(ctx, dia);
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
    return;
  }
  const p = await ctx.newPage();
  // Relógio do dia: só a data/hora (Date) muda; os timers e animações seguem normais.
  await p.addInitScript((t) => {
    const R = Date;
    let off = t - R.now();
    class D extends R {
      constructor(...a) { if (a.length === 0) super(R.now() + off); else super(...a); }
      static now() { return R.now() + off; }
    }
    window.Date = D;
    window.__simHora = (x) => { off = x - R.now(); };
  }, dataDoDia(dia.n, dia.hora || '08:30').getTime());
  p.on('console', (m) => { if (m.type() === 'error') registrarConsole(m.text()); });
  p.on('pageerror', (e) => registrarConsole('ERRO DE PÁGINA: ' + e.message));
  const r = robo(p, dia.n);
  // Confirmações padrão do navegador (confirm): anota o texto e aceita só quando o passo pede.
  p.on('dialog', async (dlg) => {
    diaAtual.dialogos = diaAtual.dialogos || [];
    diaAtual.dialogos.push(dlg.message());
    log('  [confirmação do navegador] ' + dlg.message());
    if (r.aceitarConfirmacao) await dlg.accept(); else await dlg.dismiss();
  });
  await p.goto(BASE + '#/inicio');
  await p.waitForTimeout(1200);
  caderno.diasDeUso.add(diaAtual.data);
  for (const [nome, fn] of dia.passos) await r.passo(nome, () => fn(r, caderno));
  await p.close();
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
    p, n, folha, reais, lerReais, iso, mesDe, esperadoDespesas, esperadoReceitas, caderno,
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
    async hora(hhmm) {
      await p.evaluate((t) => window.__simHora(t), dataDoDia(n, hhmm).getTime());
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
    /** Lê os dados gravados no aparelho (IndexedDB, chave "data"). */
    async dados() {
      return p.evaluate(() => new Promise((ok, erro) => {
        const req = indexedDB.open('central-pessoal');
        req.onsuccess = () => {
          const g = req.result.transaction('kv').objectStore('kv').get('data');
          g.onsuccess = () => ok(g.result);
          g.onerror = () => erro(g.error);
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
