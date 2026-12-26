import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arrange, hideCard, showCard } from './cardLayout.ts';
import { normalize } from './data.ts';
import { BASE_ID, blocksFor, currentBlock, defaultRotinas, FREE_ID, habitsDuringDay, modelFor, normalizeRotinas, setToday, skipDay, STUDY_ID, deleteModel, blockAction, blockTime, dayCount, markBlock, markOf } from './rotinas.ts';
import { recordSession } from './practices.ts';
import { askNight, chooseNight, dayOver, daySummary, doneBlocksForXp, missionBlocks, nightFor, nightPending, routineWeek } from './rotinas.ts';
import { missionsToday } from './jornada/missions.ts';
import { baseStats } from './journey.ts';
import { weekReview } from './review.ts';

const MON = '2026-12-07';
const TUE = '2026-12-08';

function habit(id: string, extra: Record<string, unknown> = {}) {
  return { id, name: id, kind: 'ritual', days: [0, 1, 2, 3, 4, 5, 6], period: 'manha', time: '', checks: [], createdAt: '2026-01-01T00:00:00Z', ...extra };
}

test('rituais com horário viram blocos de "Todos os dias" no normalize, sem perder o hábito', () => {
  const d = normalize({ habits: [habit('fio', { time: '22:30' }), habit('agua')] });
  assert.equal(d.habits.length, 2);
  const base = d.rotinas.models.find((m) => m.id === BASE_ID)!;
  assert.deepEqual(base.blocks.map((b) => [b.start, b.end, b.link]), [['22:30', '22:45', 'habito:fio']]);
  // Dia de estudos pronto, nas segundas e quartas.
  assert.equal(modelFor(d.rotinas, MON)?.id, STUDY_ID);
  assert.equal(blocksFor(d.rotinas, MON).length, 7); // a noite entra quando você escolhe (M54.3)
  assert.equal(blocksFor(d.rotinas, TUE).length, 1);
  // Uma vez salvo, não recria.
  const again = normalize({ ...d, habits: [...d.habits, habit('novo', { time: '07:00' })] });
  assert.equal(again.rotinas.models.find((m) => m.id === BASE_ID)!.blocks.length, 1);
});

test('sem rituais com horário não cria "Todos os dias"', () => {
  assert.equal(defaultRotinas([]).models.some((m) => m.base), false);
});

test('trocar o de hoje, dia livre e pular hoje (sem adiar)', () => {
  const d = normalize({});
  let r = setToday(MON, FREE_ID)(d).rotinas;
  assert.equal(blocksFor(r, MON).length, 0);
  r = setToday(MON, STUDY_ID)({ ...d, rotinas: r }).rotinas;
  assert.deepEqual(r.overrides, {}); // voltou ao da semana
  r = skipDay(MON, true)({ ...d, rotinas: r }).rotinas;
  assert.equal(blocksFor(r, MON).length, 0);
  assert.equal(blocksFor(r, '2026-12-09').length, 6); // quarta seguinte normal
});

test('bloco de agora, inclusive passando da meia-noite', () => {
  const b = [{ id: 'a', start: '23:00', end: '00:30', name: 'Dormir', link: '', color: '' }];
  assert.equal(currentBlock(b, 23 * 60 + 10)?.id, 'a');
  assert.equal(currentBlock(b, 22 * 60), undefined);
});

test('faixa "Durante o dia": só hábitos sem horário e fora dos blocos', () => {
  const d = normalize({ habits: [habit('fio', { time: '22:30' }), habit('agua', { kind: 'construir' }), habit('refri', { kind: 'abandonar', days: [] })] });
  assert.deepEqual(habitsDuringDay(d.habits, d.rotinas, MON).map((h) => h.id), ['agua', 'refri']);
});

test('apagar modelo limpa a semana; normalize descarta lixo', () => {
  const d = normalize({});
  assert.deepEqual(deleteModel(STUDY_ID)(d).rotinas.week, ['', '', '', '', '', '', '']);
  const r = normalizeRotinas({ models: [{ id: 'x', blocks: [{ id: 'b', start: '99:00' }] }], week: ['x', 'nada'] }, []);
  assert.equal(r.models[0].blocks[0].start, '08:00');
  assert.deepEqual(r.week, ['x', '', '', '', '', '', '']);
});

