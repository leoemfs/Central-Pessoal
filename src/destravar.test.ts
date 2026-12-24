import { test } from 'node:test';
import assert from 'node:assert/strict';
import { textoById } from './crescer.ts';
import { normalize } from './data.ts';
import {
  addDump, blocksOfMonth, buddyOf, candidates, canSwapBuddy, chooseTask, chooseText, chosenNow, current, destsFor, finishNow, guessDest, isRewarded, leader, notNow, readFor, REASONS, recordBlock, recordStart, rewardedStarts, sendDump, setStep, startPeriods, startsOn, swapBuddy, toggleBuddy, topReasons, undoSend,
} from './destravar.ts';
import { defaultFocusPrefs, elapsed, finishRun, parseRun, startUnlock, unlockId, unlockMore, unlockReached, unlockTick } from './foco.ts';
import { PETS } from './jornada/catalog.ts';
import { juntoAvatar, juntoDoll, juntoPet, juntoScene } from './jornada/junto.ts';
import { baseStats } from './journey.ts';
import { metodoById } from './metodos.ts';
import { moduleOf } from './setup.ts';
import { mergeData, trackChanges } from './sync.ts';
import type { AppData } from './types.ts';

const T = '2026-12-22';
const at = (h: string) => new Date(`${T}T${h}:00`).toISOString();
const base = (tasks: Record<string, unknown>[] = []): AppData => normalize({ tasks });

test('dados antigos ganham o Destravar vazio; itens estragados saem', () => {
  assert.deepEqual(normalize({}).destravar, { now: null, dump: [], starts: [], blocks: [], later: { day: '', ids: [] }, buddy: 'auto' });
  const d = normalize({ destravar: { now: { taskId: 3, text: ' ' }, dump: [{ id: 'a', text: 'x' }, { text: 'sem id' }, null], starts: [{ id: 's', date: 'ontem' }], blocks: 'lixo', later: { day: T, ids: ['t', 1] } } });
  assert.equal(d.destravar.now, null);
  assert.deepEqual(d.destravar.dump.map((x) => x.id), ['a']);
  assert.deepEqual([d.destravar.starts, d.destravar.blocks, d.destravar.later.ids], [[], [], ['t']]);
  // O passo da tarefa passa pelo backup; vazio sai.
  assert.deepEqual(base([{ id: 'a', title: 'A', step: 'Abrir' }, { id: 'b', title: 'B', step: '' }]).tasks.map((t) => t.step), ['Abrir', undefined]);
});

test('sugestão: até hoje primeiro, depois alta, com prazo e sem prazo; concluída não entra', () => {
  const d = base([
    { id: 'sem', title: 'Sem prazo' },
    { id: 'fut', title: 'Futura', due: '2026-12-30' },
    { id: 'alta', title: 'Alta', priority: 'alta' },
    { id: 'hoje', title: 'Hoje', due: T },
    { id: 'velha', title: 'Velha', due: '2026-12-01' },
    { id: 'ok', title: 'Feita', due: T, done: true },
  ]);
  assert.deepEqual(candidates(d, T).map((t) => t.id), ['velha', 'hoje', 'alta', 'fut', 'sem']);
  assert.equal(current(d, T)!.chosen, false);
  assert.equal(chosenNow(d), null);
  assert.equal(current({ ...d, settings: { ...d.settings, hiddenModules: ['agenda'] } }, T), null);
});

test('escolher, passo guardado na tarefa e "Não agora" até amanhã', () => {
  let d = base([{ id: 'a', title: 'A', due: T }, { id: 'b', title: 'B' }]);
  d = chooseTask(d, 'b', 'k', at('09:00'));
  d = setStep(d, current(d, T)!, ' Abrir a pasta ');
  assert.equal(d.tasks.find((t) => t.id === 'b')!.step, 'Abrir a pasta');
  assert.equal(chosenNow(d)!.step, 'Abrir a pasta');
  d = notNow(d, chosenNow(d)!, T, 'k', at('09:05'));
  assert.equal(current(d, T)!.taskId, 'a');
  assert.deepEqual(candidates(d, T).map((t) => t.id), ['a']);
  assert.deepEqual(candidates(d, '2026-12-23').map((t) => t.id), ['a', 'b']);
  // Tarefa concluída ou apagada na Agenda sai do agora.
  d = chooseTask(d, 'a', 'k', at('09:06'));
  assert.equal(chosenNow({ ...d, tasks: [] }), null);
  d = finishNow(d, 'a', at('10:00'));
  assert.equal(d.tasks.find((t) => t.id === 'a')!.done, true);
  assert.equal(d.destravar.now, null);
});

test('coisa escrita na hora nunca se perde: trocar ou adiar devolve ao despejo', () => {
  let d = chooseText(base([{ id: 'a', title: 'A' }]), 'Ligar', 'k0', at('09:00'));
  assert.equal(d.destravar.dump.length, 0);
  d = chooseTask(d, 'a', 'k1', at('09:01'));
  assert.deepEqual(d.destravar.dump.map((x) => x.text), ['Ligar']);
  d = notNow(chooseText(d, 'Outra', 'k2', at('09:02')), { taskId: null, title: 'Outra', step: '', from: '', chosen: true }, T, 'k3', at('09:03'));
  assert.deepEqual(d.destravar.dump.map((x) => x.text), ['Outra', 'Ligar']);
  assert.equal(d.destravar.now, null);
});

