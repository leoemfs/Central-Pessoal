/**
 * M37b: o documento da exportação (`src/exportar.ts`, o mesmo do PDF) em arquivo do Word (.docx).
 * Os nomes das páginas e os títulos do texto viram os estilos de título do Word: o painel de navegação e o sumário
 * funcionam, e mudar um estilo muda o documento todo. A biblioteca `docx` só carrega na hora de exportar.
 */
import type { FileChild, IParagraphOptions, Paragraph, ParagraphChild } from 'docx';
import type { RichNode } from './types.ts';
import { refLine, statusLabel, type ExportDoc } from './exportar.ts';
import { webUrl } from './links.ts';

/** Imagem pronta para o arquivo, com o tamanho em pixels. */
export interface WordImage {
  type: 'png' | 'jpg' | 'gif';
  data: Uint8Array;
  w: number;
  h: number;
}
export interface WordMedia {
  /** Desenho de cada mapa (id do mapa). */
  maps: Map<string, WordImage>;
  /** Imagens do texto (endereço da imagem). A que não abriu fica de fora e vira um link. */
  images: Map<string, WordImage>;
}

/** As mesmas cores do papel do PDF (`.pr-doc`). */
const ACCENT = '15803D';
const SOFT = '5B6270';
const LINE = 'D9DCE1';
const LINK = '1D4ED8';
const FONT = 'Calibri';
const MONO = 'Consolas';

/** Medidas do Word em twips (1/20 de ponto; 15 por pixel de tela). Folha A4 com 16 mm de margem, como no PDF. */
const PX = 15;
const MARGIN = 907;
const A4 = { width: 11906, height: 16838 };
/** Área útil em pixels. */
const AREA = { w: 672, h: 860 };
const STEP = 360;

/** Tira o que não pode existir num arquivo do Word (o Word diria que o arquivo está corrompido). */
export const cleanText = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '');

/** Cor do texto (#rgb, #rrggbb ou rgb(…)) no jeito do Word; outra coisa = sem cor. */
export function wordColor(c: unknown): string | undefined {
  if (typeof c !== 'string') return undefined;
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})(?:[0-9a-f]{2})?$/i.exec(c.trim())?.[1];
  if (hex) return (hex.length === 3 ? [...hex].map((x) => x + x).join('') : hex).toUpperCase();
  const rgb = /^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})/i.exec(c.trim());
  return rgb ? rgb.slice(1, 4).map((x) => Math.min(255, Number(x)).toString(16).padStart(2, '0')).join('').toUpperCase() : undefined;
}

/** Endereços das imagens que o texto usa, sem repetir. */
export function imageSources(doc: ExportDoc): string[] {
  const out = new Set<string>();
  const walk = (n: RichNode) => {
    if (n.type === 'image' && typeof n.attrs?.src === 'string' && /^(data:image\/|https?:)/.test(n.attrs.src)) out.add(n.attrs.src);
    n.content?.forEach(walk);
  };
  doc.sections.forEach((s) => walk(s.doc));
  return [...out];
}

/** Tamanho da imagem no papel: o original, ou menor para caber. */
export function fitImage(img: { w: number; h: number }, box: { w: number; h: number }): { width: number; height: number } {
  const k = Math.min(1, box.w / img.w, box.h / img.h);
  return { width: Math.max(1, Math.round(img.w * k)), height: Math.max(1, Math.round(img.h * k)) };
}

/** Onde o bloco está: recuo (twips), dentro de citação, de tarefa feita ou de um item de lista. */
interface Ctx {
  indent: number;
  quote?: boolean;
  done?: boolean;
  /** Nível da lista de dentro (0 = fora de listas). */
  level: number;
}