test('cartão que começa oculto: aparece ao ligar e continua ligado depois de mexer em outro', () => {
  const cards = [{ id: 'rotina', label: 'Rotina', off: true }, { id: 'hoje', label: 'Hoje' }];
  assert.deepEqual(arrange(cards, undefined).shown.map((c) => c.id), ['hoje']);
  const on = showCard(cards, undefined, 'rotina');
  assert.deepEqual(arrange(cards, on).shown.map((c) => c.id), ['rotina', 'hoje']);
  const other = hideCard(cards, undefined, 'hoje');
  assert.deepEqual(arrange(cards, other).shown.map((c) => c.id), []);
});

// ── M54.2: feito ✓ e pulei ──

test('feito e pulei por dia; bloco de hábito marca e desmarca o hábito; livre não conta', () => {
  let d = normalize({ habits: [habit('fio', { time: '22:30' })] });
  const blocks = blocksFor(d.rotinas, MON);
  const fio = blocks.find((b) => b.link === 'habito:fio')!;
  const livre = blocks.find((b) => !b.link)!;
  d = markBlock(MON, fio, 'feito')(d);
  assert.equal(markOf(d.rotinas, MON, fio.id), 'feito');
  assert.ok(d.habits[0].checks.includes(MON));
  d = markBlock(MON, livre, 'pulei')(d);
  // Livres não entram na conta: 7 blocos, 3 livres → 4 (a noite ainda não foi escolhida).
  assert.deepEqual(dayCount(d.rotinas, MON), { done: 1, skipped: 0, total: 4 });
  d = markBlock(MON, fio, undefined)(d);
  assert.equal(d.habits[0].checks.includes(MON), false);
  assert.equal(markOf(d.rotinas, TUE, fio.id), undefined); // guardado por dia
  // Sobrevive ao normalize (backup); lixo some.
  const n = normalize({ ...d, rotinas: { ...d.rotinas, marks: { ...d.rotinas.marks, x: { a: 'feito' }, [TUE]: { b: 'talvez' } } } });
  assert.deepEqual(n.rotinas.marks, { [MON]: { [livre.id]: 'pulei' } });
});

test('concluir a prática marca o bloco ligado; botão abre a ferramenta', () => {
  let d = normalize({});
  const along = blocksFor(d.rotinas, MON).find((b) => b.link === 'pratica:alongamento')!;
  d = recordSession({ type: 'alongamento', sub: 'lombar', title: 'Lombar', minutes: 10 }, MON)(d);
  assert.equal(markOf(d.rotinas, MON, along.id), 'feito');
  assert.deepEqual(blockAction(along), { label: 'Começar', to: 'nucleo/pratica/alongamento' });
  assert.equal(blockAction({ ...along, link: 'lista:l1' }).label, 'Abrir lista');
  assert.equal(blockAction({ ...along, link: 'sono' }).to, 'saude/sono');
  assert.equal(blockAction({ ...along, link: '' }).label, 'Marcar');
});

test('tempo que falta no bloco, inclusive passando da meia-noite', () => {
  const b = { id: 'x', start: '23:30', end: '00:30', name: 'x', link: '', color: '' };
  assert.deepEqual(blockTime(b, 0), { left: 30, pct: 50 });
  assert.deepEqual(blockTime({ ...b, start: '17:45', end: '18:00' }, 17 * 60 + 48), { left: 12, pct: 20 });
});

// ── M54.3: noites, resumo, Revisão e Missões ──

const hm = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

