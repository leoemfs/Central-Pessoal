import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import { fitFavorites, isHidden, MODULES, journalInvite, modulesFromAreas, moduleOf, normalizeRhythm, tapFavorite, toggleModule } from './setup.ts';

test('E94: quem é novo começa com os 6 essenciais, mais os das áreas marcadas', () => {
  const six = ['financas', 'diario', 'agenda', 'nucleo', 'objetivos', 'arquivo'];
  assert.deepEqual(modulesFromAreas([]), six);
  assert.deepEqual(modulesFromAreas(['dinheiro', 'casa']), six);
  assert.deepEqual(modulesFromAreas(['estudos', 'carreira']), ['financas', 'diario', 'agenda', 'nucleo', 'estudos', 'carreira', 'objetivos', 'arquivo']);
});

test('desligar módulo nunca deixa menos de 3 à vista', () => {
  assert.deepEqual(toggleModule(['financas', 'diario', 'agenda'], 'diario'), ['financas', 'diario', 'agenda']);
  assert.deepEqual(toggleModule(['financas', 'diario', 'agenda', 'listas'], 'diario'), ['financas', 'agenda', 'listas']);
  assert.deepEqual(toggleModule(['agenda', 'financas', 'diario'], 'nucleo'), ['financas', 'diario', 'agenda', 'nucleo']);
  assert.deepEqual(toggleModule(['financas', 'diario', 'agenda'], 'nada'), ['financas', 'diario', 'agenda']);
});

test('favoritos só entre módulos à vista, na ordem dos toques', () => {
  assert.deepEqual(fitFavorites(['listas', 'nucleo', 'diario'], ['financas', 'diario', 'listas']), ['listas', 'diario', 'financas']);
  // E1: Revisão não é mais favorito (mora no Diário).
  assert.ok(!fitFavorites(['revisao'], ['financas', 'diario', 'listas']).includes('revisao'));
  assert.deepEqual(fitFavorites(['agenda'], ['financas', 'diario', 'agenda', 'listas', 'estudos']), ['agenda', 'financas', 'diario']);
  assert.deepEqual(tapFavorite(['a', 'b', 'c'], 'e'), ['b', 'c', 'e']);
  assert.deepEqual(tapFavorite(['a', 'b'], 'a'), ['b']);
});

test('telas pertencem aos módulos; guardado some do menu', () => {
  assert.equal(moduleOf('orcamento'), 'financas');
  assert.equal(moduleOf('agenda/tarefas'), 'agenda');
  assert.equal(moduleOf('ajustes'), null);
  const d = normalize({ version: 2, settings: { hiddenModules: ['arquivo'], listasNotas: 'ok' } });
  assert.ok(isHidden(d, 'precos'));
  assert.ok(isHidden(d, 'listas/abc'));
  assert.ok(!isHidden(d, 'financas'));
});

test('E85: Listas entra em Notas sem perder nada', () => {
  // Listas à vista e Notas guardado: Notas volta à vista (as listas continuam acessíveis).
  const a = normalize({ version: 2, settings: { hiddenModules: ['arquivo', 'estudos'] } });
  assert.deepEqual(a.settings.hiddenModules, ['estudos']);
  assert.equal(a.settings.listasNotas, 'aviso');
  // Os dois guardados: Notas segue guardado; o id "listas" some.
  assert.deepEqual(normalize({ version: 2, settings: { hiddenModules: ['listas', 'arquivo'] } }).settings.hiddenModules, ['arquivo']);
  // Depois da migração, Notas guardado fica guardado.
  assert.deepEqual(normalize({ version: 2, settings: { hiddenModules: ['arquivo'], listasNotas: 'ok' } }).settings.hiddenModules, ['arquivo']);
  // Favorito Listas vira Notas; instalação nova não vê o aviso.
  assert.deepEqual(normalize({ version: 2, settings: { favorites: ['listas', 'financas', 'diario'] } }).settings.favorites, ['arquivo', 'financas', 'diario']);
  assert.equal(normalize(undefined).settings.listasNotas, 'ok');
  assert.ok(!MODULES.some((m) => m.id === 'listas'));
  assert.equal(moduleOf('compras'), 'arquivo');
});

test('quem já usa recebe o convite; instalação nova abre a montagem', () => {
  assert.equal(normalize(undefined).settings.setup, 'novo');
  assert.equal(normalize({ version: 2, expenses: [] }).settings.setup, 'convite');
  assert.equal(normalize({ version: 2, settings: { setup: 'feito' } }).settings.setup, 'feito');
  const old = normalize({ version: 2 });
  assert.deepEqual(old.settings.hiddenModules, []);
  assert.equal(old.settings.journalRhythm.mode, 'livre');
});

test('ritmo inválido vira "quando der"', () => {
  assert.equal(normalizeRhythm({ mode: 'dias', days: [] }).mode, 'livre');
  assert.equal(normalizeRhythm({ mode: 'semana', perWeek: 9 }).perWeek, 3);
  assert.deepEqual(normalizeRhythm({ mode: 'dias', days: [4, 2, 2, 9] }).days, [2, 4]);
});

