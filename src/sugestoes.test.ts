import test from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import { startFreeDay } from './diaLivre.ts';
import { countHomeSug, homeSugsLeft, setLearn, setSuggestOn, snoozeSug } from './profile.ts';
import { currentBlock, markBlock, saveModel, setWeekDay, skipDay, STUDY_ID, toMin } from './rotinas.ts';
import { notSo, undoOf } from './sabe.ts';
import { routineSugs } from './sugestoes.ts';
import type { AppData, PracticeSession, PracticeType, RoutineBlock } from './types.ts';
import { addDays, fromISO } from './utils.ts';

const TODAY = '2026-12-26'; // sábado
const ago = (n: number) => addDays(TODAY, -n);
const at = (day: string, time: string) => { const d = fromISO(day); d.setHours(Number(time.slice(0, 2)), Number(time.slice(3)), 0, 0); return d.toISOString(); };
/** Uma prática que terminou às `end`. */
const did = (day: string, end: string, type: PracticeType = 'meditacao', minutes = 15): PracticeSession => ({
  id: `${type}${day}`, date: day, type, sub: '', title: type, minutes, km: null, sets: null, volume: null, feel: null, createdAt: at(day, end),
});
/** O "Dia de estudos" de fábrica (seg e qua), sem o começo leve: alongar 17:30, meditar 17:45, estudos 18:30–20:00, o resto livre. */
const base = (extra: Partial<AppData> = {}): AppData => {
  const d = normalize({});
  return { ...d, rotinas: { ...d.rotinas, light: { ...d.rotinas.light, off: true } }, ...extra };
};
const run = (d: AppData, ...fns: ((d: AppData) => AppData)[]) => fns.reduce((x, f) => f(x), d);
const study = (d: AppData) => d.rotinas.models.find((m) => m.id === STUDY_ID)!;
const block = (d: AppData, id: string) => study(d).blocks.find((b) => b.id === id)!;
const ids = (d: AppData, today = TODAY) => routineSugs(d, today).map((s) => s.id);
const mondays = [5, 12, 19, 26, 33].map(ago); // 21/12, 14/12…
const skipAll = (day: string) => (d: AppData) => ['rot-e1', 'rot-e2', 'rot-e4'].reduce((x, id) => markBlock(day, block(x, id), 'pulei')(x), d);
const doAll = (day: string) => (d: AppData) => ['rot-e1', 'rot-e2', 'rot-e4'].reduce((x, id) => markBlock(day, block(x, id), 'feito')(x), d);

test('sem registros, nenhuma sugestão', () => assert.deepEqual(ids(base()), []));

test('horário: medita às 22:00, na rotina está 17:45; aceitar muda o bloco e Desfazer volta', () => {
  const d = base({ sessions: [1, 2, 3, 4].map((n) => did(ago(n), '22:15')) });
  const [s, ...rest] = routineSugs(d, TODAY);
  assert.equal(rest.length, 0);
  assert.deepEqual([s.id, s.kind, s.where, s.before, s.after, s.label], ['bloco:rot-e2', 'horario', 'Dia de estudos', '17:45 a 18:00', '22:00 a 22:15', 'Mudar para 22:00']);
  assert.equal(s.why, 'Você costuma meditar por volta das **22:00** (4 de 4 vezes). Na rotina está **17:45**.');
  const after = s.apply(d);
  assert.deepEqual([block(after, 'rot-e2').start, block(after, 'rot-e2').end], ['22:00', '22:15']);
  assert.deepEqual(ids(after), []);
  // Desfazer tira só a mudança: o que foi marcado depois fica.
  const later = markBlock(TODAY, block(after, 'rot-e1'), 'feito')(after);
  const back = undoOf(d, s.apply)(later);
  assert.deepEqual([block(back, 'rot-e2').start, back.rotinas.tips, back.rotinas.marks[TODAY]], ['17:45', [], { 'rot-e1': 'feito' }]);
});

