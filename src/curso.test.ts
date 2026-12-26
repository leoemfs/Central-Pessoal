import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COURSE_END, courseView, coursePrompt, fixRequest, listCourses, markCourseTopic, mdCourseToPack, readCourse, mineReach, removeCourse, removeMine, startCourse } from './curso.ts';
import { applyPack, type StudyPack } from './studyPack.ts';
import { docText, emptyStudy, isHidden, library, normalizeStudy, setTopicStatus, shortDesc } from './estudos.ts';
import type { StudyData } from './types.ts';

const NOW = '2026-11-17T10:00:00.000Z';
const md = `Aqui está o seu curso!

---
formato: central-pessoal/curso
versao: 1
id: Excel Básico
nome: Excel do básico
area: Planilhas
area_descricao: Organizar dados
catalogo:
notebook: Excel
parte: 1
---

# Tema: Fundamentos

## Trilha: Primeiros passos
Descrição: Conhecer a tela.

Abertura da trilha com **negrito**.

### Tópico: A tela do Excel
Fontes: https://support.microsoft.com/excel

#### Explicação
Células e colunas.

\`\`\`
## isto é código, não é trilha
### Tópico: nem tópico
\`\`\`

#### Exercício
1. Abrir o Excel.

### Tópico: Fórmulas
Antes: A tela do Excel
- SOMA
- MÉDIA

# Tema: Dados

## Trilha: Tabelas
### Tópico: Filtros
Texto.

# Fontes
- [Suporte do Excel](https://support.microsoft.com/excel) | doc | Oficial
- Vídeo do curso | https://youtube.com/watch?v=x | video

# Mapa: Fundamentos
- Excel
  - Tela
    - Faixa
  - Fórmulas

# Mapa: Solto
- A
- B

# Ciclo: Começar | Primeiros passos

${COURSE_END}

Bons estudos!`;

