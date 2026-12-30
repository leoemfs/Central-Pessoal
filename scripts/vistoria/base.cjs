// Peças comuns do robô da vistoria: aparelhos, dados fictícios, relógio parado e abrir uma tela.
const { chromium, webkit, devices } = require('playwright');
const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.resolve(__dirname, '../..');
const SAIDA = process.env.VISTORIA_SAIDA || path.join(__dirname, 'saida');
const PORTA = Number(process.env.VISTORIA_PORTA || 4185);
const BASE = `http://localhost:${PORTA}/`;
const MEDIR = fs.readFileSync(path.join(__dirname, 'medir.js'), 'utf8');
const AGORA = '2026-12-30T10:30:00-03:00';
const tela = (width, height) => ({ viewport: { width, height }, screen: { width, height } });
const toque = { hasTouch: true, isMobile: true };
/** iPhone no motor do Safari (WEBKIT = caminho do pw_run.sh; sem ele, o motor do Chrome com tamanho de iPhone). */
const APARELHOS = {
  iphone: { motor: process.env.WEBKIT ? 'webkit' : 'chromium', ctx: { ...devices['iPhone SE (3rd gen)'], ...tela(375, 667) } },
  iphonegrande: { motor: process.env.WEBKIT ? 'webkit' : 'chromium', ctx: { ...devices['iPhone 15 Pro Max'] } },
  android: { motor: 'chromium', ctx: { ...devices['Pixel 7'] } },
  androidpequeno: { motor: 'chromium', ctx: { ...devices['Galaxy S9+'], ...tela(360, 740) } },
  tabletpe: { motor: 'chromium', ctx: { ...toque, ...tela(820, 1180) } },
  tabletdeitado: { motor: 'chromium', ctx: { ...toque, ...tela(1180, 820) } },
  pc: { motor: 'chromium', ctx: tela(1280, 800) },
  pcgrande: { motor: 'chromium', ctx: tela(1440, 900) },
};
const CELULAR = new Set(['iphone', 'iphonegrande', 'android', 'androidpequeno']);

const dados = (vidro) => execFileSync('node', ['--no-warnings', '--experimental-strip-types', path.join(__dirname, 'dados.ts'), ...(vidro ? ['--vidro'] : [])], { maxBuffer: 1 << 26 }).toString();

async function servidor() {
  try { if ((await fetch(BASE)).ok) return () => {}; } catch { /* sobe um */ }
  const p = spawn('npx', ['vite', 'preview', '--port', String(PORTA), '--strictPort'], { cwd: RAIZ, stdio: 'ignore', detached: true });
  for (let i = 0; i < 80; i++) { try { if ((await fetch(BASE)).ok) return () => { try { process.kill(-p.pid); } catch { /* já saiu */ } }; } catch { /* subindo */ } await new Promise((r) => setTimeout(r, 250)); }
  throw new Error('vite preview não subiu');
}

const abrirNavegador = (nome) => APARELHOS[nome].motor === 'webkit' ? webkit.launch({ executablePath: process.env.WEBKIT }) : chromium.launch();

/** Uma página pronta: relógio parado no dia da vistoria, sem animação e com as medidas à mão. */
async function pagina(browser, nome, json) {
  const ctx = await browser.newContext({ ...APARELHOS[nome].ctx, deviceScaleFactor: 1, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', reducedMotion: 'reduce', colorScheme: 'dark', serviceWorkers: 'block' });
  ctx.setDefaultTimeout(6000);
  await ctx.addInitScript((t) => { const R = Date; const off = t - R.now(); class D extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } } window.Date = D; }, new Date(AGORA).getTime());
  await ctx.addInitScript(MEDIR);
  await ctx.route((u) => !String(u).startsWith(BASE) && !/^(data|blob):/.test(String(u)), (r) => r.abort());
  const p = await ctx.newPage();
  p.erros = [];
  p.on('pageerror', (e) => p.erros.push(String(e.message).slice(0, 200)));
  p.on('dialog', async (d) => { p.erros.push('JANELA DO NAVEGADOR: ' + d.message()); await d.dismiss().catch(() => {}); });
  ctx.on('page', (n) => { if (n !== p) n.close().catch(() => {}); });
  await ctx.route(BASE + '__vazio', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>x</title>' }));
  p.json = json;
  return p;
}

/** Dados novos e a tela pedida, do zero. */
async function abrir(p, rota) {
  await p.goto(BASE + '__vazio');
  await p.evaluate((json) => new Promise((ok, no) => {
    sessionStorage.clear(); localStorage.clear();
    const r = indexedDB.open('central-pessoal', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onerror = () => no(r.error);
    r.onsuccess = () => { const db = r.result; const tx = db.transaction('kv', 'readwrite'); const s = tx.objectStore('kv'); s.clear(); s.put(JSON.parse(json), 'data'); tx.oncomplete = () => { db.close(); ok(); }; tx.onerror = () => no(tx.error); };
  }), p.json);
  await p.goto(BASE + '#/' + rota);
  await p.waitForFunction(() => document.querySelector('main.main')?.innerText.trim().length > 0 || document.querySelector('.fullscreen, .sheet'), null, { timeout: 15000 });
  await calmo(p, 350);
}

/** Espera a tela parar de mudar. */
async function calmo(p, min = 150) {
  await p.waitForTimeout(min);
  // janela abrindo ainda está no meio do caminho: espera as animações que têm fim
  await p.waitForFunction(() => !document.getAnimations().some((a) => a.playState === 'running' && a.effect?.getComputedTiming().endTime !== Infinity), null, { timeout: 1500, polling: 60 }).catch(() => {});
  let a = ''; for (let i = 0; i < 8; i++) { const b = await p.evaluate(() => document.body.innerHTML.length + '|' + location.hash); if (a === b) return; a = b; await p.waitForTimeout(90); }
}

module.exports = { RAIZ, SAIDA, BASE, APARELHOS, CELULAR, dados, servidor, abrirNavegador, pagina, abrir, calmo };