test('horário: não sugere em cima de outro bloco com ligação, nem de madrugada; tempo livre pode', () => {
  assert.deepEqual(ids(base({ sessions: [1, 2, 3, 4].map((n) => did(ago(n), '19:15')) })), []); // estudos, 18:30 a 20:00
  assert.deepEqual(ids(base({ sessions: [1, 2, 3, 4].map((n) => did(ago(n), '01:15')) })), []);
  const d = base({ sessions: [1, 2, 3, 4].map((n) => did(ago(n), '20:45')) }); // no meio do descanso, 20:00 a 21:30
  const after = routineSugs(d, TODAY)[0].apply(d);
  // E no meio do tempo livre, quem está valendo é o bloco com ligação.
  assert.equal(currentBlock([...study(after).blocks].sort((a, b) => toMin(a.start) - toMin(b.start)), toMin('20:35'))?.id, 'rot-e2');
});

test('troca de dia: segunda quase toda pulada passa para o próximo dia sem rotina que não é cheio', () => {
  const d = run(base(), ...mondays.slice(0, 4).map(skipAll), doAll(mondays[4]));
  const s = routineSugs(d, TODAY).find((x) => x.kind === 'dia')!;
  assert.deepEqual([s.id, s.title, s.before, s.after], [`dia:${STUDY_ID}:1`, 'Passar o Dia de estudos para a terça', 'segunda', 'terça']);
  assert.equal(s.why, 'Em **4 de 5 segundas** você pulou quase tudo. A terça está sem rotina.');
  assert.deepEqual(s.apply(d).rotinas.week, ['', '', STUDY_ID, STUDY_ID, '', '', '']);
  // Terça cheia no perfil: quarta já tem rotina, vai para a quinta.
  const busy = { ...d, profile: { ...d.profile, about: { ...d.profile.about, rhythm: { ...d.profile.about.rhythm, busy: [2] } } } };
  assert.equal(routineSugs(busy, TODAY).find((x) => x.kind === 'dia')?.after, 'quinta');
  // "Pular a rotina de hoje" também conta como dia pulado.
  assert.ok(ids(run(base(), ...mondays.slice(0, 3).map((x) => skipDay(x, true)))).includes(`dia:${STUDY_ID}:1`));
  // Pular um bloco só não é o dia inteiro, e 2 segundas ainda é pouco.
  assert.ok(!ids(run(base(), ...mondays.map((x) => markBlock(x, block(base(), 'rot-e1'), 'pulei')))).some((x) => x.startsWith('dia:')));
  assert.ok(!ids(run(base(), ...mondays.slice(0, 2).map(skipAll))).some((x) => x.startsWith('dia:')));
  // Semana cheia: não há para onde passar.
  assert.ok(!ids(run(d, ...[0, 2, 4, 5, 6].map((wd) => setWeekDay(wd, STUDY_ID)))).includes(`dia:${STUDY_ID}:1`));
});

test('bloco pulado: meia hora depois, e some quando já há sugestão de horário para o mesmo bloco', () => {
  const skip = (d: AppData) => run(d, markBlock(ago(5), block(d, 'rot-e4'), 'pulei'), markBlock(ago(3), block(d, 'rot-e4'), 'pulei'));
  const d = skip(base());
  const [s] = routineSugs(d, TODAY);
  assert.deepEqual([s.id, s.kind, s.after], ['bloco:rot-e4', 'pulado', '19:00 a 20:00']);
  assert.match(s.why, /\*\*2 vezes\*\* às \*\*18:30\*\* nos últimos 7 dias/);
  assert.deepEqual(ids(s.apply(d)), []);
  const focus = [1, 2, 3, 4].map((n) => ({ id: `f${n}`, mode: 'crono' as const, topicId: null, label: 'Inglês', startedAt: at(ago(n), '13:15'), endedAt: at(ago(n), '14:00'), minutes: 45, log: [] }));
  const both = skip(base({ study: { ...base().study, focus } }));
  assert.deepEqual(routineSugs(both, TODAY).map((x) => [x.id, x.kind]), [['bloco:rot-e4', 'horario']]);
});

