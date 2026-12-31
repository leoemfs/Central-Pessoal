import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guardarDoGrupo, PC_SOURCES, separar, verNoGrupo } from './aparelho.ts';
import { lightStart } from './comeco.ts';
import { emptyData, normalize } from './data.ts';
import { HOME_SCREEN, homeGrid, setHomeCard } from './homeCards.ts';
import { mergeData, trackChanges } from './sync.ts';
import type { AppData, Settings } from './types.ts';
import { slot } from './widgetGrid.ts';
import { acceptHint } from './widgetSugestao.ts';

const PC = true;
const CEL = false;
/** Quem já usa: dados com alguma coisa dentro, abertos pela primeira vez nesta versão. */
const used = (settings: Record<string, unknown> = {}, stamps: Record<string, string> = {}): AppData =>
  separar(normalize({ version: 2, settings: { setup: 'feito', rotinaWidget: true, sonoWidget: true, weather: { mode: null, city: null }, ...settings }, stamps }));
/** Uma mudança feita numa tela, como na loja. */
const change = (d: AppData, pc: boolean, at: string, fn: (d: AppData) => AppData, both = false) => trackChanges(d, guardarDoGrupo(d, fn(verNoGrupo(d, pc)), pc, both), at);
const set = (patch: Partial<Settings>) => (d: AppData): AppData => ({ ...d, settings: { ...d.settings, ...patch } });
const see = (d: AppData, pc: boolean) => verNoGrupo(d, pc).settings;
/** O que chega da nuvem passa por `normalize`. */
const cloud = (d: AppData): AppData => normalize(JSON.parse(JSON.stringify(d)));
/** Um aparelho na versão antiga não conhece os campos novos: tira os campos e deixa as datas. */
const oldApp = (d: AppData): AppData => {
  const x = JSON.parse(JSON.stringify(d)) as AppData;
  for (const [pc] of PC_SOURCES) delete (x.settings as unknown as Record<string, unknown>)[pc];
  return x;
};
const T = (n: number) => `2027-01-0${n}T10:00:00.000Z`;
const ids = (s: Settings) => homeGrid(s.homeGrid, s.cards[HOME_SCREEN]).flatMap((x) => x.widgets);

test('na primeira vez, os dois grupos começam iguais ao que está valendo', () => {
  const g = [slot('tempo'), slot('mes')];
  const d = used({ theme: 'light', frostedGlass: true, glassMode: 'vidro', asGrid: ['contas'], homeGrid: g, cards: { inicio: { order: [], hidden: ['ritmo'] } } });
  for (const k of ['theme', 'frostedGlass', 'glassMode', 'asGrid', 'homeGrid', 'cards', 'practiceSound', 'notesView'] as const) assert.deepEqual(see(d, PC)[k], see(d, CEL)[k], k);
  assert.equal(see(d, PC).theme, 'light');
  assert.equal(separar(d), d);
});

test('mudar num grupo não muda o outro; o resto vale para os dois', () => {
  let d = used();
  d = change(d, PC, T(1), set({ theme: 'light', frostedGlass: true, practiceSound: 'silencio', accent: 'roxo', asList: ['metas'] }));
  assert.equal(see(d, PC).theme, 'light');
  assert.equal(see(d, CEL).theme, 'dark');
  assert.equal(see(d, CEL).frostedGlass, false);
  assert.equal(see(d, CEL).practiceSound, 'voz');
  assert.deepEqual(see(d, CEL).asList, []);
  assert.equal(see(d, CEL).accent, 'roxo');
  d = change(d, CEL, T(2), set({ theme: 'system' }));
  assert.equal(see(d, PC).theme, 'light');
  assert.equal(see(d, CEL).theme, 'system');
});

test('Início: a grade e os convites são de cada grupo; a ordem de outras telas é a mesma', () => {
  let d = used({ homeGrid: [slot('tempo'), slot('mes')] });
  const toggle = (id: string, on: boolean) => (x: AppData): AppData => {
    const n = setHomeCard(x.settings.homeGrid, x.settings.cards[HOME_SCREEN], id, on);
    return set({ homeGrid: n.grid, cards: { ...x.settings.cards, [HOME_SCREEN]: n.layout } })(x);
  };
  d = change(d, PC, T(1), toggle('mes', false));
  d = change(d, PC, T(1), toggle('ritmo', false));
  assert.deepEqual(ids(see(d, PC)), ['tempo']);
  assert.deepEqual(ids(see(d, CEL)), ['tempo', 'mes']);
  assert.ok(see(d, PC).cards.inicio.hidden.includes('ritmo'));
  assert.equal(see(d, CEL).cards.inicio, undefined);
  d = change(d, PC, T(2), (x) => set({ cards: { ...x.settings.cards, saude: { order: ['a'], hidden: [] } } })(x));
  assert.deepEqual(see(d, CEL).cards.saude.order, ['a']);
  assert.equal(see(d, CEL).cards.inicio, undefined);
});

test('nada mudou: devolve os mesmos dados, e a visão é sempre o mesmo objeto', () => {
  const d = used();
  assert.equal(verNoGrupo(d, PC), verNoGrupo(d, PC));
  assert.equal(guardarDoGrupo(d, verNoGrupo(d, PC), PC), d);
  const n = guardarDoGrupo(d, { ...verNoGrupo(d, PC), notes: [] }, PC);
  assert.equal(n.settings, d.settings);
  assert.equal(verNoGrupo(n, PC).settings, verNoGrupo(d, PC).settings);
});