test('convite do Diário segue o ritmo e nunca cobra', () => {
  const wed = '2026-11-11'; // quarta
  assert.equal(journalInvite({ mode: 'livre', perWeek: 3, days: [] }, [], wed), null);
  assert.equal(journalInvite({ mode: 'todo-dia', perWeek: 3, days: [] }, [], wed)!.invite, true);
  assert.equal(journalInvite({ mode: 'todo-dia', perWeek: 3, days: [] }, [wed], wed)!.invite, false);
  assert.equal(journalInvite({ mode: 'dias', perWeek: 3, days: [2, 4] }, [], wed), null);
  assert.equal(journalInvite({ mode: 'dias', perWeek: 3, days: [3] }, [], wed)!.invite, true);
  const week = journalInvite({ mode: 'semana', perWeek: 3, days: [] }, ['2026-11-09', '2026-11-08'], wed)!;
  assert.equal(week.done, 1); // domingo 08 é da semana anterior
  assert.equal(week.invite, true);
  const hit = journalInvite({ mode: 'semana', perWeek: 2, days: [] }, ['2026-11-09', '2026-11-10'], wed)!;
  assert.equal(hit.invite, false);
  assert.match(hit.text, /Meta da semana feita/);
});

test('E26: o nome embaixo dos ícones aparece por padrão (inclusive para quem tinha o antigo barLabels desligado)', () => {
  assert.equal(normalize(undefined).settings.hideBarLabels, false);
  assert.equal(normalize({ version: 2, settings: { barLabels: false } }).settings.hideBarLabels, false);
  assert.equal(normalize({ version: 2, settings: { hideBarLabels: true } }).settings.hideBarLabels, true);
});

test('E25: a gaveta começa no jeito Misto (valores estranhos também)', () => {
  assert.equal(normalize(undefined).settings.drawerView, 'misto');
  assert.equal(normalize({ version: 2, settings: { drawerView: 'lista' } }).settings.drawerView, 'lista');
  assert.equal(normalize({ version: 2, settings: { drawerView: 'mosaico' } }).settings.drawerView, 'misto');
  // E63: Multijanelas vem desligado; só liga com true.
  assert.equal(normalize(undefined).settings.multiWindows, false);
  assert.equal(normalize({ version: 2, settings: { multiWindows: true } }).settings.multiWindows, true);
  assert.equal(normalize({ version: 2, settings: { multiWindows: 'sim' } }).settings.multiWindows, false);
  // E110: Guias, desligadas de início.
  assert.equal(normalize(undefined).settings.guias, false);
  assert.equal(normalize({ version: 2, settings: { guias: true } }).settings.guias, true);
});

test('E78: ninguém muda ao atualizar; o tipo de vidro fica guardado com a chave desligada', () => {
  const glass = (settings?: object) => {
    const s = normalize(settings && { version: 2, settings }).settings;
    return [s.frostedGlass, s.glassMode];
  };
  assert.deepEqual(glass(), [false, 'fosco']);
  assert.deepEqual(glass({ frostedGlass: true }), [true, 'fosco'], 'quem usava o Vidro fosco continua nele');
  assert.deepEqual(glass({ frostedGlass: true, glassMode: 'vidro' }), [true, 'vidro']);
  assert.deepEqual(glass({ frostedGlass: false, glassMode: 'vidro' }), [false, 'vidro']);
  assert.deepEqual(glass({ frostedGlass: true, glassMode: 'x' }), [true, 'fosco']);
});

test('E29: ícones começam monocromáticos (valores estranhos também)', () => {
  assert.equal(normalize(undefined).settings.iconColors, 'mono');
  assert.equal(normalize({ version: 2, settings: { iconColors: 'cores' } }).settings.iconColors, 'cores');
  assert.equal(normalize({ version: 2, settings: { iconColors: 'arco-iris' } }).settings.iconColors, 'mono');
  assert.equal(normalize({ version: 2, settings: { iconColors: 'flat' } }).settings.iconColors, 'cores');
  assert.equal(normalize({ version: 2, settings: { iconColors: 'flat' } }).settings.iconStyle, 'flat');
  assert.equal(normalize(undefined).settings.iconStyle, 'classico');
  assert.equal(normalize(undefined).settings.frostedGlass, false);
  assert.equal(normalize({ version: 2, settings: { frostedGlass: true } }).settings.frostedGlass, true);
  assert.equal(normalize(undefined).settings.menuTipSeen, false);
  assert.equal(normalize(undefined).settings.barShape, 'redondo');
  assert.equal(normalize({ version: 2, settings: { barShape: 'quase' } }).settings.barShape, 'quase');
  assert.equal(normalize({ version: 2, settings: { barShape: 'x' } }).settings.barShape, 'redondo');
  assert.deepEqual(normalize(undefined).settings.moduleTools, {});
  assert.deepEqual(normalize({ version: 2, settings: { moduleTools: { financas: ['caixinhas', 'contas'], x: 1 } } }).settings.moduleTools, { financas: ['caixinhas', 'contas'] });
  assert.equal(normalize(undefined).settings.barReturn, 'meio');
  assert.equal(normalize({ version: 2, settings: { barReturn: 'centro' } }).settings.barReturn, 'centro');
  assert.equal(normalize({ version: 2, settings: { barReturn: 'x' } }).settings.barReturn, 'meio');
  assert.deepEqual(normalize(undefined).settings.guidesSeen, []);
  assert.deepEqual(normalize(undefined).settings.guidesOff, []);
  assert.deepEqual(normalize({ version: 2, settings: { guidesOff: ['financas', 1] } }).settings.guidesOff, ['financas']);
  assert.deepEqual(normalize({ version: 2, settings: { guidesSeen: ['estudos', 3] } }).settings.guidesSeen, ['estudos']);
  assert.equal(normalize({ version: 2, settings: { menuTipSeen: true } }).settings.menuTipSeen, true);
  assert.equal(normalize({ version: 2, settings: { iconStyle: 'flat', iconColors: 'mono' } }).settings.iconColors, 'mono');
  assert.equal(normalize(undefined).settings.iconSize, 'm');
  assert.equal(normalize({ version: 2, settings: { iconSize: 'g' } }).settings.iconSize, 'g');
  assert.equal(normalize({ version: 2, settings: { iconSize: 'xg' } }).settings.iconSize, 'm');
});

