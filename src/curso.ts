/**
 * M36: importar um curso feito por IA.
 * - A IA entrega um arquivo `curso.md` (formato abaixo) ou o pacote em JSON do M31.
 * - `readCourse` aceita os dois, inclusive colados no meio de uma resposta, e devolve o mesmo
 *   pacote do importador (`applyPack`). Arquivo sem a marca de fim é recusado (veio cortado).
 * - `listCourses` e `removeCourse` são o "Gerenciar cursos" da Biblioteca.
 */
import type { StudyCycle, StudyData, StudyStatus } from './types.ts';
import { newCycle, setTopicStatus, topicState } from './estudos.ts';
import { PACK_FORMAT, parsePack, slug, type PackNode, type PackQuiz, type PackTopic, type StudyPack } from './studyPack.ts';

export const COURSE_FORMAT = 'central-pessoal/curso';
export const COURSE_END = '<!-- fim do curso -->';
const KINDS = ['site', 'video', 'artigo', 'livro', 'pdf', 'doc', 'curso', 'podcast', 'outro'];

// ---------- Ler o arquivo ----------

/** Dentro dos textos, #### vira título e ##### vira subtítulo (o importador entende # e ##). */
const pageLine = (l: string) => l.replace(/^#####\s+/, '## ').replace(/^####\s+/, '# ');

/**
 * M72c: lê um questionário em texto.
 *   1. Pergunta?
 *   - [ ] errada
 *   - [x] certa
 *   > Explicação da resposta
 *   2. Pergunta de resposta curta?
 *   Resposta: a resposta
 * Pergunta sem opções e sem "Resposta:" fica de fora.
 */
export function parseQuiz(lines: string[]): PackQuiz[] {
  const out: PackQuiz[] = [];
  let cur: PackQuiz | null = null;
  const why: string[] = [];
  const close = () => {
    if (cur) {
      if (why.length) cur.explicacao = why.join(' ');
      const ok = (cur.opcoes?.length ?? 0) >= 2 || !!cur.resposta;
      if (ok) {
        if (cur.opcoes && !cur.opcoes.length) delete cur.opcoes;
        out.push(cur);
      }
    }
    cur = null;
    why.length = 0;
  };
  for (const raw of lines) {
    const l = raw.trim();
    if (!l) continue;
    let m: RegExpExecArray | null;
    if ((m = /^[-*]\s+\[([ xX])\]\s+(.+)$/.exec(l))) {
      if (!cur) continue;
      const c: PackQuiz = cur;
      c.opcoes ??= [];
      if (m[1].toLowerCase() === 'x' && c.certa === undefined) c.certa = c.opcoes.length;
      c.opcoes.push(m[2].trim());
    } else if ((m = /^Resposta\s*:\s*(.+)$/i.exec(l))) {
      if (cur) (cur as PackQuiz).resposta = m[1].trim();
    } else if ((m = /^(?:>\s*|Explica[çc][ãa]o\s*:\s*)(.+)$/i.exec(l))) {
      if (cur) why.push(m[1].trim());
    } else if ((m = /^(?:\d+[.)]|[-*])\s+(.+)$/.exec(l)) || (m = /^(.+\?)$/.exec(l))) {
      close();
      cur = { pergunta: m[1].trim(), opcoes: [] };
    }
  }
  close();
  return out;
}

/** M72c: "- Pergunta? | resposta curta" (ou "P: … / R: …"). */
export function parseQuestions(lines: string[]): NonNullable<PackTopic['perguntas']> {
  const out: NonNullable<PackTopic['perguntas']> = [];
  for (const raw of lines) {
    const l = raw.trim().replace(/^(?:[-*]|\d+[.)])\s+/, '');
    let m: RegExpExecArray | null;
    if ((m = /^(.+?)\s*\|\s*(.+)$/.exec(l))) out.push({ pergunta: m[1].trim(), resposta: m[2].trim() });
    else if ((m = /^P\s*:\s*(.+)$/i.exec(l))) out.push({ pergunta: m[1].trim(), resposta: '' });
    else if ((m = /^R\s*:\s*(.+)$/i.exec(l)) && out.length && !out[out.length - 1].resposta) out[out.length - 1].resposta = m[1].trim();
  }
  return out.filter((x) => x.pergunta && x.resposta);
}