test('bloco novo: caminha às quintas, sem rotina no dia, cria o modelo; num modelo, só se valer para os dias dele', () => {
  const thursdays = [2, 9, 16, 23].map(ago); // 24/12, 17/12…
  const d = base({ sessions: thursdays.map((x) => did(x, '19:00', 'caminhada', 30)) });
  const [s] = routineSugs(d, TODAY);
  assert.deepEqual([s.id, s.title, s.where, s.after], ['novo:caminhada', 'Pôr caminhada na quinta', 'Dia de caminhada (modelo novo) · quinta', 'Caminhada, 18:30 a 19:00']);
  assert.equal(s.why, 'Você caminhou em **4 de 4 quintas**, quase sempre por volta das **18:30**, e ela não está na rotina.');
  const after = s.apply(d);
  const fresh = after.rotinas.models.find((m) => m.name === 'Dia de caminhada')!;
  assert.deepEqual([after.rotinas.week[4], fresh.blocks.map((b) => [b.start, b.end, b.link])], [fresh.id, [['18:30', '19:00', 'pratica:caminhada']]]);
  assert.deepEqual(ids(after), []);
  // Só às segundas: o Dia de estudos também vale na quarta, então não entra nele.
  const mon = base({ sessions: mondays.map((x) => did(x, '17:00', 'caminhada', 30)) });
  assert.deepEqual(ids(mon), []);
  // Segunda com modelo próprio: entra nele.
  const own = run(mon, saveModel({ ...study(mon), id: 'leve', name: 'Leve', blocks: [], nights: [] }), setWeekDay(1, 'leve'));
  const o = routineSugs(own, TODAY)[0];
  assert.equal(o.where, 'Leve · segunda');
  assert.deepEqual(o.apply(own).rotinas.models.find((m) => m.id === 'leve')!.blocks.map((b: RoutineBlock) => b.start), ['16:30']);
});

test('"Agora não": 7 dias na 1ª vez, 30 na 2ª; volta igual do backup', () => {
  const d = base({ sessions: [1, 2, 3, 4].map((n) => did(ago(n), '22:15')) });
  const id = 'bloco:rot-e2';
  const once = snoozeSug(id, TODAY)(d);
  assert.deepEqual([ids(once), ids(once, addDays(TODAY, 6)), ids(once, addDays(TODAY, 7))], [[], [], [id]]);
  const twice = snoozeSug(id, addDays(TODAY, 7))(once);
  assert.deepEqual([ids(twice, addDays(TODAY, 36)), ids(twice, addDays(TODAY, 37))], [[], [id]]);
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(twice))).profile.suggest, twice.profile.suggest);
  assert.deepEqual(normalize({ profile: { suggest: { off: ['x'], no: { a: 1, b: { n: 1, until: 'x' } }, answered: 3 } } }).profile.suggest, { off: [], no: {}, answered: { day: '', n: 0, areas: [] } });
});

test('chaves, "Não é bem assim", módulo guardado e dia livre calam as sugestões', () => {
  const d = base({ sessions: [1, 2, 3, 4].map((n) => did(ago(n), '22:15')) });
  assert.equal(ids(d).length, 1);
  for (const off of [setSuggestOn('rotina', false), setLearn('horarios', false), notSo('hora:meditacao'), startFreeDay(TODAY)]) assert.deepEqual(ids(off(d)), []);
  assert.deepEqual(ids({ ...d, settings: { ...d.settings, hiddenModules: ['nucleo'] } }), []);
  assert.equal(ids(run(d, setSuggestOn('rotina', false), setSuggestOn('rotina', true))).length, 1);
});

test('Início: no máximo 2 respostas por dia', () => {
  const d = base();
  assert.equal(homeSugsLeft(d.profile, TODAY), 2);
  const two = run(d, countHomeSug(TODAY), countHomeSug(TODAY), countHomeSug(TODAY));
  assert.deepEqual([homeSugsLeft(countHomeSug(TODAY)(d).profile, TODAY), homeSugsLeft(two.profile, TODAY), homeSugsLeft(two.profile, addDays(TODAY, 1))], [1, 0, 2]);
});
