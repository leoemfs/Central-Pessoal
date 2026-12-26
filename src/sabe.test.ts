import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { recommended } from './practices.ts';
import { nextStack } from './navStack.ts';
import { moduleOf } from './setup.ts';
import { aboutParts, askLike, cameFrom, daysText, emptyAbout, emptyProfile, markAsked, normalizeAbout, restOptions, setLike, setLikeOff, suggestions, trainDays } from './profile.ts';
import { allSo, learnedFacts, notSo, toldFacts, undoOf } from './sabe.ts';
import type { AboutMe, AppData, MoodEntry, PracticeSession, Profile } from './types.ts';
import { addDays } from './utils.ts';

const TODAY = '2026-12-26';
const make = (a: Partial<AboutMe>, p: Partial<Profile> = {}, extra: Partial<AppData> = {}): AppData => ({ ...emptyData(), profile: { ...emptyProfile('pulou'), ...p, about: { ...emptyAbout(), ...a } }, ...extra });
const session = (i: number, feel: PracticeSession['feel'], type: PracticeSession['type'] = 'respiracao', sub = '478', title = 'Respiração 4-7-8'): PracticeSession => ({
  id: `s${type}${sub}${i}`, date: addDays(TODAY, -i), type, sub, title, minutes: 2, km: null, sets: null, volume: null, feel, createdAt: '',
});
const mood = (v: MoodEntry['v'], tags: string[] = []): MoodEntry => ({ v, tags, note: '', journalId: null });

test('M53.0: dados antigos ganham os campos novos vazios, e o que vier torto é limpo', () => {
  const p = normalize({ version: 2, profile: { name: 'Ana', about: { enjoys: ['ler'] } } }).profile;
  assert.deepEqual(p.about.rhythm, { best: '', busy: [], home: '' });
  assert.deepEqual([p.about.rest, p.about.fitness, p.notSo, p.practiceLikes], [[], '', [], { items: {}, asked: {}, off: false }]);
  const a = normalizeAbout({ rhythm: { best: 'xyz', busy: [3, 1, 9, 1, 'a'], home: '25h' }, rest: ['banho', 2], fitness: 'atleta' });
  assert.deepEqual(a.rhythm, { best: '', busy: [1, 3], home: '' });
  assert.deepEqual([a.rest, a.fitness], [['banho'], '']);
  // Vai e volta no backup sem perder nada.
  const d = setLike('yoga:comecar', false, 'Yoga para começar', TODAY)(make({ rhythm: { best: 'noite', busy: [1, 3], home: '18:30' }, rest: ['musica'], fitness: 'parado' }, { notSo: ['x'] }));
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(d))).profile, d.profile);
});

test('M53.0: dias do treino desviam dos mais cheios', () => {
  assert.deepEqual(trainDays(3, []), [1, 3, 5]);
  assert.deepEqual(trainDays(3, [1, 3]), [2, 4, 6]);
  assert.deepEqual(trainDays(3, [2, 4]), [1, 3, 5]); // não atrapalham: fica o padrão
  assert.deepEqual(trainDays(2, [2]), [1, 3]);
  const odd = trainDays(3, [1, 2]);
  assert.ok(odd.length === 3 && !odd.includes(1) && !odd.includes(2));
  assert.equal(trainDays(3, [0, 1, 2, 3, 4, 5, 6]).length, 3); // todos cheios: não quebra
  assert.equal(daysText([6, 2, 4]), 'terça, quinta e sábado');
  assert.equal(daysText([1, 2, 3, 4, 5]), 'segunda a sexta');
  assert.equal(daysText([0, 1]), 'segunda e domingo');
});

