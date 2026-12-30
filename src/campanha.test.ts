import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData as emptyData0, normalizeHabit } from './data.ts';
import type { AppData } from './types.ts';
import { campaign, campaignIds, chapters, clearChapter } from './jornada/campaign.ts';
import { acquirePlace, BOSS_PETS, defaultJourneyState, earnedChests, equip, petGoals, placeAvailability, shopContext, normalizeJourney, titleProgress, attributes, type JourneyState } from './jornada/rules.ts';
import { defaultProfile } from './jornada/interview.ts';

// Sem rotina na semana: os blocos do "Dia de estudos" (M54.3) não entram nestas contas.
const emptyData = () => { const d = emptyData0(); return { ...d, rotinas: { ...d.rotinas, week: ['', '', '', '', '', '', ''] } }; };

const DAY = '2026-11-16';
const arrived = (): JourneyState => ({ ...defaultJourneyState(), chests: [{ key: 'boas-vindas', kind: 'dourado' as const, openedAt: '2026-11-10', gold: 50, crystals: 1, item: 'couro' }] });

test('campanha: regiões da entrevista (Vila, áreas, Floresta se curta, Montanha e Castelo)', () => {
  assert.deepEqual(campaignIds(null), ['vila', 'floresta', 'montanha', 'castelo']);
  const p = { ...defaultProfile(DAY), areas: ['dinheiro', 'largar'] as const };
  assert.deepEqual(campaignIds({ ...p, areas: [...p.areas] }), ['vila', 'mercado', 'pantano', 'montanha', 'castelo']);
  const fast = chapters({ ...defaultProfile(DAY), areas: ['rotina'], pace: 'desafiador' });
  assert.equal(fast[1].goals[0].need, 9, 'ritmo desafiador: 7 × 1,3');
});

test('campanha: Vila conta os dados reais desde a chegada e conclui sem chefe', () => {
  const h = normalizeHabit({ id: 'h', name: 'Cama', kind: 'ritual', days: [0, 1, 2, 3, 4, 5, 6], checks: ['2026-11-05', '2026-11-12'], createdAt: '2026-11-01T10:00:00' });
  let d: AppData = { ...emptyData(), habits: [h], journal: [{ id: 'j', createdAt: '2026-11-12T10:00:00', title: '', summary: '', content: 'x', tag: '' } as AppData['journal'][number]] };
  let s = arrived();
  let v = campaign(d, s, DAY);
  assert.equal(v.current, 0);
  assert.equal(v.goals.find((g) => g.key === 'ritual')!.have, 1, 'só o check depois da chegada');
  assert.equal(v.goals.find((g) => g.key === 'diario')!.have, 1);
  assert.equal(v.stage, 'objetivos');
  // Vestir um item conta para a Vila.
  s = equip({ ...s, owned: [...s.owned, 'capuz'] }, 'elmo', 'capuz', 1) as typeof s;
  assert.equal(s.camp.dressed, true);
  // Conta paga no prazo e dia completo.
  d = { ...d, expenses: [{ id: 'e', kind: 'avulsa', description: 'Luz', categoryId: '', amount: 10, method: 'pix', cardId: null, dueDate: '2026-11-13', purchaseDate: null, invoiceMonth: null, paidAt: '2026-11-13', seriesId: null, installment: null, installments: null, createdAt: '2026-11-01T10:00:00', updatedAt: '2026-11-01T10:00:00' } as AppData['expenses'][number]] };
  v = campaign(d, s, DAY);
  assert.equal(v.goals.find((g) => g.key === 'conta')!.have, 1);
  assert.equal(v.goals.find((g) => g.key === 'diaCompleto')!.have, 1, '12/11: o único hábito do dia foi feito');
  assert.equal(v.stage, 'pronto');
  s = clearChapter(s, v, DAY);
  const dd = { ...d, journey: s };
  assert.equal(campaign(dd, s, DAY).current, 1);
  assert.ok(earnedChests(dd, DAY).some((c) => c.key === 'prata:campanha:vila'));
  assert.ok(titleProgress({ d: dd, today: DAY, attrs: attributes(dd, DAY) }).find((t) => t.id === 'viajante')!.earned);
  // Região com chefe não conclui sozinha (o chefe chega na N2.10b).
  assert.equal(clearChapter(s, { ...campaign(dd, s, DAY), stage: 'chefe' }, DAY), s);
  assert.deepEqual(normalizeJourney({}).camp, { cleared: [], intro: [], dressed: false, boss: null });
});