test('fechamento com opções: pergunta às 21:30 e a escolha monta os blocos da noite', () => {
  let d = normalize({});
  assert.equal(nightPending(d.rotinas, MON), true);
  assert.equal(askNight(d.rotinas, MON, hm('20:00')), false);
  assert.equal(askNight(d.rotinas, MON, hm('21:30')), true);
  assert.equal(askNight(d.rotinas, TUE, hm('22:00')), false); // sem modelo na terça
  d = chooseNight(MON, 'rot-noite-curta')(d);
  assert.equal(nightFor(d.rotinas, MON)?.name, 'Noite curta');
  assert.equal(askNight(d.rotinas, MON, hm('21:40')), false);
  assert.deepEqual(blocksFor(d.rotinas, MON).slice(-2).map((b) => b.start), ['22:00', '22:30']);
  d = chooseNight(MON, 'rot-noite-longa')(d);
  assert.deepEqual(blocksFor(d.rotinas, MON).slice(-3).map((b) => b.name), ['Série, filme ou celular', 'Preparar para dormir', 'Sem celular']);
  // A escolha vale só para aquele dia e sobrevive ao backup.
  assert.equal(nightPending(d.rotinas, '2026-12-09'), true);
  assert.deepEqual(normalize(d).rotinas.nights, { [MON]: 'rot-noite-longa' });
});

test('blocos acabaram antes das 21:30: já pergunta a noite; uma noite só entra sozinha', () => {
  const d = normalize({});
  const m = d.rotinas.models.find((x) => x.id === STUDY_ID)!;
  const short = { ...d, rotinas: { ...d.rotinas, models: d.rotinas.models.map((x) => (x.id === STUDY_ID ? { ...m, blocks: m.blocks.slice(0, 2) } : x)) } };
  assert.equal(askNight(short.rotinas, MON, hm('19:00')), true);
  const one = { ...d.rotinas, models: d.rotinas.models.map((x) => (x.id === STUDY_ID ? { ...m, nights: m.nights.slice(1) } : x)) };
  assert.equal(nightPending(one, MON), false);
  assert.equal(blocksFor(one, MON).at(-1)?.name, 'Sem celular');
});

test('Dia de estudos antigo (de antes das noites) troca o bloco das 22:00 pelas duas noites', () => {
  const old = normalizeRotinas(
    { models: [{ id: STUDY_ID, name: 'Dia de estudos', blocks: [{ id: 'rot-e6', start: '21:30', end: '22:00', name: 'Banho' }, { id: 'rot-e7', start: '22:00', end: '23:00', name: 'Preparar para dormir', link: 'sono' }] }], week: ['', STUDY_ID] },
    [],
  );
  assert.deepEqual(old.models[0].blocks.map((b) => b.id), ['rot-e6']);
  assert.deepEqual(old.models[0].nights.map((n) => n.name), ['Noite longa', 'Noite curta']);
  assert.equal(old.models[0].nightAt, '21:30');
  // Modelo que já tem noites (mesmo vazias) não muda.
  const kept = normalizeRotinas({ models: [{ id: STUDY_ID, blocks: [], nights: [] }] }, []);
  assert.deepEqual(kept.models[0].nights, []);
});

test('resumo do dia, sem culpa: "Hoje: X de Y blocos" depois que o último bloco começa', () => {
  let d = chooseNight(MON, 'rot-noite-curta')(normalize({}));
  const bs = blocksFor(d.rotinas, MON);
  d = markBlock(MON, bs[0], 'feito')(d);
  d = markBlock(MON, bs[1], 'pulei')(d);
  assert.equal(dayOver(d.rotinas, MON, hm('22:10')), false);
  assert.equal(dayOver(d.rotinas, MON, hm('22:30')), true);
  // Não livres: alongamento, meditação, estudos e preparar para dormir.
  assert.equal(daySummary(d.rotinas, MON), 'Hoje: 1 de 4 blocos');
  // Noite ainda não escolhida: não é fim do dia.
  assert.equal(dayOver(normalize({}).rotinas, MON, hm('23:00')), false);
});

test('Revisão semanal: blocos feitos, o que nunca pula e o mais pulado', () => {
  let d = normalize({});
  const WED = '2026-12-09';
  for (const day of [MON, WED]) {
    const bs = blocksFor(d.rotinas, day);
    d = markBlock(day, bs.find((b) => b.name === 'Alongamento')!, 'feito')(d);
    d = markBlock(day, bs.find((b) => b.link === 'estudos')!, 'pulei')(d);
  }
  const w = routineWeek(d.rotinas, MON, '2026-12-13', '2026-12-14');
  assert.equal(w.total, 6); // 3 por dia (alongamento, meditação, estudos)
  assert.equal(w.done, 2);
  assert.deepEqual(w.never.map((x) => x.name), ['Alongamento']);
  assert.equal(w.mostSkipped?.name, 'Estudos, pesquisas, sem pressão');
  // Hoje só conta o que já foi marcado.
  assert.equal(routineWeek(d.rotinas, MON, WED, WED).total, 3 + 2);
  assert.equal(weekReview(d, MON, '2026-12-14').routines.done, 2);
});

