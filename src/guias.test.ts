import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { archiveGuide, guideOf, GUIDES, markSeen, showGuideCard, visibleGuides } from './guias.ts';
import { MODULES } from './setup.ts';

test('E43: guia de módulo guardado não aparece na central', () => {
  assert.deepEqual(visibleGuides(() => false).map((g) => g.id), GUIDES.map((g) => g.id));
  assert.deepEqual(visibleGuides((m) => m === 'estudos').map((g) => g.id), ['inicio', 'financas', 'diario', 'agenda', 'arquivo', 'listas', 'nucleo', 'carreira', 'objetivos', 'pessoas', 'crescer', 'destravar', 'eventos', 'jornada', 'tempo']);
});

test('E43: marcar como visto não repete', () => {
  assert.deepEqual(markSeen([], 'estudos'), ['estudos']);
  assert.deepEqual(markSeen(['estudos'], 'estudos'), ['estudos']);
});

test('E43: Finanças está na central, com 5 passos', () => {
  assert.equal(GUIDES.find((g) => g.id === 'financas')?.steps, 5);
});

test('E43: cartão da 1ª vez some ao arquivar ou depois de abrir o guia', () => {
  assert.equal(showGuideCard([], [], 'financas'), true);
  assert.equal(showGuideCard(['financas'], [], 'financas'), false);
  assert.equal(showGuideCard([], archiveGuide([], 'financas'), 'financas'), false);
  assert.deepEqual(archiveGuide(['financas'], 'financas'), ['financas']);
});

test('E43: Diário está na central, com 8 passos', () => {
  assert.equal(GUIDES.find((g) => g.id === 'diario')?.steps, 8);
});

test('E43: Agenda está na central, com 6 passos', () => {
  assert.equal(GUIDES.find((g) => g.id === 'agenda')?.steps, 6);
});

test('E43: Listas está na central, com 7 passos', () => {
  assert.equal(GUIDES.find((g) => g.id === 'listas')?.steps, 7);
});

test('E43: Notas está na central, com 6 passos; Notas guardado, o guia não aparece', () => {
  assert.equal(GUIDES.find((g) => g.id === 'arquivo')?.steps, 6);
  assert.ok(!visibleGuides((m) => m === 'arquivo').some((g) => g.id === 'arquivo'));
});

test('E43: Núcleo está na central, com 6 passos', () => {
  assert.equal(GUIDES.find((g) => g.id === 'nucleo')?.steps, 6);
});

test('E43: Carreira e Evolução estão na central, com 6 passos', () => {
  for (const id of ['carreira', 'objetivos']) assert.equal(GUIDES.find((g) => g.id === id)?.steps, 6);
});

test('E103: toda tela acha o guia do módulo dela', () => {
  const id = (s: string) => guideOf(s)?.id ?? null;
  assert.equal(id('controle'), 'financas');
  assert.equal(id('tarefas'), 'agenda');
  assert.equal(id('precos'), 'listas', 'Listas mora em Notas, mas tem guia próprio');
  assert.equal(id('ideias'), 'arquivo');
  assert.equal(id('saudereg'), 'nucleo');
  assert.equal(id('voce'), 'objetivos');
  assert.equal(id('metahist'), 'eventos');
  assert.equal(id('compromisso'), 'eventos');
  assert.equal(id('inicio'), 'inicio');
  assert.equal(id('tempo'), 'tempo');
  assert.equal(id('guardados'), null, 'sem módulo: Como usar o app');
});

test('E103: todo módulo do app tem guia', () => {
  for (const m of MODULES) assert.ok(GUIDES.some((g) => g.id === m.id), m.id);
});

/** Arquivo do guia de cada módulo (o passo a passo é uma lista de `title`). */
const FILES: Record<string, string> = {
  inicio: 'InicioGuia', financas: 'financas/Guia', diario: 'DiarioGuia', agenda: 'AgendaGuia', arquivo: 'NotasGuia', listas: 'ListasGuia', nucleo: 'NucleoGuia',
  estudos: 'estudos/Tutorial', carreira: 'CarreiraGuia', objetivos: 'EvolucaoGuia', pessoas: 'PessoasGuia', crescer: 'CrescerGuia', destravar: 'DestravarGuia', eventos: 'EventosGuia', jornada: 'JornadaGuia', tempo: 'TempoGuia',
};

test('E43: o número de passos da lista é o do guia de verdade, em todos os módulos', () => {
  for (const g of GUIDES) {
    assert.ok(FILES[g.id], `guia sem arquivo no teste: ${g.id}`);
    const src = readFileSync(new URL(`./modules/${FILES[g.id]}.tsx`, import.meta.url), 'utf8');
    const list = src.slice(src.indexOf('GuideStep[] = ['));
    const steps = list.slice(0, list.indexOf('\n];')).match(/\btitle: /g)?.length;
    assert.equal(steps, g.steps, `${g.label}: a lista diz ${g.steps}, o guia tem ${steps}`);
  }
});