test('N2.10b: chefe aparece, cada missão é um golpe, foge sem perda e, vencido, conclui a região', async () => {
  const { bossView, bossMax, startBoss } = await import('./jornada/campaign.ts');
  const days = (from: string, n: number) => Array.from({ length: n }, (_, i) => { const d = new Date(from + 'T12:00:00'); d.setDate(d.getDate() + i); return d.toISOString().slice(0, 10); });
  // Floresta logo depois da Vila: rotina com 7 dias seguidos e 20 rituais (ritmo desafiador para ser rápido: 9 e 26).
  const p = { ...defaultProfile('2026-11-01'), areas: ['rotina' as const], pace: 'tranquilo' as const };
  const h = normalizeHabit({ id: 'h', name: 'Cama', kind: 'ritual', days: [0, 1, 2, 3, 4, 5, 6], checks: days('2026-10-21', 26), createdAt: '2026-10-01T10:00:00' });
  const h2 = normalizeHabit({ id: 'h2', name: 'Ler', kind: 'construir', days: [0, 1, 2, 3, 4, 5, 6], checks: days('2026-10-21', 26), createdAt: '2026-10-01T10:00:00' });
  let s: JourneyState = { ...arrived(), profile: p, camp: { cleared: [{ id: 'vila', at: '2026-10-21' }], intro: [], dressed: true, boss: null } };
  const d: AppData = { ...emptyData(), habits: [h, h2] };
  let v = campaign(d, s, '2026-11-14');
  assert.equal(v.chapters[v.current].id, 'floresta');
  assert.equal(v.stage, 'aparece', 'objetivos cumpridos: o chefe se apresenta');
  assert.equal(bossMax(d, '2026-11-14', 7, 'tranquilo'), Math.max(6, Math.round(2 * 7 * 0.6)));
  s = startBoss(d, s, '2026-11-14');
  assert.equal(s.camp.boss?.base, 2, 'o que já estava feito no dia não conta');
  v = campaign(d, s, '2026-11-14');
  assert.equal(v.stage, 'chefe');
  assert.equal(v.boss!.hp, v.boss!.max);
  // Dias seguintes: 2 golpes por dia (até 15/11 nos dados).
  const b = bossView(d, s.camp.boss!, '2026-11-15');
  assert.equal(b.hp, b.max - 2);
  // Sem missões, o prazo passa: ele foge e volta com a vida cheia (nada se perde).
  const fled = bossView(d, { ...s.camp.boss!, start: '2026-10-01' }, '2026-10-09');
  assert.ok(fled.fled >= 1);
  // Vencer (vida pequena): a região fica pronta e, ao concluir, dá o Manto da floresta.
  const easy = { ...s, camp: { ...s.camp, boss: { ...s.camp.boss!, max: 2 } } };
  v = campaign(d, easy, '2026-11-15');
  assert.equal(v.stage, 'pronto');
  const won = clearChapter(easy, v, '2026-11-15');
  assert.ok(won.owned.includes('mantoFloresta'));
  assert.equal(won.camp.boss, null);
});

test('campanha: vencer o chefe libera o pet da região, mesmo antes do nível ou dos dias pedidos', () => {
  const s = arrived();
  for (const [region, pet] of Object.entries(BOSS_PETS)) {
    const won: JourneyState = { ...s, camp: { ...s.camp, cleared: [{ id: region, at: DAY }] } };
    const before = { ...emptyData(), journey: s };
    const after = { ...emptyData(), journey: won };
    assert.equal(placeAvailability('pet', pet, s, shopContext(before, s, DAY)).status, 'bau', `${pet}: ainda não`);
    assert.equal(placeAvailability('pet', pet, won, shopContext(after, won, DAY)).status, 'liberar', `${pet}: liberado`);
    const got = acquirePlace('pet', pet, won, shopContext(after, won, DAY)) as JourneyState;
    assert.ok(got.owned.includes(pet));
    assert.equal(placeAvailability('pet', pet, got, shopContext(after, got, DAY)).status, 'tem');
  }
  // O Golem só vem pelo chefe: o Codex mostra 0 de 1 e, depois de vencer, 1 de 1.
  const golem = (id: string[]) => petGoals({ ...emptyData(), journey: { ...s, camp: { ...s.camp, cleared: id.map((x) => ({ id: x, at: DAY })) } } }, DAY).golem;
  assert.deepEqual([golem([]).have, golem(['floresta']).have, golem(['montanha']).have], [0, 0, 1]);
  assert.ok(!golem([]).hint.includes('em breve'));
});

