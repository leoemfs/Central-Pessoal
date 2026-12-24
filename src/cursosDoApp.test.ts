import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cursosProntos } from '../scripts/cursosLib.ts';
import { removeCourse } from './curso.ts';
import { CURSOS_DO_APP, situacaoDoCurso } from './cursosDoApp.ts';
import { emptyStudy } from './estudos.ts';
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
  assert.deepEqual(situacaoDoCurso(vazio, ingles), { estado: 'novo', faltam: ['Método e sons', 'A1', 'A2', 'B1', 'B2', 'C1'] });

  const parte1 = applyPack(vazio, pronto.arquivos[0].pack, NOW).study;
  assert.deepEqual(situacaoDoCurso(parte1, ingles), { estado: 'parte-nova', faltam: ['A1', 'A2', 'B1', 'B2', 'C1'] });

  const r = applyPack(parte1, pronto.pack, NOW);
  assert.equal(r.added.trilhas, 21);
  assert.equal(r.added.topicos, 41 + 43 + 48 + 53 + 62);
  assert.deepEqual(situacaoDoCurso(r.study, ingles), { estado: 'completo', faltam: [] });

  // Excluir só uma trilha não faz o cartão dizer que há parte nova.
  const semUma = { ...r.study, tracks: r.study.tracks.slice(0, -1) };
  assert.equal(situacaoDoCurso(semUma, ingles).estado, 'completo');

  assert.equal(situacaoDoCurso(removeCourse(r.study, ingles.id), ingles).estado, 'novo');
});
