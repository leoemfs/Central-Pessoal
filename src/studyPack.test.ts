import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyStudy, library, normalizeQuiz, normalizeStudy } from './estudos.ts';
import { applyPack, mdToDoc, parsePack, projectDoc, quizMark, PACK_FORMAT, type StudyPack } from './studyPack.ts';
import { readFileSync } from 'node:fs';

const pack: StudyPack = {
  formato: PACK_FORMAT,
  versao: 1,
  id: 'teste',
  nome: 'Pacote de teste',
  area: { nome: 'Meu app' },
  temas: [{ nome: 'Base', trilhas: [{ nome: 'Fundamentos', descricao: 'Começo', topicos: [{ nome: 'PWA', pagina: '## O que é\nUm site que **instala**.\n- item `a`', fontes: ['https://web.dev/pwa'] }, { nome: 'React' }] }] }],
  fontes: [{ titulo: 'web.dev', url: 'https://web.dev/pwa', tipo: 'site' }],
  mapas: [{ nome: 'Arquitetura', raiz: { texto: 'App', filhos: [{ texto: 'Telas' }] } }],
  ciclos: [{ nome: 'Ciclo 1', trilha: 'Fundamentos' }],
};

test('pacote: confere o arquivo e explica o problema', () => {
  assert.match(parsePack('{x') as string, /não deu para ler/);
  assert.match(parsePack({ formato: 'outro' }) as string, /não é um pacote/);
  assert.equal(typeof parsePack(JSON.stringify(pack)), 'object');
});

test('pacote: cria área, trilha, notebook com páginas, fonte, mapa e ciclo', () => {
  const r = applyPack(emptyStudy(), pack, '2026-11-16T10:00:00.000Z');
  assert.deepEqual(r.added, { trilhas: 1, topicos: 2, paginas: 3, fontes: 1, mapas: 1, ciclos: 1, perguntas: 0, questionarios: 0, projeto: 0 });
  const nb = r.study.notebooks.find((n) => n.id === r.notebookId)!;
  const pwa = nb.pages.find((p) => p.name === 'PWA')!;
  assert.equal(pwa.parentId, nb.pages[0].id);
  assert.equal(pwa.sourceIds.length, 1);
  assert.equal(r.study.cycles[0].topics.length, 2);
  // A trilha aparece na Biblioteca como trilha da pessoa.
  const lib = library(r.study);
  assert.ok(lib.track(r.study.tracks[0].id));
  // Passa pelo normalize (backup) sem perder nada.
  assert.deepEqual(normalizeStudy(JSON.parse(JSON.stringify(r.study))).notebooks[0].pages.length, 3);
});

test('pacote: importar de novo não duplica nem sobrescreve; parte nova só acrescenta', () => {
  const now = '2026-11-16T10:00:00.000Z';
  const a = applyPack(emptyStudy(), pack, now);
  // A pessoa edita a página e exclui o ciclo.
  const edited = { ...a.study, cycles: [], notebooks: a.study.notebooks.map((n) => ({ ...n, pages: n.pages.map((p) => (p.name === 'PWA' ? { ...p, name: 'PWA (minhas notas)' } : p)) })) };
  const again = applyPack(edited, pack, now);
  assert.deepEqual(again.added, { trilhas: 0, topicos: 0, paginas: 0, fontes: 0, mapas: 0, ciclos: 1, perguntas: 0, questionarios: 0, projeto: 0 });
  assert.ok(again.study.notebooks[0].pages.some((p) => p.name === 'PWA (minhas notas)'));
  const part2: StudyPack = { ...pack, temas: [...pack.temas, { nome: 'APIs', trilhas: [{ nome: 'Google', topicos: [{ nome: 'OAuth' }] }] }], ciclos: [] };
  const b = applyPack(again.study, part2, now);
  assert.deepEqual(b.added, { trilhas: 1, topicos: 1, paginas: 2, fontes: 0, mapas: 0, ciclos: 0, perguntas: 0, questionarios: 0, projeto: 0 });
  assert.equal(b.study.notebooks.length, 1);
});