test('Missões: blocos que pedem algo viram missão; marcar dá XP; livres e de hábito não duplicam', () => {
  let d = normalize({ habits: [habit('fio', { time: '22:30' })] });
  const ids = missionsToday(d, MON).filter((m) => m.kind === 'rotina').map((m) => m.id);
  assert.deepEqual(ids, ['r:rot-e1', 'r:rot-e2', 'r:rot-e4']);
  assert.ok(missionsToday(d, MON).some((m) => m.id === 'h:fio')); // o hábito segue como missão dele
  assert.equal(missionBlocks(d.rotinas, TUE).length, 0);
  const before = baseStats(d, MON).xp;
  const bs = blocksFor(d.rotinas, MON);
  d = markBlock(MON, bs.find((b) => b.id === 'rot-e4')!, 'feito')(d);
  d = markBlock(MON, bs.find((b) => b.id === 'rot-e3')!, 'feito')(d); // livre: sem XP
  assert.equal(doneBlocksForXp(d.rotinas, MON), 1);
  assert.equal(baseStats(d, MON).xp - before, 5);
  assert.equal(missionsToday(d, MON).find((m) => m.id === 'r:rot-e4')?.done, true);
});

// ── M54.5: sincronia com Agenda, Saúde e Carreira ──
import type { AppData } from './types.ts';
import { adjustBlock, adjustPieces, conflictsFor, dayLine, outsideFor, unadjustBlock } from './rotinas.ts';

function syncData(): AppData {
  const d = normalize({});
  const ev = (id: string, time: string, origin?: string) => ({ id, title: id, date: MON, time, location: '', description: '', ...(origin ? { origin } : {}) });
  return {
    ...d,
    events: [
      ev('Reunião com o time', '19:00'),
      ev('1:1 com a chefe', '17:30', 'carreira/abrir-m-1'),
      ev('Dentista', '08:00', 'saude/abrir-c-1'),
      ev('Estudar: curso', '18:30', 'ciclos/semana/2026-12-07'),
      ev('Lembrete', '10:00', 'notas/abrir-n1'),
      ev('Dia todo', ''),
      { ...ev('Outro dia', '19:00'), date: TUE },
    ],
    health: { ...d.health, meds: [{ id: 'vd', name: 'Vitamina D', dose: '1 cápsula', times: ['18:15'], days: [0, 1, 2, 3, 4, 5, 6], start: '2026-01-01', end: null, notes: '', remind: true, every: null, first: '18:15', forDays: null, cycle: null, stock: null, createdAt: '' }] },
  };
}

test('blocos de fora: Agenda, Saúde e Carreira com horário; cronograma, notas e dia todo ficam de fora', () => {
  const out = outsideFor(syncData(), MON);
  assert.deepEqual(out.map((o) => [o.start, o.name, o.source, o.kind]), [
    ['08:00', 'Dentista', 'Saúde', 'evento'],
    ['17:30', '1:1 com a chefe', 'Carreira', 'evento'],
    ['18:15', 'Vitamina D', 'Saúde', 'remedio'],
    ['19:00', 'Reunião com o time', 'Agenda', 'evento'],
  ]);
  assert.equal(out[3].end, '19:30');
  assert.equal(out[3].to, 'agenda/hoje');
  assert.equal(out[1].to, 'carreira/abrir-m-1');
});

test('não são copiados: os blocos da rotina continuam os mesmos e a linha do dia junta tudo por horário', () => {
  const d = syncData();
  const blocks = blocksFor(d.rotinas, MON);
  const line = dayLine(blocks, outsideFor(d, MON));
  assert.equal(line.length, blocks.length + 4);
  assert.equal(d.rotinas.models.find((m) => m.id === STUDY_ID)!.blocks.length, 6);
  // 17:30: o bloco da rotina vem antes do de fora no empate.
  const i = line.findIndex((x) => x.kind === 'fora' && x.o.start === '17:30');
  assert.equal(line[i - 1].kind, 'bloco');
});