test('sugestão aceita no computador não aparece no celular', () => {
  const d = used({ homeGrid: [slot('tempo'), slot('nucleo')] });
  const n = change(d, PC, T(1), (x) => acceptHint(x, 'nucleo'));
  assert.ok(ids(see(n, PC)).includes('nucleo'));
  assert.deepEqual(ids(see(n, CEL)), ['tempo']);
  assert.deepEqual(see(n, PC).widgetHints, ['nucleo']);
  assert.deepEqual(see(n, CEL).widgetHints, []);
});

test('sincronização: cada grupo leva a sua mudança, nas duas direções, e os dois lados ficam iguais', () => {
  const start = used({ homeGrid: [slot('tempo'), slot('mes')] });
  const pc = change(start, PC, T(1), set({ theme: 'light', homeGrid: [slot('mes')] }));
  const cel = change(start, CEL, T(2), set({ frostedGlass: true, homeGrid: [slot('tempo')] }));
  const a = mergeData(pc, cloud(cel));
  const b = mergeData(cel, cloud(pc));
  assert.deepEqual(a.settings, b.settings);
  assert.deepEqual([see(a, PC).theme, see(a, CEL).theme, see(a, PC).frostedGlass, see(a, CEL).frostedGlass], ['light', 'dark', false, true]);
  assert.deepEqual([ids(see(a, PC)), ids(see(a, CEL))], [['mes'], ['tempo']]);
});

test('aparelho na versão antiga: tira os campos da nuvem, mas ninguém perde o do computador', () => {
  const start = used();
  const pc = change(start, PC, T(2), set({ theme: 'light' }));
  // O celular antigo muda o tema dele e grava sem os campos novos.
  const old = trackChanges(oldApp(pc), set({ theme: 'system' })(oldApp(pc)), T(3));
  const back = mergeData(pc, cloud(old));
  assert.equal(see(back, PC).theme, 'light');
  assert.equal(see(back, CEL).theme, 'system');
  // Outro computador, ainda sem a mudança, lê primeiro a cópia do antigo e depois a completa: termina certo.
  const other = mergeData(start, cloud(old));
  assert.equal(see(mergeData(other, cloud(back)), PC).theme, 'light');
  assert.equal(see(mergeData(back, cloud(other)), PC).theme, 'light');
});

test('computador que ainda não mudou nada não segue o celular antigo depois de separado', () => {
  const d = used({ theme: 'light' }, { '@settings.theme': T(1), '@settings': T(1) });
  const old = trackChanges(oldApp(d), set({ theme: 'dark' })(oldApp(d)), T(2));
  const m = mergeData(d, cloud(old));
  assert.equal(see(m, PC).theme, 'light');
  assert.equal(see(m, CEL).theme, 'dark');
});

test('aparelho novo ligado à conta: valem os ajustes da conta, mesmo ela ainda na versão antiga', () => {
  const g = [slot('mes')];
  const account = used({ theme: 'light', homeGrid: g, startedAt: null }, { '@settings.theme': T(1), '@settings.homeGrid': T(1), '@settings': T(1) });
  const fresh = trackChanges(separar(normalize({})), guardarDoGrupo(separar(normalize({})), lightStart(verNoGrupo(separar(normalize({})), PC), undefined, T(5)), PC, true), T(5));
  for (const c of [account, oldApp(account)]) {
    const m = mergeData(fresh, cloud(c));
    for (const pc of [PC, CEL]) {
      assert.equal(see(m, pc).theme, 'light');
      assert.deepEqual(ids(see(m, pc)), ['mes']);
    }
  }
});

test('primeira montagem: o começo leve vale para os dois grupos', () => {
  for (const pc of [PC, CEL]) {
    const d = change(separar(normalize({})), pc, T(1), (x) => lightStart(x), true);
    assert.deepEqual(see(d, PC).homeGrid, see(d, CEL).homeGrid);
    assert.ok(see(d, PC).homeGrid!.length > 0);
  }
});

test('backup: o novo leva os dois grupos; o antigo põe o mesmo nos dois', () => {
  const d = change(used(), PC, T(1), set({ theme: 'light', homeGrid: [slot('mes')] }));
  const back = separar(cloud(d));
  assert.deepEqual(back.settings, d.settings);
  const old = separar(cloud(oldApp(d)));
  assert.equal(see(old, PC).theme, 'dark');
  assert.deepEqual(see(old, PC).homeGrid, see(old, CEL).homeGrid);
  const base = separar(normalize(emptyData()));
  assert.equal(see(base, PC).theme, 'dark');
});

test('valor inválido no arquivo vira o padrão', () => {
  const s = normalize({ version: 2, settings: { pcTheme: 'xyz', pcAsGrid: ['contas', 'nada'], pcHomeGrid: 5, pcInicio: 'x', pcWidgetHints: null } }).settings;
  assert.equal(s.pcTheme, 'dark');
  assert.deepEqual(s.pcAsGrid, ['contas']);
  assert.equal(s.pcHomeGrid, null);
  assert.deepEqual(s.pcInicio, { order: [], hidden: [] });
});