test('M53.0: Meu ritmo e Corpo e descanso mudam as sugestões, dizendo o porquê', () => {
  const base = { areas: ['corpo'], likes: ['casa'] };
  const home = (a: Partial<AboutMe>) => suggestions(make(a, base), TODAY).find((s) => s.id === 's-casa')!;
  const plain = home({});
  assert.equal(plain.title, 'Treino em casa 3× por semana (20 min)'); // sem respostas, tudo como antes
  assert.ok(plain.act.type === 'habit' && plain.act.habit.days.join() === '1,3,5' && plain.act.habit.time === '');
  const s = home({ rhythm: { best: 'noite', busy: [1, 3], home: '18:30' } });
  assert.equal(s.title, 'Treino em casa às 19:00, terça, quinta e sábado (20 min)');
  assert.match(s.why, /chega em casa às \*\*18:30\*\* e rende melhor \*\*à noite\*\*\. Seus dias mais cheios são \*\*segunda e quarta\*\*/);
  assert.ok(s.act.type === 'habit' && s.act.habit.days.join() === '2,4,6' && s.act.habit.time === '19:00');
  assert.ok(cameFrom(s, 'ritmo') && !cameFrom(s, 'corpo'));
  const still = home({ fitness: 'parado' });
  assert.equal(still.title, 'Treino em casa 2× por semana (10 min)');
  assert.ok(cameFrom(still, 'corpo') && !cameFrom(still, 'ritmo'));
  // Descanso: só com dia cheio, e nunca sugere o celular.
  const rest = (r: string[], busy: number[]) => suggestions(make({ rest: r, rhythm: { best: '', busy, home: '' } }), TODAY).find((x) => x.id === 's-descanso');
  assert.match(rest(['celular', 'musica'], [1])!.why, /música/);
  assert.equal(rest(['celular'], [1]), undefined);
  assert.equal(rest(['musica'], []), undefined);
  assert.deepEqual(aboutParts(make({ fitness: 'sempre', rhythm: { best: 'manha', busy: [], home: '' } }).profile.about), { done: 2, total: 8 });
});

test('M53.0: o que já foi marcado em Do que eu gosto vem primeiro no descanso', () => {
  const opts = restOptions({ enjoys: ['cozinhar', 'dançar'], rest: [] });
  assert.deepEqual(opts.slice(0, 2), [['cozinhar', 'Cozinhar'], ['dançar', 'dançar']]);
  assert.equal(new Set(opts.map((o) => o[0])).size, opts.length);
});

test('M53.0: "Gostou?" uma vez por prática, no máximo uma por dia, e dá para desligar', () => {
  let d = make({});
  assert.ok(askLike(d.profile, 'respiracao:478', TODAY));
  d = markAsked('respiracao:478', TODAY)(d);
  assert.ok(!askLike(d.profile, 'respiracao:478', addDays(TODAY, 5))); // já perguntou, mesmo sem resposta
  assert.ok(!askLike(d.profile, 'yoga:comecar', TODAY)); // outra no mesmo dia, não
  assert.ok(askLike(d.profile, 'yoga:comecar', addDays(TODAY, 1)));
  assert.ok(!askLike(setLikeOff(true)(d).profile, 'yoga:comecar', addDays(TODAY, 1)));
});

test('M53.0: "Não é para mim" tira a prática das sugestões e das indicadas; "Gostei" passa à frente', () => {
  const p: Partial<Profile> = { limits: ['ansiedade'], day: ['sentado'] };
  let d = make({}, p);
  assert.ok(suggestions(d, TODAY).some((s) => s.id === 's-478'));
  assert.equal(recommended(d.profile).breath, '478');
  d = setLike('respiracao:478', false, 'Respiração 4-7-8', TODAY)(d);
  assert.ok(!suggestions(d, TODAY).some((s) => s.id === 's-478'));
  assert.equal(recommended(d.profile).breath, '');
  d = setLike('alongamento:lombar', true, 'Lombar', TODAY)(d);
  assert.equal(recommended(d.profile).stretch, 'lombar');
  assert.equal(recommended(setLike('alongamento:lombar', null, 'Lombar', TODAY)(d).profile).stretch, 'ombros');
});

test('M53.0: o que o app percebeu nas práticas, e "não é bem assim"', () => {
  const sessions = [...Array.from({ length: 6 }, (_, i) => session(i, 'calmo')), session(6, 'igual'), session(7, 'agitado'), session(8, null)];
  let d = make({}, {}, { sessions });
  const felt = (x: AppData) => learnedFacts(x, TODAY).filter((f) => f.kind === 'sentiu');
  const [f] = felt(d);
  assert.equal(f.text, 'Respiração 4-7-8 te deixa mais calmo(a)');
  assert.equal(f.from, '6 de 8 vezes');
  assert.equal(recommended(d.profile, d.sessions, TODAY).breath, '478'); // passa a indicar
  d = notSo(f.id)(d);
  assert.deepEqual(felt(d), []);
  assert.equal(recommended(d.profile, d.sessions, TODAY).breath, ''); // e deixa de contar com isso
  assert.equal(felt(allSo(d)).length, 1);
  assert.deepEqual(learnedFacts(make({}, {}, { sessions: sessions.slice(0, 3) }), TODAY), []); // poucas respostas: nada
});