test('conflito: compromisso em cima de bloco que pede algo; livre, remédio e bloco marcado não avisam', () => {
  const d = syncData();
  const blocks = blocksFor(d.rotinas, MON);
  const out = outsideFor(d, MON);
  const cs = conflictsFor(blocks, out);
  assert.deepEqual(cs.map((c) => [c.outside.name, c.block.name]), [
    ['1:1 com a chefe', 'Alongamento'],
    ['1:1 com a chefe', 'Meditação guiada para relaxar a mente'],
    ['Reunião com o time', 'Estudos, pesquisas, sem pressão'],
  ]);
  const marked = conflictsFor(blocks, out, { 'rot-e1': 'feito' });
  assert.equal(marked.length, 2);
});

test('Ajustar: divide no meio, divide e empurra o resto no fim, empurra tudo no começo', () => {
  assert.deepEqual(adjustPieces({ start: '18:30', end: '20:00' }, { start: '19:00', end: '19:30' }), [{ start: '18:30', end: '19:00' }, { start: '19:30', end: '20:00' }]);
  assert.deepEqual(adjustPieces({ start: '18:30', end: '20:00' }, { start: '19:50', end: '20:20' }), [{ start: '18:30', end: '19:50' }, { start: '20:20', end: '20:30' }]);
  assert.deepEqual(adjustPieces({ start: '17:30', end: '17:45' }, { start: '17:30', end: '18:00' }), [{ start: '18:00', end: '18:15' }]);
});

test('Ajustar vale só no dia; os pedaços dividem a marca e contam como um bloco; dá para voltar', () => {
  let d = syncData();
  const study = blocksFor(d.rotinas, MON).find((b) => b.link === 'estudos')!;
  const before = dayCount(d.rotinas, MON).total;
  d = adjustBlock(MON, study, { start: '19:00', end: '19:30' })(d);
  const pieces = blocksFor(d.rotinas, MON).filter((b) => b.link === 'estudos');
  assert.deepEqual(pieces.map((b) => [b.id, b.start, b.end]), [['rot-e4', '18:30', '19:00'], ['rot-e4~2', '19:30', '20:00']]);
  assert.deepEqual(pieces[0].moved, { start: '18:30', end: '20:00' });
  assert.equal(dayCount(d.rotinas, MON).total, before);
  assert.equal(conflictsFor(blocksFor(d.rotinas, MON), outsideFor(d, MON)).filter((c) => c.block.link === 'estudos').length, 0);
  // Outro dia com o mesmo modelo não muda.
  assert.equal(blocksFor(d.rotinas, '2026-12-09').find((b) => b.link === 'estudos')!.end, '20:00');
  // Marcar o 2º pedaço marca o bloco inteiro.
  d = markBlock(MON, pieces[1], 'feito')(d);
  assert.equal(markOf(d.rotinas, MON, 'rot-e4'), 'feito');
  assert.equal(markOf(d.rotinas, MON, 'rot-e4~2'), 'feito');
  assert.equal(dayCount(d.rotinas, MON).done, 1);
  assert.equal(missionBlocks(d.rotinas, MON).filter((b) => b.link === 'estudos').length, 1);
  // Guardado no backup e de volta ao modelo.
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(d))).rotinas.moves, d.rotinas.moves);
  d = unadjustBlock(MON, 'rot-e4~2')(d);
  assert.deepEqual(d.rotinas.moves, {});
  assert.equal(blocksFor(d.rotinas, MON).filter((b) => b.link === 'estudos').length, 1);
});

test('normalize: moves com valor padrão e lixo descartado', () => {
  assert.deepEqual(normalize({}).rotinas.moves, {});
  const r = normalizeRotinas({ models: [], moves: { '2026-12-07': { a: [{ start: '10:00', end: '11:00' }, { start: 'x' }] }, ruim: { a: [] } } }, []);
  assert.deepEqual(r.moves, { '2026-12-07': { a: [{ start: '10:00', end: '11:00' }] } });
});