test('despejo: palpite, destino e desfazer', () => {
  const all = destsFor(base());
  assert.deepEqual(['Ideia: presente', 'Responder o e-mail', 'Comprar ração'].map((t) => guessDest(t, all)), ['nota', 'agora', 'tarefa']);
  let d = addDump(addDump(base(), '  ', 'x', at('08:00')), 'Comprar ração', 'x', at('08:00'));
  const line = d.destravar.dump[0];
  const task = sendDump(d, 'x', 'tarefa', 'n1', at('08:01'));
  assert.deepEqual([task.destravar.dump.length, task.tasks[0].title], [0, 'Comprar ração']);
  assert.deepEqual(undoSend(task, line, 'tarefa', 'n1', null).tasks, []);
  assert.equal(sendDump(d, 'x', 'nota', 'n1', at('08:01')).notes[0].title, 'Comprar ração');
  // Agora: o que estava em agora volta ao despejo; desfazer põe tudo como antes.
  d = chooseText(d, 'Antiga', 'k', at('08:02'));
  const now = sendDump(d, 'x', 'agora', 'n1', at('08:03'));
  assert.deepEqual([now.destravar.now!.text, now.destravar.dump.map((x) => x.text)], ['Comprar ração', ['Antiga']]);
  const back = undoSend(now, line, 'agora', 'n1', d.destravar.now);
  assert.deepEqual([back.destravar.now!.text, back.destravar.dump.map((x) => x.text)], ['Antiga', ['Comprar ração']]);
  const hidden = { ...d, settings: { ...d.settings, hiddenModules: ['agenda', 'arquivo'] } };
  assert.deepEqual(destsFor(hidden), ['agora']);
  assert.equal(guessDest('Comprar ração', destsFor(hidden)), 'agora');
});

test('cronômetro: para sozinho nos 2 minutos, mesmo fechado, e continua até 12', () => {
  const t0 = Date.parse(at('09:00'));
  let r = startUnlock({ taskId: 'a', label: 'A', minutes: 2, prefs: defaultFocusPrefs(), now: t0 });
  assert.equal(unlockTick(r, t0 + 119_000), r);
  r = unlockTick(r, t0 + 3_600_000);
  assert.ok(unlockReached(r));
  assert.equal(elapsed(r, t0 + 9_000_000), 120_000);
  assert.equal(r.log.at(-1)!.at, new Date(t0 + 120_000).toISOString());
  const t1 = t0 + 3_600_000;
  const more = unlockMore(parseRun(JSON.stringify(r))!, 10, t1);
  assert.equal(unlockReached(more), false);
  const end = unlockTick(more, t1 + 700_000);
  assert.equal(elapsed(end, t1 + 999_999), 720_000);
  assert.equal(unlockId(end), unlockId(r));
  assert.equal(finishRun(end, t1 + 600_000, 's')!.minutes, 12);
  // O Foco comum não é afetado.
  const { unlock: _u, ...comum } = r;
  assert.equal('unlock' in parseRun(JSON.stringify(comum))!, false);
});

test('recompensa: até 3 começos por dia, +10 min vale a mais, sem contar duas vezes', () => {
  let d = base();
  const xp0 = baseStats(d, T);
  const s = (id: string, h: string, minutes = 2) => ({ id, at: at(h), minutes, label: 'x', taskId: null });
  assert.equal(recordStart(d, s('z', '08:00', 1)), d);
  d = recordStart(d, s('1', '09:00'));
  d = recordStart(d, s('1', '09:00'));
  assert.equal(startsOn(d, T), 1);
  d = recordStart(d, s('1', '09:00', 12));
  assert.deepEqual(rewardedStarts(d, T), { starts: 1, more: 1 });
  for (const [i, h] of ['10:00', '11:00', '12:00'].entries()) d = recordStart(d, s(String(i + 2), h, 12));
  assert.deepEqual(rewardedStarts(d, T), { starts: 3, more: 3 });
  assert.deepEqual([isRewarded(d, '3'), isRewarded(d, '4'), startsOn(d, T)], [true, false, 4]);
  const st = baseStats(d, T);
  assert.deepEqual([st.xp - xp0.xp, st.gold - xp0.gold], [45, 15]);
  assert.equal(baseStats(d, '2026-12-21').xp, xp0.xp);
});