test('PE2: Saúde entrou em Corpo e mente; quem usava a Saúde não perde o módulo', () => {
  // Núcleo guardado, Saúde à vista: Corpo e mente volta a aparecer.
  const a = normalize({ settings: { hiddenModules: ['nucleo', 'pessoas'] } });
  assert.deepEqual(a.settings.hiddenModules, ['pessoas']);
  assert.equal(a.settings.enxuto2, 'aviso');
  // Os dois guardados: fica guardado.
  assert.deepEqual(normalize({ settings: { hiddenModules: ['nucleo', 'saude'] } }).settings.hiddenModules, ['nucleo']);
  // Depois da migração, guardar Corpo e mente vale.
  assert.deepEqual(normalize({ settings: { hiddenModules: ['nucleo'], enxuto2: 'ok' } }).settings.hiddenModules, ['nucleo']);
  // Instalação nova: sem aviso.
  assert.equal(normalize({}).settings.enxuto2, 'ok');
});

test('PE2: Objetivos, Você e Revisão viraram Evolução; quem usava o Você não perde o módulo', () => {
  // Objetivos guardado, Você à vista: Evolução volta a aparecer.
  const a = normalize({ settings: { hiddenModules: ['objetivos', 'pessoas'], enxuto2: 'ok' } });
  assert.deepEqual(a.settings.hiddenModules, ['pessoas']);
  assert.equal(a.settings.evolucao, 'aviso');
  // Os dois guardados: fica guardado (o Você some da lista).
  assert.deepEqual(normalize({ settings: { hiddenModules: ['objetivos', 'voce'] } }).settings.hiddenModules, ['objetivos']);
  // Depois da migração, guardar Evolução vale.
  assert.deepEqual(normalize({ settings: { hiddenModules: ['objetivos'], evolucao: 'ok' } }).settings.hiddenModules, ['objetivos']);
  assert.equal(normalize({}).settings.evolucao, 'ok');
  // Os endereços da Revisão e do Você pertencem a Evolução.
  assert.equal(moduleOf('revisao'), 'objetivos');
  assert.equal(moduleOf('voce/conte'), 'objetivos');
  assert.equal(moduleOf('memorias'), 'diario');
});

test('PE2: Eventos virou módulo e o Tempo virou atalho', () => {
  // Tempo guardado some da lista (virou atalho); a chave "Eventos especiais" desligada guarda o módulo Eventos.
  const a = normalize({ settings: { hiddenModules: ['tempo'], specialEvents: false, favorites: ['tempo', 'diario'] } });
  assert.deepEqual(a.settings.hiddenModules, ['eventos']);
  assert.equal(a.settings.specialEvents, true);
  assert.equal(a.settings.tempoEventos, 'aviso');
  assert.ok(!a.settings.favorites.includes('tempo'));
  assert.equal(a.settings.favorites.length, 3);
  // Chave ligada: Eventos à vista. Depois da migração, a chave antiga não mexe mais.
  assert.deepEqual(normalize({ settings: { specialEvents: true } }).settings.hiddenModules, []);
  assert.deepEqual(normalize({ settings: { specialEvents: false, tempoEventos: 'ok' } }).settings.hiddenModules, []);
  assert.equal(normalize({}).settings.tempoEventos, 'ok');
  // Os endereços da barra de Eventos pertencem ao módulo; o Tempo não é mais módulo.
  assert.equal(moduleOf('desafios'), 'eventos');
  assert.equal(moduleOf('metahist'), 'eventos');
  assert.equal(moduleOf('tempo'), null);
  assert.ok(isHidden(a, 'compromisso'));
});