// ── Ajustes do M54: Empurrar tudo e blocos flexíveis ────────────────────────
import { blockWhen, dayMoved, isAnytime, pushRest, pushTargets, resetDay, saveModel, timedBlocks } from './rotinas.ts';

test('Empurrar tudo: move só os que faltam; marcados, já acabados e blocos de fora ficam', () => {
  let d = syncData();
  // 18:10: alongamento e meditação acabaram; tempo livre (18:00–18:30) está em andamento.
  d = markBlock(MON, blocksFor(d.rotinas, MON).find((b) => b.id === 'rot-e6')!, 'feito')(d);
  const ids = pushTargets(d.rotinas, MON, 18 * 60 + 10).map((b) => b.id);
  assert.deepEqual(ids, ['rot-e3', 'rot-e4', 'rot-e5']);
  const outsideBefore = outsideFor(d, MON);
  d = pushRest(MON, 30, 18 * 60 + 10)(d);
  const at = (id: string) => blocksFor(d.rotinas, MON).find((b) => b.id === id)!;
  assert.deepEqual([at('rot-e1').start, at('rot-e3').start, at('rot-e4').start, at('rot-e4').end, at('rot-e6').start], ['17:30', '18:30', '19:00', '20:30', '21:30']);
  assert.deepEqual(at('rot-e4').moved, { start: '18:30', end: '20:00' });
  assert.deepEqual(outsideFor(d, MON), outsideBefore);
  assert.equal(dayMoved(d.rotinas, MON), true);
  // Só neste dia; e dá para voltar tudo ao horário do modelo.
  assert.equal(blocksFor(d.rotinas, '2026-12-09').find((b) => b.id === 'rot-e4')!.start, '18:30');
  d = resetDay(MON)(d);
  assert.equal(dayMoved(d.rotinas, MON), false);
  assert.equal(at('rot-e4').start, '18:30');
});

test('Empurrar tudo num bloco dividido move só o pedaço que falta', () => {
  let d = syncData();
  const study = blocksFor(d.rotinas, MON).find((b) => b.link === 'estudos')!;
  d = adjustBlock(MON, study, { start: '19:00', end: '19:30' })(d);
  d = pushRest(MON, 15, 19 * 60 + 10)(d);
  assert.deepEqual(d.rotinas.moves[MON]['rot-e4'], [{ start: '18:30', end: '19:00' }, { start: '19:45', end: '20:15' }]);
});

test('blocos flexíveis: "entre X e Y" e "quando der" não empurram, não conflitam e não seguram o fim do dia', () => {
  let d = syncData();
  const m = modelFor(d.rotinas, MON)!;
  d = saveModel({
    ...m,
    blocks: [
      ...m.blocks,
      { id: 'f1', start: '18:45', end: '20:00', name: 'Cozinhar', link: 'lista:x', color: '#f59e0b', flex: 'janela' },
      { id: 'f2', start: '23:00', end: '23:30', name: 'Ligar para a mãe', link: 'lista:y', color: '#f472b6', flex: 'quando' },
    ],
  })(d);
  const blocks = blocksFor(d.rotinas, MON);
  const f1 = blocks.find((b) => b.id === 'f1')!;
  const f2 = blocks.find((b) => b.id === 'f2')!;
  assert.equal(blockWhen(f1), 'entre 18:45 e 20:00');
  assert.equal(blockWhen(f2), 'quando der');
  assert.equal(isAnytime(f2), true);
  // Hora marcada primeiro; "entre" só quando não há outro; "quando der" nunca é o de agora.
  assert.equal(currentBlock(blocks, 19 * 60)?.id, 'rot-e4');
  assert.equal(currentBlock(blocks.filter((b) => b.id !== 'rot-e4'), 19 * 60)?.id, 'f1');
  assert.equal(currentBlock(blocks, 23 * 60 + 10)?.id === 'f2', false);
  // Linha do dia sem "quando der"; conflito (reunião 19:00) só no bloco de hora marcada.
  assert.equal(dayLine(blocks, []).some((x) => x.kind === 'bloco' && x.b.id === 'f2'), false);
  assert.equal(timedBlocks(blocks).length, blocks.length - 1);
  assert.deepEqual(conflictsFor(blocks, outsideFor(d, MON)).map((c) => c.block.id).includes('f1'), false);
  // Empurrar não mexe neles; e contam no "X de Y".
  assert.equal(pushTargets(d.rotinas, MON, 18 * 60).some((b) => b.flex), false);
  assert.equal(dayCount(d.rotinas, MON).total, 5); // alongamento, meditação, estudos + os dois flexíveis
  // "Quando der" às 23:00 não impede o fim do dia (o modelo tem noite pendente: escolhe a curta).
  d = chooseNight(MON, m.nights[1].id)(d);
  const lastTimed = Math.max(...timedBlocks(blocksFor(d.rotinas, MON)).map((b) => toMinT(b.start)));
  assert.equal(dayOver(d.rotinas, MON, lastTimed), true);
  // Guardado no backup.
  const back = normalize(JSON.parse(JSON.stringify(d))).rotinas.models.find((x) => x.id === m.id)!;
  assert.deepEqual(back.blocks.filter((b) => b.flex).map((b) => b.flex), ['janela', 'quando']);
  assert.equal(normalizeRotinas({ models: [{ id: 'a', blocks: [{ id: 'b', flex: 'outro' }] }] }, []).models[0].blocks[0].flex, undefined);
});