export async function wordDocument(doc: ExportDoc, media: WordMedia) {
  const [X, { estimatePageNumbersWith }] = await Promise.all([import('docx'), import('docx/layout')]);
  const o = doc.options;

  // ---------- Texto em linha ----------
  const run = (n: RichNode, c: Ctx, link: boolean) => {
    const mark = (t: string) => n.marks?.find((m) => m.type === t);
    const code = !!mark('code');
    return new X.TextRun({
      text: cleanText(n.text ?? ''),
      bold: !!mark('bold') || undefined,
      italics: !!mark('italic') || undefined,
      strike: !!mark('strike') || c.done || undefined,
      underline: mark('underline') ? {} : undefined,
      color: wordColor(mark('textStyle')?.attrs?.color) ?? (link ? undefined : c.done || c.quote ? SOFT : undefined),
      font: code ? MONO : undefined,
      shading: mark('highlight') ? { type: X.ShadingType.CLEAR, color: 'auto', fill: 'FDE68A' } : code ? { type: X.ShadingType.CLEAR, color: 'auto', fill: 'F1F3F5' } : undefined,
      style: link ? 'Hyperlink' : undefined,
    });
  };
  const link = (url: string, children: ParagraphChild[]) => new X.ExternalHyperlink({ link: cleanText(url), children });
  const urlText = (url: string) => link(url, [new X.TextRun({ text: cleanText(url), style: 'Hyperlink' })]);
  const inline = (nodes: RichNode[] | undefined, c: Ctx): ParagraphChild[] =>
    (nodes ?? []).flatMap((n): ParagraphChild[] => {
      if (n.type === 'hardBreak') return [new X.TextRun({ break: 1 })];
      if (n.type !== 'text') return inline(n.content, c);
      const url = webUrl(n.marks?.find((m) => m.type === 'link')?.attrs?.href);
      return url ? [link(url, [run(n, c, true)])] : [run(n, c, false)];
    });

  // ---------- Listas: cada lista numerada conta sozinha; uma definição para cada número inicial ----------
  const starts = new Set<number>();
  let lists = 0;
  const levels = (start: number | null) =>
    Array.from({ length: 9 }, (_, level) => ({
      level,
      format: start === null ? X.LevelFormat.BULLET : X.LevelFormat.DECIMAL,
      text: start === null ? ['•', '◦', '▪'][level % 3] : `%${level + 1}.`,
      alignment: X.AlignmentType.LEFT,
      start: start ?? 1,
      style: { paragraph: { indent: { left: STEP * (level + 1), hanging: STEP } } },
    }));

  // ---------- Blocos ----------
  const para = (children: ParagraphChild[], c: Ctx, extra: IParagraphOptions = {}) =>
    new X.Paragraph({
      ...(c.quote ? { style: 'Quote' } : c.level ? { style: 'ListParagraph' } : {}),
      ...(c.indent ? { indent: { left: c.indent } } : {}),
      ...extra,
      children,
    });
  const item = (n: RichNode, c: Ctx, first: IParagraphOptions, lead: ParagraphChild[] = []): Paragraph[] => {
    const inner: Ctx = { ...c, indent: c.indent + STEP, level: c.level + 1 };
    const [head, ...rest] = n.content ?? [];
    const own = head?.type === 'paragraph' ? head.content : undefined;
    return [
      para([...lead, ...inline(own, inner)], inner, { ...first, indent: { left: inner.indent, hanging: STEP } }),
      ...blocks(head && head.type !== 'paragraph' ? [head, ...rest] : rest, inner),
    ];
  };
  const picture = (src: string, alt: string, c: Ctx): Paragraph[] => {
    const img = media.images.get(src);
    if (!img) {
      const url = webUrl(src);
      return url ? [para([new X.TextRun({ text: `Imagem${alt ? ` (${cleanText(alt)})` : ''}: ` }), urlText(url)], c)] : [];
    }
    const size = fitImage(img, { w: AREA.w - c.indent / PX, h: AREA.h });
    return [para([new X.ImageRun({ type: img.type, data: img.data, transformation: size, altText: { name: 'Imagem', title: cleanText(alt), description: cleanText(alt) } })], c)];
  };
  function blocks(nodes: RichNode[] | undefined, c: Ctx): Paragraph[] {
    return (nodes ?? []).flatMap((n): Paragraph[] => {
      switch (n.type) {
        case 'paragraph':
          return [para(inline(n.content, c), c)];
        case 'heading': {
          // Os títulos do texto descem dois degraus: 1 e 2 são os nomes das páginas e subpáginas.
          const level = [X.HeadingLevel.HEADING_3, X.HeadingLevel.HEADING_4, X.HeadingLevel.HEADING_5][Math.min(3, Math.max(1, Number(n.attrs?.level) || 1)) - 1];
          return [new X.Paragraph({ heading: level, ...(c.indent ? { indent: { left: c.indent } } : {}), children: inline(n.content, c) })];
        }
        case 'bulletList':
          return (n.content ?? []).flatMap((li) => item(li, c, { numbering: { reference: 'marcadores', level: Math.min(8, c.level) } }));
        case 'orderedList': {
          const start = Math.max(1, Math.floor(Number(n.attrs?.start)) || 1);
          starts.add(start);
          const instance = ++lists;
          return (n.content ?? []).flatMap((li) => item(li, c, { numbering: { reference: `numeros-${start}`, instance, level: Math.min(8, c.level) } }));
        }
        case 'taskList':
          return (n.content ?? []).flatMap((li) => {
            const done = !!li.attrs?.checked;
            // Caixinha de verdade: no Word dá para marcar e desmarcar.
            const box = new X.CheckBox({ checked: done, checkedState: { value: '2611', font: 'Segoe UI Symbol' }, uncheckedState: { value: '2610', font: 'Segoe UI Symbol' } });
            return item(li, { ...c, done: done || c.done }, {}, [box, new X.TextRun({ children: [new X.Tab()] })]);
          });
        case 'blockquote':
          return blocks(n.content, { ...c, indent: c.indent + 240, quote: true });
        case 'codeBlock': {
          const text = cleanText((n.content ?? []).map((x) => x.text ?? '').join(''));
          return [para(text.split('\n').map((t, i) => new X.TextRun({ text: t, break: i ? 1 : undefined })), c, { style: 'Codigo' })];
        }
        case 'horizontalRule':
          return [para([], c, { border: { bottom: { style: X.BorderStyle.SINGLE, size: 6, space: 1, color: LINE } } })];
        case 'image':
          return typeof n.attrs?.src === 'string' ? picture(n.attrs.src, typeof n.attrs?.alt === 'string' ? n.attrs.alt : '', c) : [];
        case 'videoCard': {
          const url = webUrl(n.attrs?.url);
          const title = typeof n.attrs?.title === 'string' && n.attrs.title ? n.attrs.title : 'Vídeo';
          return url ? [para([new X.TextRun({ text: `${cleanText(title)}: `, bold: true }), urlText(url)], c)] : [];
        }
        // Alternante: sempre aberto, com o título em destaque e o conteúdo recuado.
        case 'detailsSummary':
          return [para(inline(n.content, c), c, { style: 'Alternante' })];
        case 'detailsContent':
          return blocks(n.content, { ...c, indent: c.indent + 240 });
        default:
          return blocks(n.content, c);
      }
    });
  }

  // ---------- Capa ----------
  const plain = (text: string, extra: IParagraphOptions = {}) => new X.Paragraph({ ...extra, children: [new X.TextRun({ text: cleanText(text) })] });
  const cover: FileChild[] = o.cover
    ? [
        plain(doc.course ? 'CURSO' : 'NOTEBOOK', { style: 'CapaTipo', spacing: { before: 4600 } }),
        plain(doc.course ?? doc.title, { heading: X.HeadingLevel.TITLE }),
        ...(doc.course && doc.title !== doc.course ? [plain(doc.title, { style: 'Subtitle' })] : []),
        ...(doc.desc ? [plain(doc.desc)] : []),
        new X.Paragraph({
          spacing: { before: 2200 },
          border: { top: { style: X.BorderStyle.SINGLE, size: 16, space: 10, color: ACCENT } },
          children: [...(doc.name ? [new X.TextRun({ text: cleanText(doc.name), bold: true }), new X.TextRun({ break: 1 })] : []), new X.TextRun({ text: doc.date }), new X.TextRun({ text: 'MyKhaos · Estudos', color: SOFT, size: 18, break: 1 })],
        }),
      ]
    : [];

  // ---------- Sumário e páginas ----------
  const heading = (level: 1 | 2, num: string, text: string, pageBreakBefore = false) =>
    new X.Paragraph({
      heading: level === 1 ? X.HeadingLevel.HEADING_1 : X.HeadingLevel.HEADING_2,
      pageBreakBefore: pageBreakBefore || undefined,
      children: [...(num ? [new X.TextRun({ text: `${num} `, color: ACCENT })] : []), new X.TextRun({ text: cleanText(text) })],
    });
  const toc = o.toc && doc.sections.length > 0;
  const body: FileChild[] = toc ? [plain('Sumário', { style: 'TituloSumario' }), new X.TableOfContents('Sumário', { hyperlink: true, headingStyleRange: '1-2' })] : [];
  doc.sections.forEach((s, i) => {
    body.push(heading(s.depth, s.num, s.title, s.depth === 1 && (i > 0 || toc)));
    const meta = [s.origin && `Da Biblioteca: ${s.origin}`, s.status && statusLabel(s.status)].filter(Boolean).join(' · ');
    if (meta) body.push(plain(meta, { style: 'Situacao' }));
    if (s.empty) body.push(plain('Sem anotações.', { style: 'Situacao' }));
    else body.push(...blocks(s.doc.content, { indent: 0, level: 0 }));
  });

  // ---------- Anexos: um mapa por folha; no Word, o mapa largo ganha uma folha deitada ----------
  const annex = doc.maps.map((m, i) => {
    const wide = m.orientation === 'paisagem';
    const img = media.maps.get(m.id);
    const note = [m.page && `Página: ${m.page}`, m.trimmed && 'resumido (no app tem mais ideias)'].filter(Boolean).join(' · ');
    return {
      wide,
      children: [
        ...(i === 0 ? [heading(1, '', 'Anexos: mapas mentais')] : []),
        heading(2, '', m.name),
        ...(note ? [plain(note, { style: 'Situacao' })] : []),
        img
          ? new X.Paragraph({
              alignment: X.AlignmentType.CENTER,
              children: [new X.ImageRun({ type: img.type, data: img.data, transformation: fitImage(img, wide ? { w: 990, h: 570 } : { w: AREA.w, h: 850 }), altText: { name: 'Mapa', title: cleanText(m.name), description: `Mapa mental: ${cleanText(m.name)}` } })],
            })
          : plain('O desenho deste mapa não pôde ser montado. Ele continua no app.', { style: 'Situacao' }),
      ] as FileChild[],
    };
  });

  // ---------- Referências ----------
  const refs: FileChild[] = doc.refs.length
    ? [
        heading(1, '', 'Referências'),
        ...doc.refs.map((r) => {
          const url = webUrl(r.url);
          return new X.Paragraph({
            numbering: { reference: 'numeros-1', instance: 0, level: 0 },
            children: [
              ...(url ? [new X.TextRun({ text: `${cleanText(refLine({ ...r, url: '' })).replace(/\.$/, '')}. Disponível em: ` }), urlText(url), new X.TextRun({ text: '.' })] : [new X.TextRun({ text: cleanText(refLine(r)) })]),
              ...(r.usedIn.length ? [new X.TextRun({ text: ` Usada em: ${cleanText(r.usedIn.join('; '))}.`, color: SOFT, size: 19 })] : []),
            ],
          });
        }),
      ]
    : [];
  if (refs.length) starts.add(1);

  // ---------- Folhas ----------
  const page = (wide = false) => ({ page: { size: { ...A4, orientation: wide ? X.PageOrientation.LANDSCAPE : X.PageOrientation.PORTRAIT }, margin: { top: 1020, right: MARGIN, bottom: 1134, left: MARGIN, header: 500, footer: 500 } } });
  const footer = () => new X.Footer({ children: [new X.Paragraph({ alignment: X.AlignmentType.CENTER, children: [new X.TextRun({ children: [X.PageNumber.CURRENT, ' / ', X.PageNumber.TOTAL_PAGES], color: '777777', size: 18 })] })] });
  const sections = [
    // A capa fica sozinha, sem número (o espaço em cima vai no parágrafo: nem todo programa centraliza a folha).
    ...(cover.length ? [{ properties: page(), children: cover }] : []),
    ...(body.length ? [{ properties: page(), footers: { default: footer() }, children: body }] : []),
    ...annex.map((a) => ({ properties: page(a.wide), footers: { default: footer() }, children: a.children })),
    ...(refs.length ? [{ properties: page(), footers: { default: footer() }, children: refs }] : []),
  ];

  const h = (size: number, before: number) => ({ run: { font: FONT, size, bold: true, color: '1A1A1A' }, paragraph: { spacing: { before, after: 100 }, keepNext: true, keepLines: true } });
  const name = cleanText(doc.name) || 'MyKhaos';
  return new X.Document({
    title: cleanText(doc.title),
    creator: name,
    lastModifiedBy: name,
    // Números do sumário já escritos (sem o aviso "atualizar campos?" do Word). `guess`: letra ou símbolo sem medida conhecida
    // (emoji, fonética) entra pela medida mais próxima, em vez de deixar em branco dali para baixo.
    pageNumbers: toc ? estimatePageNumbersWith({ guess: true }) : undefined,
    numbering: { config: [{ reference: 'marcadores', levels: levels(null) }, ...[...starts].map((n) => ({ reference: `numeros-${n}`, levels: levels(n) }))] },
    styles: {
      default: {
        document: { run: { font: FONT, size: 22, language: { value: 'pt-BR' } }, paragraph: { spacing: { after: 120, line: 288, lineRule: X.LineRuleType.AUTO } } },
        title: { run: { font: FONT, size: 60, bold: true, color: '1A1A1A' }, paragraph: { spacing: { after: 120 } } },
        heading1: h(36, 0),
        heading2: h(28, 320),
        heading3: h(25, 260),
        heading4: h(23, 220),
        heading5: h(22, 200),
        hyperlink: { run: { color: LINK, underline: {} } },
        listParagraph: { paragraph: { spacing: { after: 60 } } },
      },
      paragraphStyles: [
        { id: 'Subtitle', name: 'Subtitle', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 32, color: SOFT } },
        { id: 'CapaTipo', name: 'Capa: tipo', basedOn: 'Normal', next: 'Normal', run: { size: 20, bold: true, color: ACCENT, characterSpacing: 30 } },
        { id: 'TituloSumario', name: 'Título do sumário', basedOn: 'Normal', next: 'Normal', run: { size: 36, bold: true }, paragraph: { keepNext: true } },
        { id: 'Situacao', name: 'Origem e situação', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 19, color: SOFT } },
        { id: 'Quote', name: 'Quote', basedOn: 'Normal', quickFormat: true, run: { color: SOFT }, paragraph: { border: { left: { style: X.BorderStyle.SINGLE, size: 18, space: 8, color: LINE } } } },
        { id: 'Codigo', name: 'Código', basedOn: 'Normal', quickFormat: true, run: { font: MONO, size: 20 }, paragraph: { shading: { type: X.ShadingType.CLEAR, color: 'auto', fill: 'F6F7F9' }, spacing: { line: 252, lineRule: X.LineRuleType.AUTO } } },
        { id: 'Alternante', name: 'Alternante', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { bold: true, color: ACCENT }, paragraph: { spacing: { before: 120 }, keepNext: true } },
      ],
    },
    sections,
  });
}

/** O arquivo .docx pronto para baixar. */
export async function wordBlob(doc: ExportDoc, media: WordMedia): Promise<Blob> {
  const [{ Packer }, d] = await Promise.all([import('docx'), wordDocument(doc, media)]);
  return Packer.toBlob(d);
}