test('curso.md: estrutura, páginas, fontes, mapas e ciclo', () => {
  const p = mdCourseToPack(md) as StudyPack;
  assert.equal(typeof p, 'object', String(p));
  assert.equal(p.id, 'excel-basico');
  assert.deepEqual(p.area, { nome: 'Planilhas', descricao: 'Organizar dados' });
  assert.deepEqual(p.notebook, { nome: 'Excel' });
  assert.deepEqual(p.temas.map((t) => [t.nome, t.trilhas.map((x) => [x.nome, x.topicos.map((y) => y.nome)])]), [
    ['Fundamentos', [['Primeiros passos', ['A tela do Excel', 'Fórmulas']]]],
    ['Dados', [['Tabelas', ['Filtros']]]],
  ]);
  const tr = p.temas[0].trilhas[0];
  assert.equal(tr.descricao, 'Conhecer a tela.');
  assert.equal(tr.pagina, 'Abertura da trilha com **negrito**.');
  const tela = tr.topicos[0];
  assert.deepEqual(tela.fontes, ['https://support.microsoft.com/excel']);
  // #### vira título; o bloco de código fica intacto (não vira trilha nem tópico).
  assert.match(tela.pagina!, /^# Explicação/);
  assert.match(tela.pagina!, /## isto é código/);
  assert.ok(!tr.topicos[1].pagina!.includes('Antes:'));
  assert.deepEqual(p.fontes, [
    { titulo: 'Suporte do Excel', url: 'https://support.microsoft.com/excel', tipo: 'doc', nota: 'Oficial' },
    { titulo: 'Vídeo do curso', url: 'https://youtube.com/watch?v=x', tipo: 'video' },
  ]);
  assert.deepEqual(p.mapas![0].raiz, { texto: 'Excel', filhos: [{ texto: 'Tela', filhos: [{ texto: 'Faixa' }] }, { texto: 'Fórmulas' }] });
  // Vários itens no primeiro nível: o nome do mapa vira o centro.
  assert.deepEqual(p.mapas![1].raiz, { texto: 'Solto', filhos: [{ texto: 'A' }, { texto: 'B' }] });
  assert.deepEqual(p.ciclos, [{ nome: 'Começar', trilha: 'Primeiros passos' }]);
});

test('curso.md: importa com notebook, subpáginas formatadas e registro', () => {
  const r = applyPack(emptyStudy(), mdCourseToPack(md) as StudyPack, NOW);
  assert.deepEqual(r.added, { trilhas: 2, topicos: 3, paginas: 5, fontes: 2, mapas: 2, ciclos: 1, perguntas: 0, questionarios: 0, projeto: 0 });
  const nb = r.study.notebooks.find((n) => n.id === r.notebookId)!;
  const tela = nb.pages.find((p) => p.name === 'A tela do Excel')!;
  assert.equal(tela.doc.content![0].type, 'heading');
  assert.equal(tela.doc.content!.find((n) => n.type === 'codeBlock')!.content![0].text, '## isto é código, não é trilha\n### Tópico: nem tópico');
  assert.match(docText(tela.doc), /Abrir o Excel/);
  assert.deepEqual(r.study.packs, [{ id: 'excel-basico', name: 'Excel do básico', importedAt: NOW, parts: 1, project: null }]);
  assert.equal(library(r.study).area('pk-excel-basico')?.name, 'Planilhas');
  // Parte 2 com o mesmo id: só acrescenta e conta a parte.
  const r2 = applyPack(r.study, readCourse(md.replace('## Trilha: Tabelas', '## Trilha: Tabelas\n### Tópico: Ordenar')) as StudyPack, NOW);
  assert.equal(r2.added.topicos, 1);
  assert.equal(r2.study.packs[0].parts, 2);
  // Passa pelo backup sem perder o registro.
  assert.deepEqual(normalizeStudy(JSON.parse(JSON.stringify(r2.study))).packs, r2.study.packs);
});

test('curso.md: problemas explicados', () => {
  assert.match(mdCourseToPack(md.replace(COURSE_END, '')) as string, /incompleto/);
  assert.match(mdCourseToPack(`${COURSE_END}`) as string, /cabeçalho/);
  assert.match(mdCourseToPack(md.replace('nome: Excel do básico\n', '')) as string, /"nome"/);
  assert.match(mdCourseToPack(md.replace('formato: central-pessoal/curso', 'formato: outro')) as string, /não é um curso/);
  assert.match(mdCourseToPack(`---\nnome: X\narea: Y\n---\n### Tópico: solto\n${COURSE_END}`) as string, /fora de uma trilha/);
  assert.match(mdCourseToPack(`---\nnome: X\narea: Y\n---\n# Tema: Vazio\n${COURSE_END}`) as string, /nenhuma trilha/);
  assert.match(fixRequest('falta X'), /falta X[\s\S]*fim do curso/);
});

test('ler o que foi colado: .md dentro de crases, JSON no meio do texto, vazio', () => {
  const fenced = 'Segue:\n```markdown\n' + md.slice(md.indexOf('---')) .replace(/\n\nBons estudos!$/, '') + '\n```\n';
  assert.equal((readCourse(fenced) as StudyPack).nome, 'Excel do básico');
  const json = JSON.stringify(mdCourseToPack(md));
  assert.equal((readCourse(`Claro! Aqui está:\n\`\`\`json\n${json}\n\`\`\`\nAbraços`) as StudyPack).id, 'excel-basico');
  assert.match(readCourse('   ') as string, /Nada para importar/);
  assert.match(readCourse('só conversa') as string, /Não encontrei/);
});

test('prompt: leva tema, nível, tamanho e o formato com a marca de fim', () => {
  const p = coursePrompt('Excel do básico ao avançado', 'intermediario', 'medio');
  assert.match(p, /TEMA DO CURSO: Excel do básico ao avançado/);
  assert.match(p, /NÍVEL: intermediário/);
  assert.match(p, /TAMANHO: médio/);
  assert.match(p, /ARQUIVO chamado curso\.md/);
  assert.ok(p.includes(COURSE_END));
  // O exemplo do próprio prompt é um curso válido (o formato que a IA copia funciona).
  const exemplo = p.slice(p.indexOf('---'), p.indexOf(COURSE_END) + COURSE_END.length);
  assert.equal(typeof mdCourseToPack(exemplo), 'object', String(mdCourseToPack(exemplo)));
});

test('gerenciar: listar e excluir só o curso ou tudo', () => {
  let s = applyPack(emptyStudy(), mdCourseToPack(md) as StudyPack, NOW).study;
  // Uma fonte do curso usada também num notebook da pessoa nunca é apagada.
  const shared = s.sources.find((f) => f.url.includes('support.microsoft'))!;
  s = { ...s, notebooks: [...s.notebooks, { id: 'meu', name: 'Meu', desc: '', trackId: null, pages: [{ id: 'pg', parentId: null, name: 'Notas', topicId: s.tracks[0].topics[0].id, doc: { type: 'doc', content: [{ type: 'paragraph' }] }, sourceIds: [shared.id], explain: '', questions: [], quiz: [], quizDone: null, updatedAt: NOW }], log: [], createdAt: NOW, updatedAt: NOW }] };
  const [c] = listCourses(s);
  assert.deepEqual({ id: c.id, name: c.name, tracks: c.tracks, topics: c.topics, pages: c.pages, maps: c.maps }, { id: 'excel-basico', name: 'Excel do básico', tracks: 2, topics: 3, pages: 5, maps: 2 });

  const soCurso = removeCourse(s, c.id);
  assert.equal(soCurso.tracks.length, 0);
  assert.equal(soCurso.themes.length, 0);
  assert.equal(soCurso.areas.length, 0);
  assert.equal(soCurso.cycles.length, 0);
  assert.equal(soCurso.maps.length, 0);
  assert.equal(soCurso.packs.length, 0);
  // O notebook do curso fica com o texto; as páginas só perdem a ligação com a trilha.
  const nb = soCurso.notebooks.find((n) => n.id === 'pk-excel-basico-nb')!;
  assert.equal(nb.pages.length, 5);
  assert.ok(nb.pages.every((p) => p.topicId === null));
  assert.match(docText(nb.pages.find((p) => p.name === 'A tela do Excel')!.doc), /Células/);
  assert.equal(soCurso.notebooks.find((n) => n.id === 'meu')!.pages[0].topicId, null);
  assert.equal(soCurso.sources.length, 2);
  // Notebook que sobrou ainda aparece na lista (para poder apagar tudo depois).
  assert.equal(listCourses(soCurso).length, 1);

  const tudo = removeCourse(s, c.id, true);
  assert.equal(tudo.notebooks.some((n) => n.id === 'pk-excel-basico-nb'), false);
  assert.deepEqual(tudo.sources.map((f) => f.id), [shared.id]);
  assert.deepEqual(tudo.sources[0].notebookIds, []);
  assert.equal(listCourses(tudo).length, 0);
  assert.equal(tudo.notebooks.find((n) => n.id === 'meu')!.pages.length, 1);

  // Importar de novo depois de excluir traz tudo de volta.
  assert.equal(applyPack(tudo, mdCourseToPack(md) as StudyPack, NOW).added.trilhas, 2);
});

test('gerenciar: curso antigo (sem registro) é achado pelo notebook; área do app não é apagada', () => {
  const p = { ...(mdCourseToPack(md) as StudyPack), area: { nome: 'Produtividade', catalogo: 'prod' } };
  const s = { ...applyPack(emptyStudy(), p, NOW).study, packs: [] };
  const [c] = listCourses(s);
  assert.equal(c.id, 'excel-basico');
  assert.equal(c.name, 'Excel');
  const r = removeCourse(s, c.id, true);
  assert.equal(r.themes.length, 0);
  assert.ok(library(r).area('prod'));
});

test('excluir o que a pessoa criou: área com tema, trilha, ciclo e notebook ligado', () => {
  const s = {
    ...emptyStudy(),
    archived: ['minha'],
    areas: [{ id: 'minha', name: 'Contratos', desc: '' }],
    themes: [{ id: 'th', areaId: 'minha', name: 'Gestão' }, { id: 'th2', areaId: 'lang', name: 'Outro' }],
    tracks: [{ id: 'tr', themeId: 'th', name: 'Base', desc: '', topics: [{ id: 'tp', name: 'Tópico' }] }, { id: 'tr2', themeId: 'th2', name: 'Fica', desc: '', topics: [] }],
    cycles: [{ id: 'c1', trackId: 'tr' } as never, { id: 'c2', trackId: 'tr2' } as never],
    notebooks: [
      { id: 'nb', name: 'Notas', desc: '', trackId: 'tr', pages: [{ id: 'p', parentId: null, name: 'P', topicId: 'tp', doc: { type: 'doc', content: [] }, sourceIds: [], explain: '', questions: [], quiz: [], quizDone: null, updatedAt: NOW }], log: [], createdAt: NOW, updatedAt: NOW },
    ],
    maps: [{ id: 'm', name: 'M', root: { id: 'r', text: 'R', children: [] }, notebookId: 'nb', pageId: null, createdAt: NOW, updatedAt: NOW } as never],
    sources: [{ id: 'f', title: 'F', url: '', kind: 'site', note: '', notebookIds: ['nb'] } as never],
  };
  assert.deepEqual(mineReach(s, { areas: ['minha'] }), { tracks: 1, cycles: 1, notebooks: 1, pages: 1 });
  const so = removeMine(s, { areas: ['minha'] });
  assert.deepEqual(so.areas, []);
  assert.deepEqual(so.archived, []);
  assert.deepEqual(so.themes.map((t) => t.id), ['th2']);
  assert.deepEqual(so.tracks.map((t) => t.id), ['tr2']);
  assert.deepEqual(so.cycles.map((c) => c.id), ['c2']);
  assert.equal(so.notebooks[0].trackId, null);
  assert.equal(so.notebooks[0].pages[0].topicId, null);
  assert.equal(so.maps.length, 1);
  const tudo = removeMine(s, { areas: ['minha'] }, true);
  assert.equal(tudo.notebooks.length, 0);
  assert.equal(tudo.maps.length, 0);
  assert.deepEqual(tudo.sources[0].notebookIds, []);
  // Só uma trilha: o tema e a área ficam.
  const tr = removeMine(s, { tracks: ['tr'] });
  assert.deepEqual(tr.themes.length, 2);
  assert.deepEqual(tr.tracks.map((t) => t.id), ['tr2']);
});

test('arquivar um curso esconde os temas e trilhas que vieram dele', () => {
  assert.equal(isHidden(['pk-excel'], 'prod', 'pk-excel-tr-base'), true);
  assert.equal(isHidden(['pk-excel'], 'prod', 'pk-excel2-tr-base'), false);
  assert.equal(isHidden(['prod'], 'prod', 'qualquer'), true);
  assert.equal(isHidden([], 'prod', 'pk-excel-tr-base'), false);
});

test('tutorial de Estudos: cartão aparece por padrão e o arquivado sobrevive ao backup', () => {
  assert.equal(normalizeStudy({}).tutorialOff, false);
  assert.equal(normalizeStudy({ tutorialOff: true }).tutorialOff, true);
  assert.equal(emptyStudy().tutorialOff, false);
});

test('descrição curta de trilha: sem marcas de texto (C17)', () => {
  assert.equal(shortDesc('## Sobre esta trilha\nO app por dentro: **para que serve** e `código`.\n> Próximas partes: Parte 2.'), 'O app por dentro: para que serve e código. Próximas partes: Parte 2.');
  assert.equal(shortDesc('## Sobre esta trilha O app que você usa. Cada página tem **para que serve**, **onde ver**.'), 'O app que você usa. Cada página tem para que serve, onde ver.');
  assert.equal(shortDesc('Frase simples.'), 'Frase simples.');
});

test('N11.5: tópico fora do ciclo entra no ciclo da trilha dele ao estudar ou concluir', () => {
  // O curso chega com o ciclo da 1ª trilha; a 2ª está fora.
  const s0 = applyPack(emptyStudy(), mdCourseToPack(md) as StudyPack, NOW).study;
  const fora = courseView(s0, 'excel-basico').tracks[1].topics[0];
  assert.equal(fora.status, null);
  const s1 = markCourseTopic(s0, 'excel-basico', fora.id, 'feito', '2026-12-28', NOW);
  const v1 = courseView(s1, 'excel-basico');
  assert.equal(v1.tracks[1].topics[0].status, 'feito');
  assert.equal(s1.cycles.length, s0.cycles.length + 1);
  assert.equal(s1.cycles[0].trackId, v1.tracks[1].id);
  assert.equal(s1.cycles[0].notebookId, 'pk-excel-basico-nb');
  // Quem já está num ciclo só muda de situação; os outros ciclos ficam como estavam.
  assert.equal(s1.cycles[1], s0.cycles[0]);
  const s2 = markCourseTopic(s1, 'excel-basico', fora.id, 'andando', '2026-12-28', NOW);
  assert.equal(s2.cycles.length, s1.cycles.length);
  assert.equal(courseView(s2, 'excel-basico').tracks[1].topics[0].status, 'andando');

  // Sem nenhum ciclo, entra só a trilha do tópico, não o curso inteiro.
  const nada = { ...s0, cycles: [] };
  const s3 = markCourseTopic(nada, 'excel-basico', courseView(nada, 'excel-basico').tracks[0].topics[0].id, 'andando', '2026-12-28', NOW);
  assert.equal(s3.cycles.length, 1);
  assert.equal(courseView(s3, 'excel-basico').outside, courseView(nada, 'excel-basico').tracks[1].topics.length);
  // Tópico que não é do curso: nada muda.
  assert.equal(markCourseTopic(nada, 'excel-basico', 'outro', 'feito', '2026-12-28', NOW), nada);
});

test('M72a: página do curso, Começar cria o ciclo e Estudar agora acha o próximo', () => {
  const imported = applyPack(emptyStudy(), mdCourseToPack(md) as StudyPack, NOW).study;
  // O curso já trouxe um ciclo para a 1ª trilha: Começar só completa com a 2ª.
  assert.equal(courseView(imported, 'excel-basico').outside, 1);
  const parcial = startCourse(imported, 'excel-basico', '2026-11-17', NOW);
  assert.equal(parcial.cycles.length, 2);
  assert.equal(courseView(parcial, 'excel-basico').outside, 0);

  const s0 = { ...imported, cycles: [] };
  const v0 = courseView(s0, 'excel-basico');
  assert.equal(v0.total, 3);
  assert.equal(v0.started, false);
  assert.equal(v0.outside, 3);
  assert.equal(v0.notebookId, 'pk-excel-basico-nb');
  assert.equal(v0.next?.id, v0.tracks[0].topics[0].id);
  assert.ok(v0.tracks[0].topics[0].pageId, 'o tópico aponta para a página do notebook');

  const s1 = startCourse(s0, 'excel-basico', '2026-11-17', NOW);
  assert.equal(s1.cycles.length, 2, 'um ciclo por trilha');
  assert.ok(s1.cycles.every((c) => c.notebookId === 'pk-excel-basico-nb'));
  const v1 = courseView(s1, 'excel-basico');
  assert.equal(v1.started, true);
  assert.equal(v1.outside, 0);
  // Começar de novo não duplica nada.
  assert.equal(startCourse(s1, 'excel-basico', '2026-11-17', NOW), s1);

  // Concluir o primeiro: o próximo passa a ser o segundo; Estudando vem antes de A estudar.
  const [a, b, c] = v1.tracks.flatMap((t) => t.topics);
  const done = (st: typeof s1, id: string, status: 'feito' | 'andando') => ({ ...st, cycles: st.cycles.map((x) => (x.id === courseView(st, 'excel-basico').tracks.flatMap((t) => t.topics).find((t) => t.id === id)!.cycleId ? setTopicStatus(x, id, status, '2026-11-18') : x)) });
  const s2 = done(s1, a.id, 'feito');
  assert.equal(courseView(s2, 'excel-basico').next?.id, b.id);
  assert.equal(courseView(s2, 'excel-basico').done, 1);
  const s3 = done(s2, c.id, 'andando');
  assert.equal(courseView(s3, 'excel-basico').next?.id, c.id);
});

// ---------- M72c: perguntas, questionário, prova, projeto e materiais ----------

const md72c = `---
formato: central-pessoal/curso
versao: 1
id: excel-procv
nome: Excel PROCV
area: Planilhas
---

# Tema: Fórmulas

## Trilha: Busca
Descrição: Procurar valores.

### Tópico: PROCV
Fontes: https://support.microsoft.com/procv

#### Explicação
Procura na 1ª coluna.

#### Perguntas
- Para que serve o 4º argumento? | Exato ou aproximado
- Onde o PROCV procura? | Na 1ª coluna

#### Questionário
1. O que faz VERDADEIRO no 4º argumento?
- [ ] Busca exata
- [x] Aceita o mais próximo
- [ ] Busca da direita para a esquerda
> Com VERDADEIRO, a 1ª coluna precisa estar em ordem.
2. Qual função substitui o PROCV?
Resposta: PROCX
3. Pergunta sem resposta?

### Tópico: PROCX
#### Explicação
Mais nova.

# Prova: Busca
1. PROCV procura em qual coluna?
- [x] Na primeira
- [ ] Na última

# Projeto: Planilha de estoque
Monte uma planilha real.
- [ ] Tabela de produtos
- [ ] Busca com PROCV

# Materiais
- [Ajuda](https://support.microsoft.com/procv) | site | Oficial

${COURSE_END}`;

test('M72c: curso.md com perguntas, questionário, prova, projeto e materiais', () => {
  const p = mdCourseToPack(md72c);
  assert.ok(typeof p !== 'string', String(p));
  const tr = p.temas[0].trilhas[0];
  const t = tr.topicos[0];
  assert.deepEqual(t.perguntas, [
    { pergunta: 'Para que serve o 4º argumento?', resposta: 'Exato ou aproximado' },
    { pergunta: 'Onde o PROCV procura?', resposta: 'Na 1ª coluna' },
  ]);
  assert.equal(t.questionario?.length, 2, 'pergunta sem opções e sem resposta fica de fora');
  assert.deepEqual(t.questionario?.[0], { pergunta: 'O que faz VERDADEIRO no 4º argumento?', opcoes: ['Busca exata', 'Aceita o mais próximo', 'Busca da direita para a esquerda'], certa: 1, explicacao: 'Com VERDADEIRO, a 1ª coluna precisa estar em ordem.' });
  assert.deepEqual(t.questionario?.[1], { pergunta: 'Qual função substitui o PROCV?', resposta: 'PROCX' });
  // Perguntas e questionário não entram no texto da página.
  assert.ok(!t.pagina?.includes('Questionário') && !t.pagina?.includes('4º argumento'));
  assert.ok(t.pagina?.includes('Procura na 1ª coluna'));
  assert.equal(tr.topicos[1].questionario, undefined);
  assert.equal(tr.prova?.length, 1);
  assert.deepEqual(p.projeto, { nome: 'Planilha de estoque', texto: 'Monte uma planilha real.', entregas: ['Tabela de produtos', 'Busca com PROCV'] });
  assert.equal(p.fontes?.[0].url, 'https://support.microsoft.com/procv');
});

test('M72c: importar guarda as perguntas até concluir, o questionário na página e o projeto no curso', async () => {
  const { reviewDay, activateQuestions, questionsByTopic } = await import('./revisar.ts');
  const p = mdCourseToPack(md72c) as StudyPack;
  const r = applyPack(emptyStudy(), p, NOW);
  assert.equal(r.added.perguntas, 2);
  assert.equal(r.added.questionarios, 2, 'questionário do tópico + prova da trilha');
  assert.equal(r.added.projeto, 1);
  const nb = r.study.notebooks[0];
  const page = nb.pages.find((x) => x.name === 'PROCV')!;
  assert.equal(page.questions.length, 2);
  assert.ok(page.questions.every((q) => q.due === ''), 'guardadas: só entram no Revisar ao concluir');
  assert.equal(reviewDay(r.study, '2026-11-20').total, 0);
  assert.equal(questionsByTopic(r.study).size, 0);
  assert.equal(page.quiz[0].right, 1);
  assert.equal(nb.pages.find((x) => x.name === 'Busca')!.quiz.length, 1, 'prova na página da trilha');
  // Concluir o tópico liga as perguntas (voltam amanhã).
  const on = activateQuestions(page, '2026-11-18');
  assert.ok(on.questions.every((q) => q.due === '2026-11-19'));
  // Projeto: todas as entregas feitas = concluído (e volta a aberto ao desmarcar).
  const { toggleProjectItem } = await import('./curso.ts');
  const pj = r.study.packs[0].project!;
  assert.equal(pj.items.length, 2);
  let s = toggleProjectItem(r.study, 'excel-procv', pj.items[0].id, '2026-11-18');
  assert.equal(s.packs[0].project!.doneAt, null);
  s = toggleProjectItem(s, 'excel-procv', pj.items[1].id, '2026-11-18');
  assert.equal(s.packs[0].project!.doneAt, '2026-11-18');
  s = toggleProjectItem(s, 'excel-procv', pj.items[1].id, '2026-11-19');
  assert.equal(s.packs[0].project!.doneAt, null);
  // Importar de novo não repete nem mexe no andamento.
  const again = applyPack(s, p, NOW);
  assert.equal(again.added.perguntas + again.added.questionarios + again.added.projeto, 0);
  assert.equal(again.study.packs[0].project!.items[0].done, true);
  // Sobrevive ao normalize (backup).
  const n = normalizeStudy(JSON.parse(JSON.stringify(again.study)));
  assert.equal(n.packs[0].project!.items.length, 2);
  assert.equal(n.notebooks[0].pages.find((x) => x.name === 'PROCV')!.questions[0].due, '');
  assert.equal(n.notebooks[0].pages.find((x) => x.name === 'PROCV')!.quiz.length, 2);
});

test('M72c: curso antigo importado de novo ganha questionário e perguntas nas páginas sem', () => {
  const p = mdCourseToPack(md72c) as StudyPack;
  const bare: StudyPack = { ...p, projeto: undefined, temas: p.temas.map((t) => ({ ...t, trilhas: t.trilhas.map((tr) => ({ ...tr, prova: undefined, topicos: tr.topicos.map((x) => ({ ...x, perguntas: undefined, questionario: undefined })) })) })) };
  const old = applyPack(emptyStudy(), bare, NOW).study;
  const r = applyPack(old, p, NOW);
  const page = r.study.notebooks[0].pages.find((x) => x.name === 'PROCV')!;
  assert.equal(page.quiz.length, 2);
  assert.equal(page.questions.length, 2);
  assert.equal(r.study.packs[0].project?.name, 'Planilha de estoque');
});

test('M72c: o prompt segue as marcas e o de formulário traz o formato do questionário', async () => {
  const { formPrompt } = await import('./curso.ts');
  const all = coursePrompt('Excel', 'iniciante', 'curto');
  for (const s of ['#### Perguntas', '#### Questionário', '# Prova:', '# Projeto:', '# Materiais', 'Fontes:']) assert.ok(all.includes(s), s);
  const none = coursePrompt('Excel', 'iniciante', 'curto', []);
  for (const s of ['#### Perguntas', '#### Questionário', '# Prova:', '# Projeto:', '# Materiais', 'Fontes: http']) assert.ok(!none.includes(s), s);
  assert.ok(none.includes('Não coloque links'));
  const f = formPrompt('Avaliação');
  assert.ok(f.includes('#### Questionário') && f.includes(COURSE_END) && f.includes('nome: Avaliação'));
  // O exemplo do próprio prompt de formulário é lido pelo app.
  const sample = f.slice(f.indexOf('---'), f.indexOf(COURSE_END) + COURSE_END.length);
  const pk = mdCourseToPack(sample);
  assert.ok(typeof pk !== 'string', String(pk));
  assert.equal(pk.temas[0].trilhas[0].topicos[0].questionario?.length, 2);
});

test('curso importado de novo: tópico já concluído manda as perguntas para o Revisar', () => {
  const p = mdCourseToPack(md72c) as StudyPack;
  const bare: StudyPack = { ...p, projeto: undefined, temas: p.temas.map((t) => ({ ...t, trilhas: t.trilhas.map((tr) => ({ ...tr, prova: undefined, topicos: tr.topicos.map((x) => ({ ...x, perguntas: undefined, questionario: undefined })) })) })) };
  const started = startCourse(applyPack(emptyStudy(), bare, NOW).study, 'excel-procv', '2026-11-18', NOW);
  const topicId = started.notebooks[0].pages.find((x) => x.name === 'PROCV')!.topicId;
  const done = { ...started, cycles: started.cycles.map((c) => ({ ...c, topics: c.topics.map((t) => (t.id === topicId ? { ...t, status: 'feito' as const, doneAt: '2026-11-18' } : t)) })) };
  const due = (s: StudyData) => s.notebooks[0].pages.find((x) => x.name === 'PROCV')!.questions.map((q) => q.due);
  assert.ok(due(applyPack(started, p, NOW).study).every((d) => d === ''), 'ainda não concluído: seguem guardadas');
  const on = due(applyPack(done, p, NOW).study);
  assert.ok(on.length === 2 && on.every((d) => d > '2026-11-17'), 'concluído: já têm data para voltar');
});

test('materiais com endereços longos e parecidos ficam com ids diferentes', () => {
  const url = (x: string) => `https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-${x}-0bbc8083-26fe-4963-8ab8-93a18ad188a1`;
  const p = mdCourseToPack(md72c) as StudyPack;
  const pack: StudyPack = { ...p, fontes: ['cont-ses', 'corresp', 'cont-se'].map((x) => ({ titulo: x, url: url(x) })) };
  const r = applyPack(emptyStudy(), pack, NOW);
  assert.equal(new Set(r.study.sources.map((x) => x.id)).size, 3);
  assert.equal(applyPack(r.study, pack, NOW).added.fontes, 0, 'importar de novo não repete');
});