const toMinT = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

test('começo leve: âncoras cobram, os outros blocos são opcionais (só contam quando feitos) e acaba em 2 semanas', async () => {
  const { anchorChoices, endLight, isOptional, lightDaysLeft, lightOn, restartLight, setAnchors } = await import('./rotinas.ts');
  let d = normalize({});
  d = restartLight(MON)(d);
  assert.equal(lightOn(d.rotinas, MON), true);
  assert.equal(lightDaysLeft(d.rotinas, MON), 14);
  assert.equal(lightOn(d.rotinas, '2026-12-21'), false); // 14 dias depois
  const before = dayCount(d.rotinas, MON);
  // Sem âncoras: nada muda.
  assert.equal(blocksFor(d.rotinas, MON).some((b) => isOptional(d.rotinas, MON, b)), false);
  const choices = anchorChoices(d.rotinas);
  assert.ok(choices.length >= 3);
  d = setAnchors([choices[0].name, ` ${choices[1].name.toUpperCase()} `])(d);
  assert.deepEqual(d.rotinas.light.anchors, [choices[0].key, choices[1].key]);
  const c = dayCount(d.rotinas, MON);
  assert.ok(c.total < before.total);
  // Opcional feito entra na conta; pulei num opcional não cobra.
  const opt = blocksFor(d.rotinas, MON).find((b) => isOptional(d.rotinas, MON, b))!;
  assert.equal(dayCount(markBlock(MON, opt, 'pulei')(d).rotinas, MON).total, c.total);
  const done = markBlock(MON, opt, 'feito')(d);
  assert.deepEqual([dayCount(done.rotinas, MON).done, dayCount(done.rotinas, MON).total], [c.done + 1, c.total + 1]);
  assert.equal(routineWeek(markBlock(MON, opt, 'pulei')(d).rotinas, MON, MON, TUE).mostSkipped, undefined);
  // Depois das 2 semanas (ou encerrado), tudo conta.
  assert.equal(blocksFor(d.rotinas, '2026-12-21').some((b) => isOptional(d.rotinas, '2026-12-21', b)), false);
  assert.equal(dayCount(endLight()(d).rotinas, MON).total, before.total);
  // Guardado no backup; sem dado, começa hoje.
  const back = normalize(JSON.parse(JSON.stringify(d))).rotinas.light;
  assert.deepEqual(back, d.rotinas.light);
  assert.equal(normalizeRotinas({ models: [] }, []).light.off, false);
});

// ── Aprender com o uso (bloco pulado) ──
import { applyTip, routineTips, tipTime } from './rotinas.ts';

const E4 = normalize({}).rotinas.models.find((m) => m.id === STUDY_ID)!.blocks.find((b) => b.id === 'rot-e4')!;

