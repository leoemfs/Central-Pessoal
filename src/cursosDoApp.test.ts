import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cursosProntos } from '../scripts/cursosLib.ts';
import { removeCourse } from './curso.ts';
import { CURSOS_DO_APP, partesNovas, situacaoDoCurso } from './cursosDoApp.ts';
import { emptyData } from './data.ts';
import { emptyStudy } from './estudos.ts';
import { allNotices, dismissNotices, visibleNotices } from './notices.ts';
import { applyPack } from './studyPack.ts';

const NOW = '2026-12-24T12:00:00.000Z';
const ingles = CURSOS_DO_APP[0];
const pronto = cursosProntos().find((c) => c.pack.id === ingles.id)!;

test('o cartão bate com o curso escrito: nome, partes, trilhas, tópicos e total', () => {
  assert.equal(ingles.nome, pronto.pack.nome);
  assert.equal(ingles.partes.length, pronto.partes, 'parte nova pronta? acrescente em CURSOS_DO_APP');
  for (const [i, { nome, pack }] of pronto.arquivos.entries()) {
    const trilhas = pack.temas.flatMap((t) => t.trilhas);
    assert.deepEqual(ingles.partes[i].trilhas, trilhas.map((t) => t.nome));
    assert.equal(ingles.partes[i].topicos, trilhas.flatMap((t) => t.topicos).length);
    assert.match(nome, new RegExp(`_de_${ingles.total}\\.md$`));
  }
});

test('só o Inglês é curso do app: os pessoais nunca aparecem no cartão', () => {
  assert.deepEqual(CURSOS_DO_APP.map((c) => c.id), ['ingles-completo']);
});

test('situação: novo, parte nova, completo e novo outra vez depois de excluir', () => {
  const vazio = emptyStudy();
  assert.deepEqual(situacaoDoCurso(vazio, ingles), { estado: 'novo', faltam: ['Método e sons', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] });

  const parte1 = applyPack(vazio, pronto.arquivos[0].pack, NOW).study;
  assert.deepEqual(situacaoDoCurso(parte1, ingles), { estado: 'parte-nova', faltam: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] });

  const r = applyPack(parte1, pronto.pack, NOW);
  assert.equal(r.added.trilhas, 28);
  assert.equal(r.added.topicos, 41 + 43 + 48 + 53 + 62 + 68);
  assert.deepEqual(situacaoDoCurso(r.study, ingles), { estado: 'completo', faltam: [] });

  // Excluir só uma trilha não faz o cartão dizer que há parte nova.
  const semUma = { ...r.study, tracks: r.study.tracks.slice(0, -1) };
  assert.equal(situacaoDoCurso(semUma, ingles).estado, 'completo');

  assert.equal(situacaoDoCurso(removeCourse(r.study, ingles.id), ingles).estado, 'novo');
});

test('M80: aviso no sino só para quem tem o curso, com as partes que saíram depois da última que a pessoa tem', () => {
  const now = new Date(2026, 11, 24, 10);
  const avisos = (d: ReturnType<typeof emptyData>, day = '2026-12-24') => visibleNotices(allNotices(d, day, now), d.settings.notices, now).filter((n) => n.kind === 'curso');
  const base = emptyData();
  assert.equal(avisos(base).length, 0, 'sem o curso, sem aviso');

  const ate = (n: number) => pronto.arquivos.slice(0, n).reduce((st, a) => applyPack(st, a.pack, NOW).study, emptyStudy());
  const quaseTudo = { ...base, study: ate(ingles.partes.length - 1) };
  const ultima = ingles.partes[ingles.partes.length - 1].nivel;
  assert.deepEqual(partesNovas(quaseTudo.study, ingles), [ultima]);
  const [n] = avisos(quaseTudo);
  assert.equal(n.title, 'Parte nova do Inglês');
  assert.equal(n.meta, `${ultima} · o que você já fez fica igual`);
  assert.equal(n.key, `curso:ingles-completo:${ultima}`);
  assert.equal(n.edit.to, 'estudos/importar-curso');

  const duas = avisos({ ...base, study: ate(ingles.partes.length - 2) })[0];
  assert.equal(duas.title, 'Partes novas do Inglês');
  assert.ok(duas.meta.startsWith(`${ingles.partes[ingles.partes.length - 2].nivel} e ${ultima} · `), duas.meta);

  // Some ao adicionar, e com Estudos guardado.
  assert.equal(avisos({ ...base, study: ate(ingles.partes.length) }).length, 0);
  assert.equal(avisos({ ...quaseTudo, settings: { ...quaseTudo.settings, hiddenModules: ['estudos'] } }).length, 0);
  // Uma parte do meio que a pessoa excluiu não volta como novidade.
  const semA1 = { ...pronto, study: ate(ingles.partes.length) };
  const doA1 = new Set(applyPack(emptyStudy(), pronto.arquivos[1].pack, NOW).study.tracks.map((t) => t.id));
  assert.deepEqual(partesNovas({ ...semA1.study, tracks: semA1.study.tracks.filter((t) => !doA1.has(t.id)) }, ingles), []);
});

test('M80: dispensado, só volta na parte seguinte (mesmo depois de 90 dias)', () => {
  const now = new Date(2027, 4, 1, 10);
  const study = pronto.arquivos.slice(0, 4).reduce((st, a) => applyPack(st, a.pack, NOW).study, emptyStudy());
  let d = { ...emptyData(), study };
  const curso = () => allNotices(d, '2026-12-24', now).filter((n) => n.kind === 'curso');
  d = dismissNotices(d, curso(), '2026-12-24');
  assert.equal(visibleNotices(curso(), d.settings.notices, now).length, 0);
  // Outro aviso dispensado meses depois limpa as marcas velhas, mas não a do curso.
  d = { ...d, tasks: [{ id: 't1', title: 'X', notes: '', due: '2027-05-01', priority: 'media', tag: '', done: false, createdAt: NOW, doneAt: null }] };
  d = dismissNotices(d, allNotices(d, '2027-05-01', now).filter((n) => n.kind === 'tarefa'), '2027-05-01');
  assert.equal(visibleNotices(curso(), d.settings.notices, now).length, 0);
  // A chave leva a última parte: quando sair a próxima, a chave muda e o aviso volta.
  assert.deepEqual(Object.keys(d.settings.notices.dismissed).filter((k) => k.startsWith('curso:')), [`curso:ingles-completo:${ingles.partes[ingles.partes.length - 1].nivel}`]);
});