test('pacote: link que mudou de endereço é consertado ao importar de novo, sem duplicar o material', () => {
  const now = '2026-12-25T10:00:00.000Z';
  const novo: StudyPack = { ...pack, fontes: [{ titulo: 'web.dev', url: 'https://web.dev/learn/pwa', tipo: 'site' }], temas: [{ nome: 'Base', trilhas: [{ ...pack.temas[0].trilhas[0], topicos: [{ nome: 'PWA', fontes: ['https://web.dev/learn/pwa'] }, { nome: 'Offline', fontes: ['https://web.dev/learn/pwa'] }] }] }] };
  const a = applyPack(emptyStudy(), pack, now);
  assert.equal(a.links, 0);
  const visto = { ...a.study, sources: a.study.sources.map((x) => ({ ...x, note: 'minha nota', watchedAt: now })) };
  const b = applyPack(visto, novo, now);
  assert.deepEqual([b.links, b.added.fontes, b.study.sources.length], [1, 0, 1]);
  assert.deepEqual([b.study.sources[0].id, b.study.sources[0].url, b.study.sources[0].note, b.study.sources[0].watchedAt], [a.study.sources[0].id, 'https://web.dev/learn/pwa', 'minha nota', now]);
  // A página antiga e a nova abrem o mesmo material.
  const ids = (n: string) => b.study.notebooks[0].pages.find((p) => p.name === n)!.sourceIds;
  assert.deepEqual(ids('PWA'), [a.study.sources[0].id]);
  assert.deepEqual(ids('Offline'), ids('PWA'));
  // Importar mais uma vez não muda nada.
  assert.deepEqual([applyPack(b.study, novo, now).links, applyPack(b.study, novo, now).added.fontes], [0, 0]);
  // Link trocado pela pessoa fica como está, e material de outro lugar com o mesmo nome também.
  const dela = { ...a.study, sources: a.study.sources.map((x) => ({ ...x, url: 'https://exemplo.org/meu' })) };
  const c = applyPack(dela, novo, now);
  assert.deepEqual([c.links, c.study.sources.map((x) => x.url)], [0, ['https://exemplo.org/meu', 'https://web.dev/learn/pwa']]);
  const solto = { ...emptyStudy(), sources: [{ ...a.study.sources[0], id: 'criado-por-mim' }] };
  assert.equal(applyPack(solto, novo, now).links, 0);
  // Outra parte do curso, com um material de mesmo nome e outro link: são dois materiais.
  const parte2: StudyPack = { ...pack, fontes: [{ titulo: 'web.dev', url: 'https://web.dev/outra', tipo: 'site' }], temas: [{ nome: 'Base', trilhas: [{ nome: 'Avançado', topicos: [{ nome: 'Cache', fontes: ['https://web.dev/outra'] }] }] }], mapas: [], ciclos: [] };
  const d = applyPack(a.study, parte2, now);
  assert.deepEqual([d.links, d.added.fontes, d.study.sources.map((x) => x.url)], [0, 1, ['https://web.dev/pwa', 'https://web.dev/outra']]);
});

test('pacote: markdown simples vira o documento do editor', () => {
  const d = mdToDoc('# Título\nlinha 1\nlinha 2\n\n- a\n- b\n1. um\n> dica\n```\ncode()\n```');
  assert.deepEqual(d.content!.map((n) => n.type), ['heading', 'paragraph', 'bulletList', 'orderedList', 'blockquote', 'codeBlock']);
  assert.equal(d.content![1].content![0].text, 'linha 1 linha 2');
});

test('projeto do curso: negrito, listas e linhas soltas separadas', () => {
  const tipos = (t: string) => projectDoc(t).content!.map((n) => `${n.type}:${n.content?.length ?? 0}`);
  // Texto com marcas: o negrito vira negrito e a lista fica inteira.
  const d = projectDoc('**As regras:**\n- a\n- b\n\n1. um\n2. dois');
  assert.deepEqual(d.content![0].content![0], { type: 'text', text: 'As regras:', marks: [{ type: 'bold' }] });
  assert.deepEqual(tipos('**As regras:**\n- a\n- b\n\n1. um\n2. dois'), ['paragraph:1', 'bulletList:2', 'orderedList:2']);
  // Texto antigo, só com quebra de linha: cada linha é um parágrafo, sem grudar o título no texto.
  assert.deepEqual(tipos('O PROBLEMA\r\nAnotar dá preguiça.\nOutra linha.\n\nAS REGRAS\n- a\n- b'), ['paragraph:1', 'paragraph:1', 'paragraph:1', 'paragraph:1', 'bulletList:2']);
  // Dentro de um bloco de código, nada muda.
  assert.equal(projectDoc('```\num\ndois\n```').content![0].content![0].text, 'um\ndois');
  assert.equal(projectDoc('').content!.length, 1);
});

test('pacote do Central Pessoal: o arquivo publicado é válido', () => {
  const raw = readFileSync(new URL('../public/estudos/central-pessoal.json', import.meta.url), 'utf8');
  const p = parsePack(raw);
  assert.equal(typeof p, 'object', String(p));
  const r = applyPack(emptyStudy(), p as StudyPack, '2026-11-16T10:00:00.000Z');
  assert.ok(r.added.topicos >= 8);
  // Um ciclo por parte publicada do curso (M75).
  assert.ok((p as StudyPack).ciclos?.length);
  assert.equal(r.added.ciclos, (p as StudyPack).ciclos!.length);
});

