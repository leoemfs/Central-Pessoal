import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { journeyInviteOn, lightStart, START_WIDGETS, turnOnJourney } from './comeco.ts';
import { cardOfHidden, HOME_SCREEN, homeGrid, homeToggles } from './homeCards.ts';
import { ESSENCIAIS, MODULES, visibleFrom } from './setup.ts';
import { mergeData, trackChanges } from './sync.ts';
import type { AppData } from './types.ts';

const T0 = '2026-12-01T10:00:00.000Z';
const T1 = '2026-12-27T10:00:00.000Z';
const T2 = '2026-12-28T10:00:00.000Z';
const T3 = '2026-12-29T10:00:00.000Z';
/** Primeira abertura num aparelho novo, com "Pular", como na loja (as mudanças ganham data). */
const start = (at: string) => {
  const d = normalize(undefined);
  return trackChanges(d, lightStart(d, ESSENCIAIS, at), at);
};
const set = (d: AppData, p: Partial<AppData['settings']>, at: string) => trackChanges(d, { ...d, settings: { ...d.settings, ...p } }, at);
const onHome = (d: AppData) => homeToggles(d.settings.homeGrid, d.settings.cards[HOME_SCREEN], d.settings.hiddenModules, d.settings.notices.modes).filter((c) => c.on).map((c) => c.id);

test('começo leve: 6 módulos à vista e 6 widgets que aparecem mesmo', () => {
  const d = start(T1);
  assert.deepEqual([...visibleFrom(d.settings.hiddenModules)].sort(), [...ESSENCIAIS].sort());
  assert.deepEqual(d.settings.hiddenModules, ['estudos', 'carreira', 'pessoas', 'crescer', 'eventos', 'destravar', 'jornada']);
  assert.deepEqual(homeGrid(d.settings.homeGrid, undefined).flatMap((s) => s.widgets), START_WIDGETS);
  for (const id of START_WIDGETS) assert.ok(onHome(d).includes(id), id);
  assert.equal(d.settings.setup, 'feito');
  assert.equal(d.settings.startedAt, T1);
  // Fechar e abrir o app não muda nada.
  const again = normalize(JSON.parse(JSON.stringify(d)));
  for (const k of ['hiddenModules', 'homeGrid', 'notices', 'startedAt', 'setup'] as const) assert.deepEqual(again.settings[k], d.settings[k], k);
});

test('widget de módulo guardado some do Início e volta com o módulo', () => {
  const d = lightStart(normalize(undefined), ESSENCIAIS.filter((m) => m !== 'financas'), T1);
  const shown = (hidden: string[]) => START_WIDGETS.filter((id) => !cardOfHidden(hidden, id));
  assert.deepEqual(shown(d.settings.hiddenModules), START_WIDGETS.filter((id) => id !== 'contas'));
  assert.deepEqual(shown([]), START_WIDGETS);
  assert.ok(homeGrid(d.settings.homeGrid, undefined).some((s) => s.widgets.includes('contas')));
  // Widget sem módulo nunca some; lista fixada é de Notas.
  assert.equal(cardOfHidden(MODULES.map((m) => m.id), 'dia'), false);
  assert.equal(cardOfHidden(['arquivo'], 'lista:abc'), true);
});

test('quem já usa não muda: nada é escondido ao abrir a versão nova', () => {
  const old = normalize({ version: 2, settings: { setup: 'feito' } });
  assert.deepEqual(old.settings.hiddenModules, []);
  assert.equal(old.settings.homeGrid, null);
  assert.equal(old.settings.startedAt, null);
});

test('aparelho novo de quem já usa: valem os módulos e o Início da conta', () => {
  // Com e sem data de alteração nos ajustes da conta (contas antigas não têm).
  const plain = normalize({ version: 2, settings: { setup: 'feito', hiddenModules: ['carreira'], favorites: ['estudos', 'diario', 'agenda'], journeyWanted: true } });
  for (const account of [plain, set(plain, { hiddenModules: ['pessoas'], accent: '#ff0000' }, T0)]) {
    const fresh = start(T1);
    for (const m of [mergeData(fresh, account), mergeData(account, fresh)]) {
      for (const k of ['hiddenModules', 'favorites', 'homeGrid', 'journeyWanted', 'accent', 'startedAt'] as const) assert.deepEqual(m.settings[k], account.settings[k], k);
      assert.deepEqual(m.settings.notices.modes, account.settings.notices.modes);
      // De volta ao aparelho antigo, que mudou algo antes de sincronizar: a mudança dele vale.
      const changed = set(account, { hiddenModules: ['crescer'] }, T0.replace('10:', '11:'));
      assert.deepEqual(mergeData(changed, m).settings.hiddenModules, ['crescer']);
      // Já juntados, volta a valer a mudança mais recente, de qualquer lado.
      const later = set(m, { hiddenModules: ['estudos'] }, T2);
      assert.deepEqual(mergeData(account, later).settings.hiddenModules, ['estudos']);
    }
  }
});

test('segundo aparelho de quem começou leve: vale o primeiro começo', () => {
  const phone = set(start(T1), { hiddenModules: ['jornada'] }, T2);
  const m = mergeData(start(T3), phone);
  assert.deepEqual(m.settings.hiddenModules, ['jornada']);
  assert.equal(m.settings.startedAt, T1);
});

test('duas abas na primeira abertura: a que ainda não montou não desfaz a outra', () => {
  const m = mergeData(normalize(undefined), start(T1));
  assert.equal(m.settings.setup, 'feito');
  assert.deepEqual([...visibleFrom(m.settings.hiddenModules)].sort(), [...ESSENCIAIS].sort());
});

test('apagar tudo e recomeçar vale na conta inteira, como antes', () => {
  const account = normalize({ version: 2, settings: { setup: 'feito', hiddenModules: ['carreira'] } });
  const wiped = trackChanges(account, { ...emptyData(), settings: { ...emptyData().settings, startedAt: account.settings.startedAt } }, T1);
  assert.equal(mergeData(wiped, account).settings.setup, 'novo');
  const redone = trackChanges(wiped, lightStart(wiped, ESSENCIAIS, T2), T2);
  assert.equal(redone.settings.startedAt, null);
  assert.equal(mergeData(redone, account).settings.hiddenModules.length, 7);
  assert.equal(mergeData(redone, wiped).settings.setup, 'feito');
});

test('convite da Jornada: só para quem não foi perguntado, quando já pode liberar', () => {
  const d = start(T1);
  assert.equal(journeyInviteOn(d.settings), false);
  const ready = set(d, { journeyUnlockedAt: '2027-01-10' }, T2);
  assert.equal(journeyInviteOn(ready.settings), true);
  assert.equal(journeyInviteOn({ ...ready.settings, journeyWanted: false }), false);
  // Quem já usa e tem a Jornada à vista não recebe.
  assert.equal(journeyInviteOn(normalize({ settings: { setup: 'feito', journeyUnlockedAt: '2026-12-01' } }).settings), false);
  const on = turnOnJourney(ready);
  assert.equal(on.settings.hiddenModules.includes('jornada'), false);
  assert.equal(on.settings.journeyChoice, 'quero');
  assert.equal(journeyInviteOn(on.settings), false);
});
