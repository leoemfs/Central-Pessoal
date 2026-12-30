import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';

/**
 * Histórico de mentira, com a demora do Chrome: `back()` escolhe o destino na hora do pedido, mas só chega depois
 * (e avisa com `popstate`). Uma entrada criada no meio do caminho fica para trás e se perde.
 */
const LATE = 15;
let entries: unknown[] = [];
let at = 0;
const pops: (() => void)[] = [];
const fake = {
  get state() {
    return entries[at];
  },
  pushState(s: unknown) {
    entries = [...entries.slice(0, at + 1), s];
    at++;
  },
  back() {
    const to = at - 1;
    setTimeout(() => {
      at = to;
      pops.forEach((f) => f());
    }, LATE);
  },
};
Object.assign(globalThis, { history: fake, window: { addEventListener: (_: string, f: () => void) => pops.push(f) } });
const { afterClose, closeOverlay, openOverlay, popWasOverlay, releaseOverlays, swapEntries } = await import('./voltarJanelas.ts');

const wait = (ms = 60) => new Promise((r) => setTimeout(r, ms));
const INICIO = { nav: 'cp', d: 0 };
const TELA = { nav: 'cp', d: 1 };
/** Uma janela de verdade: fechar (de qualquer jeito) tira ela da lista. */
function janela() {
  const j = { aberta: true, fecha: () => {} };
  const o = openOverlay(() => j.fecha());
  j.fecha = () => {
    if (!j.aberta) return;
    j.aberta = false;
    closeOverlay(o);
  };
  return j;
}

beforeEach(() => {
  entries = [INICIO, TELA];
  at = 1;
});

test('C46: janela aberta pelo + fecha com um voltar só, sem sair da tela', async () => {
  const menu = janela();
  menu.fecha();
  const form = janela();
  await wait();
  assert.equal(entries.length, 3);
  assert.equal(at, 2);
  fake.back();
  await wait();
  assert.equal(form.aberta, false);
  assert.equal(popWasOverlay(), true);
  assert.equal(fake.state, TELA);
});

test('C46: fechada pelo X, a janela aberta pelo + também devolve o histórico', async () => {
  janela().fecha();
  const form = janela();
  await wait();
  form.fecha();
  await wait();
  assert.equal(fake.state, TELA);
});

test('C46: janela que abre e fecha antes de o voltar chegar não deixa nada para trás', async () => {
  janela().fecha();
  janela().fecha();
  await wait();
  assert.equal(fake.state, TELA);
  assert.equal(at, 1);
});

test('duas janelas esperando entram na ordem, de baixo para cima', async () => {
  janela().fecha();
  const baixo = janela();
  await wait(8);
  const cima = janela();
  await wait();
  assert.equal(at, 3);
  fake.back();
  await wait();
  assert.deepEqual([baixo.aberta, cima.aberta], [true, false]);
  baixo.fecha();
  await wait();
  assert.equal(fake.state, TELA);
});

test('sem voltar a caminho, a janela entra no histórico na hora', async () => {
  const j = janela();
  assert.equal(at, 2);
  j.fecha();
  await wait();
  assert.equal(fake.state, TELA);
});

test('trocar uma janela por outra não gasta entrada nova', async () => {
  const a = janela();
  let b = a;
  swapEntries(() => {
    a.fecha();
    b = janela();
  });
  assert.equal(entries.length, 3);
  b.fecha();
  await wait();
  assert.equal(fake.state, TELA);
});

test('ao trocar de tela, só conta a janela que já está no histórico', async () => {
  janela().fecha();
  const form = janela();
  assert.equal(releaseOverlays(), 0);
  form.fecha();
  await wait();
  assert.equal(at, 1);
});

test('afterClose espera o voltar da janela que fechou', async () => {
  const j = janela();
  j.fecha();
  const visto = await new Promise((r) => afterClose(() => r(fake.state)));
  assert.equal(visto, TELA);
});