test('M53.0: o que o app percebeu no humor', () => {
  const moods: Record<string, MoodEntry> = {};
  [4, 5, 4, 4].forEach((v, i) => (moods[addDays(TODAY, -i)] = mood(v as 4 | 5)));
  [2, 1, 2, 2].forEach((v, i) => (moods[addDays(TODAY, -4 - i)] = mood(v as 1 | 2, i < 3 ? ['Trabalho'] : [])));
  const sessions = [0, 1, 2, 3].map((i) => session(i, null, 'treino', 'A', 'Treino A'));
  const facts = learnedFacts(make({}, {}, { moods, sessions }), TODAY).filter((f) => f.kind === 'humor');
  assert.deepEqual(facts.map((f) => f.id), ['humor:treino', 'humor:dificil:Trabalho']);
  assert.match(facts[0].from, /Média 4,3 com e 1,8 sem/);
  assert.equal(facts[1].from, '3 dos 4 dias com humor baixo, em 8 semanas');
  assert.ok(!learnedFacts(make({}, {}, { sessions }), TODAY).some((f) => f.kind === 'humor')); // Diário trancado: sem humor, sem frase
});

test('M53.0: o que a pessoa contou, com o uso; apagar tira só aquela resposta', () => {
  assert.deepEqual(toldFacts(make({})), []); // quem não respondeu nada não vê os horários de fábrica
  let d = make({ rhythm: { best: 'noite', busy: [1, 3], home: '' }, works: ['pequenas', 'junto'], enjoys: ['caminhar', 'jogos'] }, { limits: ['joelho', 'costas'] });
  d = setLike('yoga:comecar', false, 'Yoga para começar', TODAY)(d);
  const facts = toldFacts(d);
  const by = (id: string) => facts.find((f) => f.id === id)!;
  assert.equal(by('melhor').text, 'Rende melhor à noite');
  assert.equal(by('cheios').text, 'Segunda e quarta são os dias mais cheios');
  assert.equal(by('cuidado:joelho').use, 'Usado para não sugerir corrida');
  assert.equal(by('funciona:junto').use, 'Guardado no seu perfil');
  assert.equal(by('gostos').text, 'Gosta de caminhar e jogos');
  assert.equal(by('gostou:yoga:comecar').text, 'Não gostou de Yoga para começar');
  assert.deepEqual(by('cuidado:joelho').erase(d).profile.limits, ['costas']);
  assert.deepEqual(by('cheios').erase(d).profile.about.rhythm, { best: 'noite', busy: [], home: '' });
  for (const f of facts) assert.ok(!toldFacts(f.erase(d)).some((x) => x.id === f.id), f.id); // toda linha some ao apagar
  const e = by('gostou:yoga:comecar').edit;
  assert.ok('run' in e && e.run(d).profile.practiceLikes.items['yoga:comecar'].like);
});

test('M53.0: o voltar das telas de dentro do Você passa pelo Perfil', () => {
  assert.deepEqual(nextStack(['inicio', 'objetivos'], 'voce/sabe', 'open', moduleOf), ['inicio', 'objetivos', 'voce', 'voce/sabe']);
  assert.deepEqual(nextStack(['inicio', 'objetivos', 'voce'], 'voce/conte', 'open', moduleOf), ['inicio', 'objetivos', 'voce', 'voce/conte']);
  assert.deepEqual(nextStack(['inicio'], 'voce/sabe', 'switch', moduleOf), ['inicio', 'objetivos', 'voce', 'voce/sabe']);
  assert.deepEqual(nextStack(['inicio', 'objetivos', 'voce', 'voce/sabe'], 'voce', 'open', moduleOf), ['inicio', 'objetivos', 'voce']);
});

test('M53.0: Desfazer devolve só o que foi apagado, sem perder o que veio depois', () => {
  const d = make({ rhythm: { best: 'noite', busy: [1], home: '' } }, { limits: ['joelho'] });
  const erase = toldFacts(d).find((f) => f.id === 'melhor')!.erase;
  const undo = undoOf(d, erase);
  let x = erase(d);
  x = { ...x, profile: { ...x.profile, limits: ['costas'], about: { ...x.profile.about, fitness: 'sempre', rhythm: { ...x.profile.about.rhythm, home: '18:30' } } } };
  const back = undo(x).profile;
  assert.deepEqual(back.about.rhythm, { best: 'noite', busy: [1], home: '18:30' });
  assert.deepEqual([back.limits, back.about.fitness], [['costas'], 'sempre']);
  const liked = setLike('yoga:comecar', true, 'Yoga para começar', TODAY)(d);
  const gone = toldFacts(liked).find((f) => f.id === 'gostou:yoga:comecar')!.erase;
  assert.ok(undoOf(liked, gone)(gone(liked)).profile.practiceLikes.items['yoga:comecar'].like);
});