test('pacote: descrição da trilha sai sem marcas e a antiga (v0.63) é limpa ao importar de novo', () => {
  const now = '2026-11-16T10:00:00.000Z';
  const md: StudyPack = { ...pack, temas: [{ nome: 'Base', trilhas: [{ ...pack.temas[0].trilhas[0], descricao: '## Sobre\nO app **por dentro**.' }] }] };
  const a = applyPack(emptyStudy(), md, now);
  assert.equal(a.study.tracks[0].desc, 'O app por dentro.');
  const old = { ...a.study, tracks: a.study.tracks.map((t) => ({ ...t, desc: '## Sobre O app **por dentro**.' })) };
  assert.equal(applyPack(old, md, now).study.tracks[0].desc, 'O app por dentro.');
});

test('pacote Curso de Claude: o arquivo publicado é válido e entra na área de IA', () => {
  const raw = readFileSync(new URL('../public/estudos/curso-claude.json', import.meta.url), 'utf8');
  const p = parsePack(raw);
  assert.equal(typeof p, 'object', String(p));
  const r = applyPack(emptyStudy(), p as StudyPack, '2026-11-16T10:00:00.000Z');
  assert.ok(r.added.topicos >= 15);
  assert.equal(r.study.areas.length, 0, 'usa a área do catálogo');
  assert.equal(r.study.themes[0].areaId, 'ia');
});

test('pacote Curso de GitHub: o arquivo publicado é válido', () => {
  const p = parsePack(readFileSync(new URL('../public/estudos/curso-github.json', import.meta.url), 'utf8'));
  assert.equal(typeof p, 'object', String(p));
  const r = applyPack(emptyStudy(), p as StudyPack, '2026-11-16T10:00:00.000Z');
  assert.equal(r.added.topicos, 69);
  assert.ok(r.study.tracks.some((t) => t.name === 'Git do zero' && t.topics.length === 9), 'a trilha antiga continua igual');
  assert.equal(r.study.themes[0].areaId, 'dev');
});

test('pacote Curso de GitHub: importar de novo troca as perguntas reescritas e respeita as editadas', () => {
  const curso = parsePack(readFileSync(new URL('../public/estudos/curso-github.json', import.meta.url), 'utf8')) as StudyPack;
  // Como estava publicado até a v0.348.3 (as duas primeiras questões da primeira aula).
  const antigas = [
    { q: 'O GitHub saiu do ar por uma hora. O que você ainda consegue fazer no seu computador?', options: ['Fazer commits e ver o histórico', 'Nada, porque o histórico fica só no site', 'Só abrir os arquivos, sem salvar versões'], right: 0, why: 'O Git roda no computador e tem o histórico completo. Só o envio espera o site voltar.' },
    { q: 'O que o GitHub acrescenta ao Git?', options: ['A possibilidade de salvar versões', 'O histórico do projeto', 'Pull requests, issues, automações e publicação de sites'], right: 2, why: 'Versões e histórico já são do Git. O GitHub junta a colaboração em volta.' },
  ];
  const novo = applyPack(emptyStudy(), curso, '2026-12-26T10:00:00.000Z').study;
  const alvo = (s: typeof novo) => s.notebooks[0].pages.find((p) => p.name.startsWith('Controle de versão'))!;
  const quiz = alvo(novo).quiz;
  const pagina = { ...alvo(novo), quizDone: '2026-12-01', quiz: [{ ...quiz[0], ...antigas[0] }, { ...quiz[1], ...antigas[1], why: 'Anotei do meu jeito.' }, quiz[2]] };
  const antes = { ...novo, notebooks: novo.notebooks.map((n) => ({ ...n, pages: n.pages.map((p) => (p.id === pagina.id ? pagina : p)) })) };

  const r = applyPack(normalizeStudy(JSON.parse(JSON.stringify(antes))), curso, '2026-12-26T11:00:00.000Z');
  assert.equal(r.renewed, 1);
  assert.deepEqual(alvo(r.study).quiz[0], quiz[0], 'a que veio do curso foi trocada');
  assert.equal(alvo(r.study).quiz[1].why, 'Anotei do meu jeito.', 'a editada ficou');
  assert.deepEqual(alvo(r.study).quiz[1].options, antigas[1].options);
  assert.equal(alvo(r.study).quizDone, '2026-12-01', 'o questionário feito continua feito');

  const outra = applyPack(r.study, curso, '2026-12-26T12:00:00.000Z');
  assert.equal(outra.renewed, 0, 'na segunda vez não há o que trocar');
  assert.ok(Object.values(outra.added).every((n) => n === 0));
});

test('pacote: a marca da pergunta sobrevive a guardar e abrir, e muda com qualquer letra', () => {
  const x = { id: 'a-z0', q: 'Pergunta?', options: ['Sim', 'Não'], right: 1, answer: '', why: 'Porque sim.' };
  assert.equal(quizMark(normalizeQuiz(JSON.parse(JSON.stringify([x])))[0]), quizMark(x));
  assert.notEqual(quizMark({ ...x, why: 'Porque sim' }), quizMark(x));
  assert.notEqual(quizMark({ ...x, right: 0 }), quizMark(x));
});