/** Lê o `curso.md`. Devolve o pacote ou o motivo, em português, de não dar para importar. */
export function mdCourseToPack(md: string): StudyPack | string {
  const text = md.replace(/\r/g, '').replace(/^﻿/, '');
  const end = text.indexOf(COURSE_END);
  if (end < 0) return 'O arquivo veio incompleto (falta a linha final "<!-- fim do curso -->"). Peça para a IA gerar o arquivo de novo, inteiro.';
  const lines = text.slice(0, end).split('\n');
  // Cabeçalho entre --- e --- (pode haver texto da IA antes).
  const start = lines.findIndex((l) => l.trim() === '---');
  const close = start < 0 ? -1 : lines.findIndex((l, i) => i > start && l.trim() === '---');
  if (start < 0 || close < 0) return 'Falta o cabeçalho do curso (entre as linhas ---) com id, nome e área.';
  const head: Record<string, string> = {};
  for (const l of lines.slice(start + 1, close)) {
    const m = /^\s*([a-z_]+)\s*:\s*(.*)$/i.exec(l);
    if (m) head[m[1].toLowerCase()] = m[2].trim().replace(/^["']|["']$/g, '');
  }
  if (head.formato && head.formato !== COURSE_FORMAT) return 'Este arquivo não é um curso do MyKhaos (o "formato" do cabeçalho está diferente).';
  if (!head.nome) return 'Falta o "nome" do curso no cabeçalho.';
  if (!head.area) return 'Falta a "area" do curso no cabeçalho.';

  const temas: StudyPack['temas'] = [];
  const fontes: NonNullable<StudyPack['fontes']> = [];
  const mapas: NonNullable<StudyPack['mapas']> = [];
  const ciclos: NonNullable<StudyPack['ciclos']> = [];
  type Track = StudyPack['temas'][number]['trilhas'][number];
  let mode: 'texto' | 'fontes' | 'mapa' | 'prova' | 'projeto' | 'nada' = 'nada';
  let track: Track | null = null;
  let topic: (PackTopic & { _lines: string[]; _q: string[]; _quiz: string[]; _sub: 'pagina' | 'perguntas' | 'quiz' }) | null = null;
  // M72c: provas das trilhas (ligadas pelo nome no fim) e o projeto do curso.
  const provas: { trilha: string; lines: string[] }[] = [];
  let projeto: { nome: string; texto: string[]; entregas: string[] } | null = null;
  let trackLines: string[] = [];
  let mapItems: { depth: number; text: string }[] = [];
  let mapName = '';
  let fence = false;

  const closeTopic = () => {
    if (topic && track) {
      const body = topic._lines.join('\n').trim();
      const perguntas = parseQuestions(topic._q);
      const questionario = parseQuiz(topic._quiz);
      track.topicos.push({
        nome: topic.nome,
        ...(body ? { pagina: body } : {}),
        ...(topic.fontes?.length ? { fontes: topic.fontes } : {}),
        ...(perguntas.length ? { perguntas } : {}),
        ...(questionario.length ? { questionario } : {}),
      });
    }
    topic = null;
  };
  const closeTrack = () => {
    closeTopic();
    if (track) {
      const body = trackLines.join('\n').trim();
      if (body) track.pagina = body;
    }
    track = null;
    trackLines = [];
  };
  const closeMap = () => {
    if (mapName && mapItems.length) {
      const roots: PackNode[] = [];
      const stack: { depth: number; node: PackNode }[] = [];
      for (const it of mapItems) {
        const node: PackNode = { texto: it.text };
        while (stack.length && stack[stack.length - 1].depth >= it.depth) stack.pop();
        if (stack.length) (stack[stack.length - 1].node.filhos ??= []).push(node);
        else roots.push(node);
        stack.push({ depth: it.depth, node });
      }
      mapas.push({ nome: mapName, raiz: roots.length === 1 ? roots[0] : { texto: mapName, filhos: roots } });
    }
    mapName = '';
    mapItems = [];
  };
  const theme = () => {
    if (!temas.length) temas.push({ nome: 'Geral', trilhas: [] });
    return temas[temas.length - 1];
  };

  for (const raw of lines.slice(close + 1)) {
    const line = raw.replace(/\s+$/, '');
    // Dentro de um bloco de código, nada é estrutura.
    if (fence || line.trimStart().startsWith('```')) {
      if (line.trimStart().startsWith('```')) fence = !fence;
      if (topic) topic._lines.push(line);
      else if (track) trackLines.push(line);
      continue;
    }
    let m: RegExpExecArray | null;
    if ((m = /^#\s+Tema\s*:\s*(.+)$/i.exec(line))) {
      closeTrack();
      closeMap();
      temas.push({ nome: m[1].trim(), trilhas: [] });
      mode = 'nada';
    } else if ((m = /^##\s+Trilha\s*:\s*(.+)$/i.exec(line))) {
      closeTrack();
      closeMap();
      track = { nome: m[1].trim(), topicos: [] };
      theme().trilhas.push(track);
      mode = 'texto';
    } else if ((m = /^###\s+T[óo]pico\s*:\s*(.+)$/i.exec(line))) {
      if (!track) return `O tópico "${m[1].trim()}" está fora de uma trilha (falta um "## Trilha:" antes dele).`;
      closeTopic();
      topic = { nome: m[1].trim(), _lines: [], _q: [], _quiz: [], _sub: 'pagina' };
      mode = 'texto';
    } else if ((m = /^#\s+Prova\s*:\s*(.+)$/i.exec(line))) {
      closeTrack();
      closeMap();
      provas.push({ trilha: m[1].trim(), lines: [] });
      mode = 'prova';
    } else if ((m = /^#\s+Projeto\s*:\s*(.+)$/i.exec(line))) {
      closeTrack();
      closeMap();
      projeto = { nome: m[1].trim(), texto: [], entregas: [] };
      mode = 'projeto';
    } else if (/^#\s+(?:Fontes|Materiais)\s*$/i.test(line)) {
      closeTrack();
      closeMap();
      mode = 'fontes';
    } else if ((m = /^#\s+Mapa\s*:\s*(.+)$/i.exec(line))) {
      closeTrack();
      closeMap();
      mapName = m[1].trim();
      mode = 'mapa';
    } else if ((m = /^#\s+Ciclo\s*:\s*(.+)$/i.exec(line))) {
      closeTrack();
      closeMap();
      const [nome, trilha] = m[1].split('|').map((x) => x.trim());
      if (nome && trilha) ciclos.push({ nome, trilha });
      mode = 'nada';
    } else if (mode === 'fontes') {
      const f = /^\s*[-*]\s+(?:\[([^\]]+)\]\(([^)\s]+)\)|(.+?)\s*\|\s*(https?:\/\/\S+))\s*(?:\|\s*([^|]*?)\s*)?(?:\|\s*(.*))?$/.exec(line);
      if (f) {
        const tipo = (f[5] ?? '').toLowerCase();
        fontes.push({ titulo: (f[1] ?? f[3]).trim(), url: (f[2] ?? f[4]).trim(), ...(KINDS.includes(tipo) ? { tipo: tipo as never } : {}), ...(f[6]?.trim() ? { nota: f[6].trim() } : {}) });
      }
    } else if (mode === 'prova') {
      provas[provas.length - 1].lines.push(line);
    } else if (mode === 'projeto' && projeto) {
      const e = /^\s*[-*]\s+\[[ xX]?\]\s+(.+)$/.exec(line);
      if (e) projeto.entregas.push(e[1].trim());
      else projeto.texto.push(line);
    } else if (mode === 'mapa') {
      const it = /^(\s*)[-*]\s+(.+)$/.exec(line.replace(/\t/g, '  '));
      if (it) mapItems.push({ depth: Math.floor(it[1].length / 2), text: it[2].trim() });
    } else if (mode === 'texto') {
      const sub = topic && /^####\s+(.+?)\s*$/.exec(line);
      if (topic && sub) {
        const t = sub[1].toLowerCase();
        topic._sub = /^perguntas/.test(t) ? 'perguntas' : /^question[áa]rio/.test(t) ? 'quiz' : 'pagina';
        if (topic._sub === 'pagina') topic._lines.push(pageLine(line));
      } else if (topic && topic._sub === 'perguntas') {
        topic._q.push(line);
      } else if (topic && topic._sub === 'quiz') {
        topic._quiz.push(line);
      } else if (topic) {
        const f = /^Fontes\s*:\s*(.+)$/i.exec(line);
        if (f && !topic._lines.some((l) => l.trim())) topic.fontes = f[1].split(/[\s,]+/).filter((u) => /^https?:\/\//.test(u));
        else if (!/^Antes\s*:/i.test(line) || topic._lines.some((l) => l.trim())) topic._lines.push(pageLine(line));
      } else if (track) {
        const d = /^Descri[çc][ãa]o\s*:\s*(.+)$/i.exec(line);
        if (d && !trackLines.some((l) => l.trim())) track.descricao = d[1].trim();
        else trackLines.push(pageLine(line));
      }
    }
  }
  closeTrack();
  closeMap();
  for (const p of provas) {
    const tr = temas.flatMap((t) => t.trilhas).find((x) => x.nome.toLowerCase() === p.trilha.toLowerCase());
    const quiz = parseQuiz(p.lines);
    if (tr && quiz.length) tr.prova = [...(tr.prova ?? []), ...quiz];
  }
  const proj = projeto as { nome: string; texto: string[]; entregas: string[] } | null;

  const pack = {
    formato: PACK_FORMAT,
    versao: 1,
    id: slug(head.id || head.nome),
    nome: head.nome,
    area: { nome: head.area, ...(head.area_descricao ? { descricao: head.area_descricao } : {}), ...(head.catalogo ? { catalogo: head.catalogo } : {}) },
    ...(head.notebook ? { notebook: { nome: head.notebook, ...(head.notebook_descricao ? { descricao: head.notebook_descricao } : {}) } } : {}),
    temas: temas.filter((t) => t.trilhas.length),
    fontes,
    mapas,
    ciclos,
    ...(proj ? { projeto: { nome: proj.nome, texto: proj.texto.join('\n').trim(), entregas: proj.entregas } } : {}),
  };
  if (!pack.temas.length) return 'O curso não tem nenhuma trilha ("## Trilha:") com tópicos ("### Tópico:").';
  return parsePack(pack);
}

/**
 * Aceita o `curso.md`, o pacote em JSON ou a resposta inteira da IA colada (com texto antes/depois
 * e com as crases de bloco de código): acha o curso sozinho.
 */
export function readCourse(text: string): StudyPack | string {
  const t = text.replace(/\r/g, '').trim();
  if (!t) return 'Nada para importar: escolha o arquivo ou cole o curso.';
  if (/^\s*formato\s*:\s*central-pessoal\/curso/m.test(t) || /^##\s+Trilha\s*:/m.test(t)) {
    // Se a IA pôs o arquivo dentro de um bloco ```markdown, tira as crases de fora.
    const inner = /```(?:markdown|md)?\n([\s\S]*?---[\s\S]*?)\n```\s*$/.exec(t);
    return mdCourseToPack(inner && inner[1].includes(COURSE_END) ? inner[1] : t);
  }
  const a = t.indexOf('{');
  const b = t.lastIndexOf('}');
  if (a < 0 || b <= a) return 'Não encontrei um curso neste texto. Use o arquivo curso.md que a IA gerou.';
  return parsePack(t.slice(a, b + 1));
}

/** Mensagem para colar na IA quando o arquivo vem com problema. */
export const fixRequest = (error: string) =>
  `O app MyKhaos não conseguiu importar o curso. Motivo: ${error}\n\nGere de novo o arquivo curso.md completo, no mesmo formato combinado, terminando com a linha ${COURSE_END}`;

// ---------- Prompt para a IA ----------

export type CourseLevel = 'iniciante' | 'intermediario' | 'avancado';
export type CourseSize = 'curto' | 'medio' | 'completo';
export const LEVELS: { value: CourseLevel; label: string }[] = [
  { value: 'iniciante', label: 'Iniciante' },
  { value: 'intermediario', label: 'Intermediário' },
  { value: 'avancado', label: 'Avançado' },
];
export const SIZES: { value: CourseSize; label: string; rule: string }[] = [
  { value: 'curto', label: 'Curto', rule: '1 tema, 2 trilhas, 4 a 6 tópicos por trilha' },
  { value: 'medio', label: 'Médio', rule: '2 temas, 2 a 3 trilhas por tema, 5 a 8 tópicos por trilha' },
  { value: 'completo', label: 'Completo', rule: '3 a 4 temas, 3 trilhas por tema, 6 a 10 tópicos por trilha (pode dividir em partes)' },
];

/** M72c: marcas do que o curso traz, além das trilhas e tópicos (todas ligadas por padrão). */
export type CourseInclude = 'perguntas' | 'questionario' | 'prova' | 'projeto' | 'materiais';
export const INCLUDES: { value: CourseInclude; label: string; hint: string }[] = [
  { value: 'perguntas', label: 'Perguntas para revisar', hint: 'vão para o Revisar' },
  { value: 'questionario', label: 'Questionário por tópico', hint: 'aparece ao concluir o tópico' },
  { value: 'prova', label: 'Prova da trilha', hint: 'no fim de cada trilha' },
  { value: 'projeto', label: 'Projeto', hint: 'no fim do curso, vai para a Carreira' },
  { value: 'materiais', label: 'Materiais', hint: 'links de sites, vídeos e PDFs' },
];
export const ALL_INCLUDES: CourseInclude[] = INCLUDES.map((i) => i.value);

/** Formato do questionário, igual no tópico, na prova da trilha e no formulário convertido. */
const QUIZ_SAMPLE = `1. Pergunta de múltipla escolha?
- [ ] Opção errada
- [x] Opção certa
- [ ] Outra opção errada
> Por que a certa está certa, em uma frase.
2. Pergunta de resposta curta?
Resposta: a resposta esperada
> Explicação curta.`;

/** O prompt pronto para colar numa IA (Claude, ChatGPT, Gemini…). */
export function coursePrompt(tema: string, nivel: CourseLevel, tamanho: CourseSize, inc: CourseInclude[] = ALL_INCLUDES): string {
  const lv = LEVELS.find((l) => l.value === nivel)!.label.toLowerCase();
  const sz = SIZES.find((s) => s.value === tamanho)!;
  const has = (x: CourseInclude) => inc.includes(x);
  const topicExtra = [
    has('perguntas') ? `\n#### Perguntas\n- Pergunta para lembrar sem olhar? | Resposta curta\n- Outra pergunta? | Resposta curta` : '',
    has('questionario') ? `\n#### Questionário\n${QUIZ_SAMPLE}` : '',
  ].join('\n');
  const rules = [
    '"catalogo": escreva idiomas, dev, ia, prod ou carreira se o curso for dessas áreas (idiomas, programação, inteligência artificial, produtividade, carreira); senão deixe vazio.',
    'Use "# Tema:", "## Trilha:" e "### Tópico:" só para a estrutura. Dentro dos textos, títulos só com #### e #####.',
    'Cada tópico tem explicação, exemplo e exercício. Nos textos use só: #### título, ##### subtítulo, - lista, 1. lista, > destaque, **negrito**, `código` e blocos de código com três crases. Sem tabelas e sem imagens.',
    ...(has('perguntas') ? ['Cada tópico termina com "#### Perguntas": 2 ou 3 perguntas para lembrar sem olhar, uma por linha, no formato "- pergunta | resposta curta" (resposta de até uma frase).'] : []),
    ...(has('questionario') ? ['Cada tópico tem "#### Questionário" com 3 perguntas: a maioria de múltipla escolha (3 ou 4 opções, só uma com [x]) e, se fizer sentido, uma de resposta curta ("Resposta:"). Depois de cada pergunta, uma linha "> explicação".'] : []),
    ...(has('prova') ? ['No fim de cada trilha, faça "# Prova: Nome exato da trilha" com 5 a 8 perguntas no mesmo formato do questionário, cobrindo a trilha toda.'] : []),
    ...(has('projeto')
      ? ['Faça um "# Projeto:" para o curso todo: um problema real para aplicar o que foi aprendido, com o enunciado em texto e de 3 a 6 entregas marcáveis ("- [ ] entrega").']
      : []),
    ...(has('materiais')
      ? [
          'Links só na seção "# Materiais", com endereços REAIS e conhecidos (documentação oficial, sites educativos, canais confiáveis, PDFs públicos). Não invente endereços. Na linha "Fontes:" de um tópico, repita exatamente endereços da lista.',
          'Tipos de material: site, video, artigo, livro, pdf, doc, curso, podcast ou outro.',
        ]
      : ['Não coloque links nem a linha "Fontes:".']),
    'Faça um "# Mapa:" por tema, com até 4 níveis e até 6 ramos, resumindo as ideias principais (2 espaços por nível).',
    'Faça um "# Ciclo:" para a primeira trilha (por onde começar).',
    `A ÚLTIMA linha do arquivo tem que ser exatamente: ${COURSE_END}`,
    'Se o curso não couber numa resposta, faça a parte 1 (com "parte: 1") e me avise. Depois eu peço a parte 2: use o MESMO id e "parte: 2", trazendo só os temas novos.',
  ];
  return `Crie um curso para eu importar no app "MyKhaos" (Central Pessoal, módulo Estudos).

TEMA DO CURSO: ${tema.trim() || '(escreva aqui o tema)'}
NÍVEL: ${lv}
TAMANHO: ${sz.label.toLowerCase()} (${sz.rule})
IDIOMA: português do Brasil, linguagem simples e didática.

ENTREGA: crie um ARQUIVO chamado curso.md para eu baixar. Se você não conseguir criar arquivos, mostre o conteúdo inteiro num único bloco de código markdown, sem nada fora dele.

O arquivo precisa seguir EXATAMENTE este formato:

---
formato: ${COURSE_FORMAT}
versao: 1
id: nome-curto-sem-acentos-com-hifens
nome: Nome do curso
area: Nome da área
area_descricao: Uma frase sobre a área
catalogo:
notebook: Nome do caderno de anotações
parte: 1
---

# Tema: Nome do tema

## Trilha: Nome da trilha
Descrição: Uma frase curta sobre a trilha.

Texto de abertura da trilha: para que serve e o que a pessoa vai aprender.

### Tópico: Nome do tópico
${has('materiais') ? 'Fontes: https://endereco-de-um-material-da-lista\n' : ''}
#### Explicação
Texto didático, com palavras simples.

#### Exemplo
Um exemplo prático.

#### Exercício
1. Uma tarefa curta para praticar.

> Dica: uma dica útil.
${topicExtra}
${has('prova') ? `\n# Prova: Nome da trilha\n${QUIZ_SAMPLE}\n` : ''}${has('projeto') ? `\n# Projeto: Nome do projeto\nO problema real a resolver e o que entregar no fim.\n- [ ] Primeira entrega\n- [ ] Segunda entrega\n` : ''}${has('materiais') ? `\n# Materiais\n- [Nome do material](https://endereco-real) | site | Por que usar este material\n` : ''}
# Mapa: Nome do mapa
- Ideia central
  - Ramo
    - Sub-ramo

# Ciclo: Nome do ciclo | Nome exato de uma trilha

${COURSE_END}

REGRAS:
${rules.map((r, i) => `${i + 1}. ${r}`).join('\n')}`;
}

/**
 * M72c: "Converter um formulário": a pessoa cola na IA um formulário (texto, print ou PDF) e a IA devolve
 * um curso.md curto, com um tópico só e o formulário como questionário (preenchível na folha Concluí).
 */
export function formPrompt(nome: string): string {
  const n = nome.trim() || 'Formulário';
  return `Vou colar abaixo um formulário (texto, print ou PDF). Transforme-o num arquivo para eu importar no app "MyKhaos" (Central Pessoal, módulo Estudos), onde ele vira um questionário preenchível.

ENTREGA: crie um ARQUIVO chamado formulario.md para eu baixar. Se você não conseguir criar arquivos, mostre o conteúdo inteiro num único bloco de código markdown, sem nada fora dele.

Formato EXATO:

---
formato: ${COURSE_FORMAT}
versao: 1
id: formulario-${slug(n) || 'novo'}
nome: ${n}
area: Formulários
---

## Trilha: ${n}
Descrição: Uma frase sobre o formulário.

### Tópico: ${n}
#### Sobre
Para que serve o formulário, em 2 ou 3 frases.

#### Questionário
${QUIZ_SAMPLE}

${COURSE_END}

REGRAS:
1. Copie TODAS as perguntas do formulário, na mesma ordem, sem inventar perguntas.
2. Pergunta com opções vira múltipla escolha (uma opção por linha "- [ ]"). Marque com [x] a certa, se o formulário disser qual é; senão, marque a primeira.
3. Pergunta aberta vira resposta curta: "Resposta:" com a resposta esperada, ou "Resposta: (livre)" se não houver uma certa.
4. "> explicação" só se o formulário trouxer; senão, deixe sem.
5. Português do Brasil. A ÚLTIMA linha tem que ser exatamente: ${COURSE_END}

FORMULÁRIO:
(cole aqui)`;
}

// ---------- Gerenciar cursos ----------

export interface CourseInfo {
  /** Prefixo dos ids do curso (slug do id do pacote). */
  id: string;
  name: string;
  importedAt: string;
  parts: number;
  tracks: number;
  topics: number;
  pages: number;
  maps: number;
  notebookId: string | null;
}

/** Cursos importados: os registrados e os de antes do registro (achados pelo notebook "pk-<id>-nb"). */
export function listCourses(study: StudyData): CourseInfo[] {
  const ids = new Map<string, { name: string; importedAt: string; parts: number }>();
  for (const p of study.packs) ids.set(p.id, { name: p.name, importedAt: p.importedAt, parts: p.parts });
  for (const n of study.notebooks) {
    const m = /^pk-(.+)-nb$/.exec(n.id);
    if (m && !ids.has(m[1])) ids.set(m[1], { name: n.name, importedAt: n.createdAt, parts: 1 });
  }
  for (const t of study.tracks) {
    const m = /^pk-(.+?)-tr-/.exec(t.id);
    if (m && ![...ids.keys()].some((k) => t.id.startsWith(`pk-${k}-tr-`))) ids.set(m[1], { name: t.name, importedAt: '', parts: 1 });
  }
  return [...ids.entries()]
    .map(([id, v]) => {
      const tracks = study.tracks.filter((t) => t.id.startsWith(`pk-${id}-tr-`));
      const nb = study.notebooks.find((n) => n.id === `pk-${id}-nb`);
      return {
        id,
        name: v.name,
        importedAt: v.importedAt,
        parts: v.parts,
        tracks: tracks.length,
        topics: tracks.reduce((s, t) => s + t.topics.length, 0),
        pages: nb?.pages.length ?? 0,
        maps: study.maps.filter((m) => m.id.startsWith(`pk-${id}-m-`)).length,
        notebookId: nb?.id ?? null,
      };
    })
    .sort((a, b) => b.importedAt.localeCompare(a.importedAt));
}

/**
 * Exclui um curso importado.
 * - `tudo = false` (padrão): sai o que veio do curso na Biblioteca (temas, trilhas, área própria sem outros temas),
 *   os ciclos dessas trilhas e os mapas do curso. O notebook fica (tem as anotações da pessoa), só perde a ligação.
 * - `tudo = true`: também o notebook do curso, os mapas dele e as fontes do curso que nenhum outro notebook usa.
 */
export function removeCourse(study: StudyData, id: string, tudo = false): StudyData {
  const pre = `pk-${id}`;
  const trackIds = new Set(study.tracks.filter((t) => t.id.startsWith(`${pre}-tr-`)).map((t) => t.id));
  const topicIds = new Set(study.tracks.filter((t) => trackIds.has(t.id)).flatMap((t) => t.topics.map((x) => x.id)));
  const themes = study.themes.filter((t) => !t.id.startsWith(`${pre}-t-`));
  const nbId = `${pre}-nb`;
  const areaGone = !themes.some((t) => t.areaId === pre);
  const unlinkPages = (n: StudyData['notebooks'][number]) => {
    const touched = n.pages.some((p) => p.topicId && topicIds.has(p.topicId)) || (n.trackId !== null && trackIds.has(n.trackId));
    return touched ? { ...n, trackId: n.trackId && trackIds.has(n.trackId) ? null : n.trackId, pages: n.pages.map((p) => (p.topicId && topicIds.has(p.topicId) ? { ...p, topicId: null } : p)) } : n;
  };
  let notebooks = study.notebooks.map(unlinkPages);
  let maps = study.maps.filter((m) => !m.id.startsWith(`${pre}-m-`));
  let sources = study.sources;
  if (tudo) {
    notebooks = notebooks.filter((n) => n.id !== nbId);
    maps = maps.filter((m) => m.notebookId !== nbId);
    const usedElsewhere = new Set(notebooks.flatMap((n) => n.pages.flatMap((p) => p.sourceIds)));
    sources = sources
      .filter((f) => !(f.id.startsWith(`${pre}-f-`) && !usedElsewhere.has(f.id) && f.notebookIds.every((x) => x === nbId)))
      .map((f) => (f.notebookIds.includes(nbId) ? { ...f, notebookIds: f.notebookIds.filter((x) => x !== nbId) } : f));
  }
  return {
    ...study,
    areas: areaGone ? study.areas.filter((a) => a.id !== pre) : study.areas,
    archived: areaGone ? study.archived.filter((a) => a !== pre) : study.archived,
    themes,
    tracks: study.tracks.filter((t) => !trackIds.has(t.id)),
    cycles: study.cycles.filter((c) => !trackIds.has(c.trackId)),
    notebooks,
    maps,
    sources,
    packs: study.packs.filter((p) => p.id !== id),
  };
}

/** O que a pessoa criou à mão e pode excluir (M38): áreas, temas ou trilhas dela, com o que estiver dentro. */
export interface MineSelection {
  areas?: string[];
  themes?: string[];
  tracks?: string[];
}

/** Quantas trilhas, ciclos e páginas de notebooks ligados uma exclusão alcança (para a confirmação). */
export function mineReach(study: StudyData, sel: MineSelection) {
  const r = mineIds(study, sel);
  const nbs = study.notebooks.filter((n) => n.trackId !== null && r.tracks.has(n.trackId));
  return { tracks: r.tracks.size, cycles: study.cycles.filter((c) => r.tracks.has(c.trackId)).length, notebooks: nbs.length, pages: nbs.reduce((s, n) => s + n.pages.length, 0) };
}

function mineIds(study: StudyData, sel: MineSelection) {
  const areas = new Set(sel.areas ?? []);
  const themes = new Set([...(sel.themes ?? []), ...study.themes.filter((t) => areas.has(t.areaId)).map((t) => t.id)]);
  const tracks = new Set([...(sel.tracks ?? []), ...study.tracks.filter((t) => themes.has(t.themeId)).map((t) => t.id)]);
  return { areas, themes, tracks };
}

/**
 * Exclui áreas, temas ou trilhas da pessoa (M38). Saem os temas e trilhas de dentro e os ciclos dessas trilhas.
 * - `tudo = false`: os notebooks ligados ficam (perdem só a ligação com a trilha e os tópicos).
 * - `tudo = true`: também os notebooks ligados e os mapas deles; as fontes ficam (só perdem a ligação).
 */
export function removeMine(study: StudyData, sel: MineSelection, tudo = false): StudyData {
  const { areas, themes, tracks } = mineIds(study, sel);
  const topicIds = new Set(study.tracks.filter((t) => tracks.has(t.id)).flatMap((t) => t.topics.map((x) => x.id)));
  const gone = new Set(tudo ? study.notebooks.filter((n) => n.trackId !== null && tracks.has(n.trackId)).map((n) => n.id) : []);
  const notebooks = study.notebooks
    .filter((n) => !gone.has(n.id))
    .map((n) => {
      const touched = (n.trackId !== null && tracks.has(n.trackId)) || n.pages.some((p) => p.topicId && topicIds.has(p.topicId));
      return touched ? { ...n, trackId: n.trackId && tracks.has(n.trackId) ? null : n.trackId, pages: n.pages.map((p) => (p.topicId && topicIds.has(p.topicId) ? { ...p, topicId: null } : p)) } : n;
    });
  return {
    ...study,
    areas: study.areas.filter((a) => !areas.has(a.id)),
    archived: study.archived.filter((a) => !areas.has(a)),
    themes: study.themes.filter((t) => !themes.has(t.id)),
    tracks: study.tracks.filter((t) => !tracks.has(t.id)),
    cycles: study.cycles.filter((c) => !tracks.has(c.trackId)),
    notebooks,
    maps: gone.size ? study.maps.filter((m) => !(m.notebookId && gone.has(m.notebookId))) : study.maps,
    sources: gone.size ? study.sources.map((f) => (f.notebookIds.some((x) => gone.has(x)) ? { ...f, notebookIds: f.notebookIds.filter((x) => !gone.has(x)) } : f)) : study.sources,
  };
}

// ---------- Página do curso (M72a) ----------

export interface CourseTopic {
  id: string;
  name: string;
  trackId: string;
  /** Situação no ciclo (null = ainda fora de qualquer ciclo). */
  status: StudyStatus | null;
  cycleId: string | null;
  /** Página do notebook do curso com o texto deste tópico (se houver). */
  pageId: string | null;
}

export interface CourseView {
  tracks: { id: string; name: string; topics: CourseTopic[]; done: number }[];
  total: number;
  done: number;
  /** Algum tópico do curso já está num ciclo. */
  started: boolean;
  /** Tópicos ainda fora de qualquer ciclo (o "Começar" cria o ciclo com eles). */
  outside: number;
  /** Próximo tópico: o que está Estudando; senão, o primeiro a estudar, na ordem do curso. */
  next: CourseTopic | null;
  notebookId: string | null;
}

/** Tudo o que a página do curso mostra, na ordem do curso: trilhas, tópicos, situação, página e próximo tópico. */
export function courseView(study: StudyData, id: string): CourseView {
  const nb = study.notebooks.find((n) => n.id === `pk-${id}-nb`) ?? null;
  const tracks = study.tracks
    .filter((t) => t.id.startsWith(`pk-${id}-tr-`))
    .map((t) => {
      const topics: CourseTopic[] = t.topics.map((x) => {
        const st = topicState(study.cycles, x.id);
        return { id: x.id, name: x.name, trackId: t.id, status: st?.status ?? null, cycleId: st?.cycle.id ?? null, pageId: nb?.pages.find((p) => p.topicId === x.id)?.id ?? null };
      });
      return { id: t.id, name: t.name, topics, done: topics.filter((x) => x.status === 'feito').length };
    });
  const all = tracks.flatMap((t) => t.topics);
  const next = all.find((x) => x.status === 'andando') ?? all.find((x) => x.status === 'afazer') ?? all.find((x) => x.status === null) ?? null;
  return {
    tracks,
    total: all.length,
    done: all.filter((x) => x.status === 'feito').length,
    started: all.some((x) => x.status !== null),
    outside: all.filter((x) => x.status === null).length,
    next,
    notebookId: nb?.id ?? null,
  };
}

/**
 * "Começar" (M72a): um ciclo por trilha do curso, com todos os tópicos que ainda não estão em nenhum ciclo,
 * na ordem do curso e ligado ao notebook do curso. Ciclos que já existem não mudam.
 */
export function startCourse(study: StudyData, id: string, today: string, now: string, trackId?: string): StudyData {
  const view = courseView(study, id);
  const made: StudyCycle[] = [];
  for (const t of view.tracks) {
    if (trackId && t.id !== trackId) continue;
    const free = t.topics.filter((x) => x.status === null).map((x) => x.id);
    if (!free.length) continue;
    const c = newCycle({ trackId: t.id, topicIds: free, name: t.name, notebookId: view.notebookId, today, now });
    made.push(c);
  }
  return made.length ? { ...study, cycles: [...made, ...study.cycles] } : study;
}

/**
 * Muda a situação de um tópico do curso (N11.5). Se ele ainda está fora de qualquer ciclo, a trilha dele entra
 * num ciclo antes: o curso que já chega com o ciclo da 1ª trilha não para quando ela termina.
 */
export function markCourseTopic(study: StudyData, id: string, topicId: string, status: StudyStatus, today: string, now: string): StudyData {
  let s = study;
  if (!topicState(s.cycles, topicId)) {
    const trackId = courseView(s, id).tracks.find((t) => t.topics.some((x) => x.id === topicId))?.id;
    if (!trackId) return study;
    s = startCourse(s, id, today, now, trackId);
  }
  const st = topicState(s.cycles, topicId);
  return st ? { ...s, cycles: s.cycles.map((c) => (c.id === st.cycle.id ? setTopicStatus(c, topicId, status, today) : c)) } : study;
}

// ---------- Projeto do curso (M72c) ----------

/** Marca ou desmarca uma entrega do projeto; com todas feitas, o projeto fica concluído (vai para a Carreira). */
export function toggleProjectItem(study: StudyData, courseId: string, itemId: string, today: string): StudyData {
  return {
    ...study,
    packs: study.packs.map((p) => {
      if (p.id !== courseId || !p.project) return p;
      const items = p.project.items.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i));
      const all = items.length > 0 && items.every((i) => i.done);
      return { ...p, project: { ...p.project, items, doneAt: all ? (p.project.doneAt ?? today) : null } };
    }),
  };
}
