/** Confere os cursos escritos em docs/cursos: formato, perguntas, questionários, provas e o arquivo do link direto. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { cursosProntos, marcas } from '../scripts/cursosLib.ts';
import { emptyStudy } from './estudos.ts';
import { applyPack, mdToDoc, projectDoc, type PackQuiz, type StudyPack } from './studyPack.ts';
import type { RichNode } from './types.ts';

const NOW = '2026-12-24T12:00:00.000Z';

function checkQuiz(quiz: PackQuiz[], where: string) {
  for (const q of quiz) {
    const at = `${where}: "${q.pergunta}"`;
    assert.ok(q.explicacao, `${at} sem explicação`);
    if (q.opcoes) {
      assert.ok(q.opcoes.length >= 3 && q.opcoes.length <= 4, `${at} precisa de 3 ou 4 opções`);
      assert.equal(new Set(q.opcoes).size, q.opcoes.length, `${at} tem opção repetida`);
      assert.ok(q.certa !== undefined, `${at} sem a opção certa`);
    } else assert.ok(q.resposta, `${at} sem resposta`);
    // O questionário mostra o texto puro: marcas de negrito e de código apareceriam na tela.
    for (const t of [q.pergunta, q.explicacao!, q.resposta ?? '', ...(q.opcoes ?? [])]) assert.ok(!/\*\*|`/.test(t), `${at} tem marca de formatação`);
  }
}

/** Textos da página em que sobrou marca à vista: **, crase ou *itálico* (o app só entende **negrito** e `código`, um fora do outro). */
function leftovers(n: RichNode): string[] {
  if (n.type === 'codeBlock' || n.marks?.some((m) => m.type === 'code')) return [];
  const own = n.text && /\*\*|`|(^|[^\w*])\*[^\s*]([^*]*[^\s*])?\*(?!\w)/.test(n.text) ? [n.text] : [];
  return [...own, ...(n.content ?? []).flatMap(leftovers)];
}

for (const c of cursosProntos()) {
  test(`curso ${c.pasta}: cada parte segue o formato`, () => {
    for (const [i, { nome, texto, pack }] of c.arquivos.entries()) {
      assert.match(nome, new RegExp(`_pt-${i + 1}_de_\\d+\\.md$`), 'partes em ordem, sem pular');
      assert.match(texto, new RegExp(`^parte: ${i + 1}$`, 'm'));
      assert.ok(texto.trimEnd().endsWith('<!-- fim do curso -->'));
      const urls = new Set(pack.fontes!.map((f) => f.url));
      assert.equal(urls.size, pack.fontes!.length, `${nome}: material repetido`);
      assert.ok(pack.mapas!.length >= pack.temas.length, `${nome}: falta mapa`);
      const tracks = pack.temas.flatMap((t) => t.trilhas);
      assert.equal((texto.match(/^# Prova:/gm) ?? []).length, tracks.length, `${nome}: uma prova por trilha`);
      for (const tr of tracks) {
        assert.ok(tr.descricao && tr.pagina, `${tr.nome}: falta descrição ou abertura`);
        assert.equal(tr.prova?.length, 8, `${tr.nome}: a prova tem 8 perguntas`);
        checkQuiz(tr.prova!, `Prova de ${tr.nome}`);
        for (const x of tr.topicos) {
          for (const s of ['# Explicação', '# Exemplo', '# Exercício', '> Dica:']) assert.ok(x.pagina?.includes(s), `${x.nome}: falta ${s}`);
          assert.ok(x.fontes?.length && x.fontes.every((u) => urls.has(u)), `${x.nome}: fonte fora da lista de materiais`);
          assert.ok(x.perguntas && x.perguntas.length >= 2 && x.perguntas.length <= 3, `${x.nome}: 2 ou 3 perguntas`);
          for (const p of x.perguntas) assert.ok(!/\*\*|`/.test(p.pergunta + p.resposta), `${x.nome}: marca de formatação na pergunta`);
          assert.equal(x.questionario?.length, 3, `${x.nome}: 3 questões`);
          checkQuiz(x.questionario!, x.nome);
        }
      }
    }
  });

  test(`curso ${c.pasta}: nenhuma marca de formatação sobra na tela`, () => {
    for (const tr of c.pack.temas.flatMap((t) => t.trilhas)) {
      for (const [nome, md] of [[tr.nome, tr.pagina], ...tr.topicos.map((x) => [x.nome, x.pagina])]) assert.deepEqual(leftovers(mdToDoc(md ?? '')), [], `${nome}`);
    }
    if (c.pack.projeto) {
      assert.deepEqual(leftovers(projectDoc(c.pack.projeto.texto ?? '')), [], 'texto do projeto');
      for (const e of c.pack.projeto.entregas ?? []) assert.ok(!/\*\*|`/.test(e), `entrega com marca: ${e}`);
    }
  });

  test(`curso ${c.pasta}: a resposta certa não fica sempre no mesmo lugar`, () => {
    const all = c.pack.temas.flatMap((t) => t.trilhas).flatMap((t) => [...t.prova!, ...t.topicos.flatMap((x) => x.questionario!)]);
    const choice = all.filter((q) => q.opcoes);
    for (const p of [0, 1, 2]) {
      const share = choice.filter((q) => q.certa === p).length / choice.length;
      assert.ok(share > 0.2 && share < 0.45, `posição ${p + 1}: ${Math.round(share * 100)}% das certas`);
    }
  });

  // Certa quase sempre mais comprida, ou mais curta, entrega o gabarito (ao acaso, uns 33%). Excel e Inglês: conserto anotado na Central.
  if (!['excel', 'ingles'].includes(c.pasta)) {
    test(`curso ${c.pasta}: o tamanho da alternativa não entrega a resposta`, () => {
      for (const { nome, pack } of c.arquivos) {
        const choice = pack.temas.flatMap((t) => t.trilhas).flatMap((t) => [...t.prova!, ...t.topicos.flatMap((x) => x.questionario!)]).filter((q) => q.opcoes);
        const share = (extreme: (other: number, right: number) => boolean) =>
          choice.filter((q) => q.opcoes!.every((o, i) => i === q.certa || extreme(o.length, q.opcoes![q.certa!].length))).length / choice.length;
        const longest = share((o, right) => o < right);
        const shortest = share((o, right) => o > right);
        assert.ok(longest <= 0.36, `${nome}: a certa é a mais comprida em ${Math.round(longest * 100)}%`);
        assert.ok(shortest <= 0.45, `${nome}: a certa é a mais curta em ${Math.round(shortest * 100)}%`);
      }
    });
  }

  test(`curso ${c.pasta}: o arquivo do link direto está em dia e importa inteiro`, () => {
    const { trocadas = [], ...published } = JSON.parse(readFileSync(new URL(`../public/estudos/${c.pack.id}.json`, import.meta.url), 'utf8')) as StudyPack;
    assert.deepEqual(published, JSON.parse(JSON.stringify(c.pack)), 'rode: node --experimental-strip-types scripts/cursos.ts');
    const atuais = new Set(marcas(c.pack));
    assert.ok(!trocadas.some((m) => atuais.has(m)), 'pergunta de hoje não pode estar na lista das trocadas');
    const r = applyPack(emptyStudy(), c.pack, NOW);
    const tracks = c.pack.temas.flatMap((t) => t.trilhas);
    const topics = tracks.flatMap((t) => t.topicos);
    assert.equal(r.added.topicos, topics.length);
    assert.equal(r.added.questionarios, topics.length + tracks.length);
    for (const list of [r.study.sources, r.study.notebooks[0].pages, r.study.tracks.flatMap((t) => t.topics)]) assert.equal(new Set(list.map((x) => x.id)).size, list.length, 'ids sem repetir');
  });
}