test('N7: Torre do Saber conta o estudo no app e o tópico explicado é golpe no chefe', async () => {
  const { bossView, goalCount, startBoss } = await import('./jornada/campaign.ts');
  const { newPage } = await import('./estudos.ts');
  const base = emptyData();
  const at = '2026-11-12T10:00:00.000Z';
  const topic = (id: string, doneAt: string) => ({ id, status: 'feito' as const, doneAt });
  const study = {
    ...base.study,
    reviewDays: ['2026-11-13'],
    cycles: [{ id: 'c', name: 'C', trackId: 't', topics: [topic('a', '2026-11-12'), topic('b', '2026-11-14')], notebookId: 'n', startedAt: '2026-11-10', finishedAt: null, pausedAt: null, createdAt: at }],
    notebooks: [{ id: 'n', name: 'N', desc: '', trackId: null, pages: ['a', 'b'].map((id) => ({ ...newPage(id, id, null, at), explain: 'Explicado.' })), log: [], createdAt: at, updatedAt: at }],
  };
  const d: AppData = { ...base, study };
  const s = arrived();
  assert.equal(goalCount('leitura', d, s.camp, '2026-11-12', DAY, null), 3);
  assert.equal(goalCount('leitura', d, s.camp, '2026-11-13', DAY, null), 2, 'só a partir do dia em que a região abriu');
  const boss = { id: 'torre', start: '2026-11-13', max: 6, base: 0, seen: 0 };
  assert.equal(bossView(d, boss, DAY).hp, 5, 'só o tópico de 14/11 caiu na luta');
  assert.equal(bossView(d, { ...boss, id: 'floresta' }, DAY).hp, 6, 'nos outros chefes, não');
  // O que já estava feito no dia em que ele apareceu não conta.
  const p = { ...defaultProfile('2026-11-10'), areas: ['mente' as const] };
  const inTower: JourneyState = { ...s, profile: p, camp: { ...s.camp, cleared: chapters(p).slice(0, chapters(p).findIndex((c) => c.id === 'torre')).map((c) => ({ id: c.id, at: '2026-11-10' })) } };
  const many = Array.from({ length: 20 }, (_, i) => `2026-10-${String(i + 1).padStart(2, '0')}`);
  const ready = { ...d, study: { ...study, reviewDays: [] }, journal: Array.from({ length: 10 }, (_, i) => ({ id: `j${i}`, createdAt: `2026-11-12T10:00:0${i}`, title: '', summary: '', content: 'x', tag: '' }) as AppData['journal'][number]), habits: [normalizeHabit({ id: 'h', name: 'Ler', kind: 'construir', attrs: ['INT'], days: [0, 1, 2, 3, 4, 5, 6], checks: [...many, ...Array.from({ length: 15 }, (_, i) => `2026-11-${String(i + 10).padStart(2, '0')}`)], createdAt: '2026-10-01T10:00:00' })] };
  const started = startBoss(ready, inTower, '2026-11-24');
  assert.equal(started.camp.boss?.id, 'torre');
  const same = { ...ready, study: { ...ready.study, cycles: ready.study.cycles.map((c) => ({ ...c, topics: [topic('a', '2026-11-24'), topic('b', '2026-11-24')] })) } };
  assert.equal(startBoss(same, inTower, '2026-11-24').camp.boss!.base, started.camp.boss!.base + 2);
});

test('N7: Coruja sai com 80 registros no Diário ou com 1 curso concluído', () => {
  const d = emptyData();
  assert.deepEqual([petGoals(d, DAY).coruja.have, petGoals(d, DAY).coruja.need], [0, 80]);
  const track = { id: 'pk-x-tr-a', themeId: 'th', name: 'A', desc: '', topics: [{ id: 'pk-x-t1', name: 'Um' }] };
  const cycle = { id: 'c', name: 'A', trackId: track.id, topics: [{ id: 'pk-x-t1', status: 'feito' as const, doneAt: DAY }], notebookId: null, startedAt: DAY, finishedAt: null, pausedAt: null, createdAt: DAY };
  const com: AppData = { ...d, study: { ...d.study, tracks: [track], cycles: [cycle] } };
  assert.equal(placeAvailability('pet', 'coruja', arrived(), shopContext(com, arrived(), DAY)).status, 'liberar');
  assert.notEqual(placeAvailability('pet', 'coruja', arrived(), shopContext(d, arrived(), DAY)).status, 'liberar');
});