test('bloco pulado 2 vezes no mesmo horário vira sugestão de +30 min; Mudar muda o modelo e o Agora não antigo esconde', () => {
  const WED2 = '2026-12-09';
  let d = normalize({});
  d = markBlock(MON, E4, 'pulei')(d);
  d = markBlock(WED2, E4, 'pulei')(d);
  const tips = routineTips(d.rotinas, MON, '2026-12-13', '2026-12-14');
  assert.equal(tips.length, 1);
  const t = tips[0];
  // Estudos 18:30–20:00: o Descanso começa às 20:00, então o fim fica e o bloco encurta.
  assert.deepEqual([t.start, t.newStart, t.newEnd], ['18:30', '19:00', '20:00']);
  assert.deepEqual([t.name, t.skipped, t.total], ['Estudos, pesquisas, sem pressão', 2, 2]);
  // Mudar: o modelo passa a 19:00 e a sugestão não volta.
  const after = applyTip(t, '2026-12-13')(d);
  const b = after.rotinas.models.find((m) => m.id === STUDY_ID)!.blocks.find((x) => x.id === 'rot-e4')!;
  assert.deepEqual([b.start, b.end], ['19:00', '20:00']);
  assert.equal(routineTips(after.rotinas, MON, '2026-12-13', '2026-12-14').length, 0);
  // "Agora não" de antes do M53.2 (guardado na rotina) continua valendo.
  assert.equal(routineTips({ ...d.rotinas, tips: [t.key] }, MON, '2026-12-13', '2026-12-14').length, 0);
  // Volta normalizado (backup).
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(after))).rotinas.tips, ['rot-e4>2026-12-13']);
  // Pulado de novo depois da mudança: volta a contar (a partir de 19:00).
  let later = markBlock('2026-12-14', E4, 'pulei')(after);
  later = markBlock('2026-12-16', E4, 'pulei')(later);
  assert.equal(routineTips(later.rotinas, '2026-12-14', '2026-12-20', '2026-12-21')[0]?.start, '19:00');
});

test('uma vez só, feito na maioria ou bloco livre não viram sugestão', () => {
  let d = normalize({});
  d = markBlock(MON, E4, 'pulei')(d);
  assert.equal(routineTips(d.rotinas, MON, '2026-12-13', '2026-12-14').length, 0);
  assert.equal(normalize({}).rotinas.tips.length, 0);
});

test('tipTime: anda junto se houver espaço; sem espaço, nada', () => {
  const b = { id: 'x', start: '07:00', end: '07:30', name: 'x', link: 'sono', color: '#fff' };
  assert.deepEqual(tipTime(b, undefined), { start: '07:30', end: '08:00' });
  assert.equal(tipTime({ ...b, end: '07:15' }, { ...b, id: 'y', start: '07:15', end: '08:00' }), undefined);
});

import { outsideSoon } from './rotinas.ts';

test('cartão do Início: compromisso de fora acontecendo ou em menos de 30 min; remédio não entra', () => {
  const out = outsideFor(syncData(), MON);
  const at = (hm: string) => outsideSoon(out, toMinT(hm)).map((o) => o.name);
  assert.deepEqual(at('17:00'), []); // 1:1 às 17:30 começa em 30 min: ainda não
  assert.deepEqual(at('17:05'), ['1:1 com a chefe']);
  assert.deepEqual(at('17:50'), ['1:1 com a chefe']); // acontecendo
  assert.deepEqual(at('18:10'), []); // Vitamina D às 18:15 é remédio
  assert.deepEqual(at('18:45'), ['Reunião com o time']);
  assert.deepEqual(at('19:30'), []); // acabou
});


import { activeHabits } from './rotinas.ts';
test('escolher hábito na rotina: pausados e arquivados ficam de fora', () => {
  const d = normalize({
    habits: [
      habit('nfp', { kind: 'construir' }),
      habit('treino', { kind: 'construir', pauses: [{ from: '2026-12-01', to: null }] }),
      habit('velho', { archivedAt: '2026-11-01' }),
      habit('fio', { time: '22:30' }),
      habit('voltou', { pauses: [{ from: '2026-11-01', to: '2026-11-10' }] }),
    ],
  });
  assert.deepEqual(activeHabits(d.habits, MON).map((h) => h.id), ['nfp', 'fio', 'voltou']);
  assert.deepEqual(activeHabits(d.habits, MON, true).map((h) => h.id), ['nfp', 'voltou']);
});