test('travas do mês e junção entre aparelhos', () => {
  let d = base();
  assert.equal(recordBlock(d, { id: 'v', at: at('09:00'), reason: ' ', label: '', taskId: null }), d);
  d = recordBlock(d, { id: 'b1', at: at('09:00'), reason: 'Cansaço', label: 'A', taskId: null });
  assert.equal(blocksOfMonth(d, '2026-12').length, 1);
  assert.equal(blocksOfMonth(d, '2026-11').length, 0);
  // Um aparelho despeja, o outro começa: ficam os dois.
  const a = trackChanges(d, addDump(d, 'No celular', 'c', at('10:00')), at('10:00'));
  const b = trackChanges(d, addDump(d, 'No computador', 'p', at('10:01')), at('10:01'));
  assert.deepEqual(mergeData(a, b).destravar.dump.map((x) => x.id).sort(), ['c', 'p']);
});

test('ligação com o Crescer: Fazer agora leva título e frase; toda trava tem uma leitura que existe', () => {
  const t = textoById('foco-comecar-pequeno')!;
  const d = chooseText(chooseText(base(), 'Antiga', 'k0', at('09:00')), t.titulo, 'k1', at('09:01'), t.hoje);
  assert.deepEqual(d.destravar.now, { taskId: null, text: t.titulo, step: t.hoje });
  assert.deepEqual(d.destravar.dump.map((x) => x.text), ['Antiga']);
  const reads = [...REASONS.map((r) => r.id), 'outro'].map(readFor);
  assert.equal(new Set(reads).size, 7);
  for (const to of reads) {
    const [where, id] = to.split('/');
    assert.ok(where === 'metodos' ? metodoById(id) : textoById(id), to);
    assert.equal(moduleOf(to), 'crescer');
  }
  assert.ok(metodoById('gtd')!.atalhos!.some((a) => moduleOf(a.to) === 'destravar'));
});

test('padrões: motivos somados no mês, parte do dia dos começos e empate sem campeão', () => {
  let d = base();
  const block = (id: string, reason: string) => (d = recordBlock(d, { id, at: at('09:00'), reason, label: '', taskId: null }));
  block('1', 'Chato');
  block('2', 'Cansaço');
  assert.equal(leader(topReasons(d, '2026-12')), null);
  block('3', 'chato ');
  assert.deepEqual(topReasons(d, '2026-12').map((r) => r.n), [2, 1]);
  assert.equal(leader(topReasons(d, '2026-12'))!.label.toLowerCase(), 'chato');
  assert.deepEqual(topReasons(d, '2026-11'), []);
  for (const [i, h] of ['04:59', '05:00', '12:00', '17:59', '18:00'].entries()) d = recordStart(d, { id: `s${i}`, at: at(h), minutes: 2, label: '', taskId: null });
  assert.deepEqual(startPeriods(d, '2026-12').map((p) => [p.label, p.n]), [['Madrugada', 1], ['Manhã', 1], ['Tarde', 2], ['Noite', 1]]);
  assert.equal(leader(startPeriods(d, '2026-12'))!.label, 'Tarde');
  assert.deepEqual(startPeriods(d, '2026-11').map((p) => p.n), [0, 0, 0]);
  assert.equal(leader(startPeriods(d, '2026-11')), null);
});

test('Fazer junto: pet, avatar ou bonequinho; trocar e tirar', () => {
  const b = base();
  assert.equal(buddyOf(b), 'boneco');
  const avatar = { gender: 'f', skin: 'media', hair: 'preto' } as NonNullable<AppData['journey']['avatar']>;
  const on: AppData = { ...b, settings: { ...b.settings, journeyUnlockedAt: at('08:00') }, journey: { ...b.journey, avatar, equipped: { ...b.journey.equipped, pet: 'gato' } } };
  assert.deepEqual([buddyOf(on), canSwapBuddy(on)], ['pet', true]);
  assert.equal(buddyOf(swapBuddy(on)), 'avatar');
  assert.equal(buddyOf(swapBuddy(swapBuddy(on))), 'pet');
  const noPet = { ...on, journey: { ...on.journey, equipped: { ...on.journey.equipped, pet: null } } };
  assert.deepEqual([buddyOf(noPet), canSwapBuddy(noPet), swapBuddy(noPet)], ['avatar', false, noPet]);
  assert.equal(buddyOf({ ...on, settings: { ...on.settings, hiddenModules: ['jornada'] } }), 'boneco');
  assert.deepEqual([buddyOf(toggleBuddy(on)), buddyOf(toggleBuddy(toggleBuddy(on)))], [null, 'pet']);
  assert.equal(normalize({ destravar: { buddy: 'avatar' } }).destravar.buddy, 'avatar');
});

test('cena do Fazer junto: todos cabem na mesa, com dois quadros diferentes', () => {
  for (const [a, b] of [juntoDoll(), juntoAvatar({ gender: 'f', skin: 'media', hair: 'castanho' }, {}), ...PETS.map((p) => juntoPet(p.id))]) {
    assert.match(a, /^data:image\/png;base64,/);
    assert.notEqual(a, b);
  }
  const who = Array.from({ length: 34 }, () => Array<string>(30).fill('#ff0000'));
  const s = juntoScene(who, 15, 22, '#ffffff');
  assert.ok(s.length >= who.length && s.every((r) => r.length === s[0].length));
  assert.ok(s.flat().includes('#ff0000'), 'quem faz junto aparece');
});
