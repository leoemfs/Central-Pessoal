import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const ler = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');

/** Roda o public/sw.js de verdade, com caixas de mentira, até o `activate`. Devolve as que sobraram. */
async function sobram(caixas: string[]): Promise<string[]> {
  const guardadas = new Set(caixas);
  const ouvintes: Record<string, (e: { waitUntil: (p: Promise<unknown>) => void }) => void> = {};
  let fim: Promise<unknown> = Promise.resolve();
  runInNewContext(ler('../public/sw.js'), {
    self: { addEventListener: (nome: string, f: (typeof ouvintes)[string]) => { ouvintes[nome] = f; }, clients: { claim: async () => undefined } },
    caches: { keys: async () => [...guardadas], delete: async (k: string) => guardadas.delete(k) },
  });
  ouvintes.activate({ waitUntil: (p) => { fim = p; } });
  await fim;
  return [...guardadas];
}

test('C42: ao atualizar, apaga só as caixas antigas do MyKhaos', async () => {
  const atual = /const CACHE = '([^']+)'/.exec(ler('../public/sw.js'))![1];
  assert.deepEqual(await sobram(['central-pessoal-v1', 'outro-app-v3', atual]), ['outro-app-v3', atual]);
});

test('a caixa do src/offline.ts é a mesma do public/sw.js', () => {
  const nome = (f: string) => /const CACHE = '([^']+)'/.exec(ler(f))![1];
  assert.equal(nome('./offline.ts'), nome('../public/sw.js'));
});
