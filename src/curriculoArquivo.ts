// N9.4: o arquivo PDF do currículo montado pelo próprio app (para salvar no Drive), com texto
// que dá para selecionar. Segue os 3 modelos de `curriculoPdf.ts`: mudou um modelo lá, mude aqui.
// A biblioteca (pdf-lib) só é baixada quando alguém exporta.
import type { PDFDocument, PDFFont, PDFPage, RGB } from 'pdf-lib';
import type { ResumeItem, ResumeKind } from './types.ts';
import { CV_TITLES, cvContacts, cvItems, cvPeriod, type CvDoc } from './curriculoPdf.ts';

const W = 595.28;
const H = 841.89;
const mm = (n: number) => (n * 72) / 25.4;

interface Run {
  text: string;
  font: PDFFont;
  size: number;
  color: string;
}
/** Uma linha (ou desenho) pronta: altura e como desenhar a partir do topo `y`. */
interface Line {
  h: number;
  draw: (p: PDFPage, y: number) => void;
}
/** Coluna onde o texto corre, passando para a próxima página quando enche. */
interface Column {
  x: number;
  w: number;
  page: number;
  /** Distância do topo da página. */
  y: number;
  /** Onde a coluna começa na 1ª página (a 1ª seção não leva respiro em cima). */
  start: number;
  top: number;
  bottom: number;
}

const SWAP: Record<string, string> = { '→': '->', '←': '<-', '≥': '>=', '≤': '<=', '−': '-', '‑': '-', '✓': '-', '●': '•', '▪': '•', '\u00a0': ' ', '\t': ' ' };

/** Só os caracteres que a fonte do PDF tem: acentos ficam; emojis saem. */
export function pdfText(s: string, has: (code: number) => boolean): string {
  let out = '';
  for (const ch of s.normalize('NFC')) {
    const c = SWAP[ch] ?? ch;
    if ([...c].every((x) => has(x.codePointAt(0)!))) out += c;
    else out += [...c.normalize('NFD')].filter((x) => has(x.codePointAt(0)!)).join('');
  }
  return out.replace(/ {2,}/g, ' ').trim();
}

export async function cvPdf(doc: CvDoc): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const pdf: PDFDocument = await PDFDocument.create();
  const [sans, sansBold, serif, serifBold, serifItalic] = await Promise.all(
    [StandardFonts.Helvetica, StandardFonts.HelveticaBold, StandardFonts.TimesRoman, StandardFonts.TimesRomanBold, StandardFonts.TimesRomanItalic].map((f) => pdf.embedFont(f)),
  );
  const codes = new Set(sans.getCharacterSet());
  const t = (s: string) => pdfText(s, (c) => codes.has(c));
  const color = (hex: string): RGB => rgb(parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255);

  const { model, head, items } = doc;
  const name = t(doc.name) || 'Seu nome';
  pdf.setTitle(`Currículo - ${name}`);
  pdf.setAuthor(name);
  pdf.setLanguage('pt-BR');

  const classic = model === 'classico';
  const regular = classic ? serif : sans;
  const bold = classic ? serifBold : sansBold;
  const base = classic ? 11 : 10;
  const LH = model === 'resumido' ? 1.38 : 1.42;

  const pages: PDFPage[] = [];
  const pageAt = (i: number): PDFPage => {
    while (pages.length <= i) {
      const p = pdf.addPage([W, H]);
      if (model === 'moderno') p.drawRectangle({ x: 0, y: 0, width: mm(62), height: H, color: color('#eef6f0') });
      pages.push(p);
    }
    return pages[i];
  };

  const width = (r: Run) => r.font.widthOfTextAtSize(r.text, r.size);

  /** Quebra os trechos em linhas; `firstW` é a largura da 1ª linha (para caber a data à direita). */
  function wrap(runs: Run[], w: number, firstW = w): Run[][] {
    const lines: Run[][] = [];
    let line: Run[] = [];
    let used = 0;
    const max = () => (lines.length ? w : firstW);
    const push = () => {
      lines.push(line);
      line = [];
      used = 0;
    };
    const add = (r: Run, wd: number) => {
      const last = line.at(-1);
      if (last && last.font === r.font && last.size === r.size && last.color === r.color) last.text += r.text;
      else line.push({ ...r });
      used += wd;
    };
    for (const r of runs) {
      for (const word of r.text.match(/ +|[^ ]+/g) ?? []) {
        const wd = width({ ...r, text: word });
        if (used + wd <= max()) {
          if (word[0] !== ' ' || line.length) add({ ...r, text: word }, wd);
          continue;
        }
        if (word[0] === ' ') continue; // o espaço no fim da linha some: a próxima palavra também não cabe
        if (line.length) push();
        if (wd <= max()) {
          add({ ...r, text: word }, wd);
          continue;
        }
        // Palavra maior que a linha (um link comprido): quebra no meio.
        for (const ch of word) {
          const cw = width({ ...r, text: ch });
          if (used + cw > max() && line.length) push();
          add({ ...r, text: ch }, cw);
        }
      }
    }
    if (line.length) lines.push(line);
    return lines;
  }

  function text(col: Column, runs: Run[], o: { lh?: number; indent?: number; center?: boolean; right?: Run; bullet?: Run } = {}): Line[] {
    const indent = o.indent ?? 0;
    const w = col.w - indent;
    const rightW = o.right?.text ? width(o.right) : 0;
    return wrap(runs.filter((r) => r.text), w, rightW ? w - rightW - 8 : w).map((line, i) => {
      const size = Math.max(...line.map((r) => r.size));
      const h = size * (o.lh ?? LH);
      return {
        h,
        draw: (p, y) => {
          const at = H - y - h / 2 - size * 0.34;
          const put = (r: Run, x: number) => p.drawText(r.text, { x, y: at, size: r.size, font: r.font, color: color(r.color) });
          let x = col.x + indent + (o.center ? (w - line.reduce((s, r) => s + width(r), 0)) / 2 : 0);
          if (o.bullet && i === 0) put(o.bullet, col.x + indent - 9);
          for (const r of line) {
            put(r, x);
            x += width(r);
          }
          if (rightW && i === 0) put(o.right!, col.x + col.w - rightW);
        },
      };
    });
  }

  const gap = (h: number): Line => ({ h, draw: () => undefined });
  const run = (s: string, c = '#1d1d1f', font = regular, size = base): Run => ({ text: t(s), font, size, color: c });

  /** Texto livre: linhas começadas por "-" viram tópicos. */
  function rich(col: Column, s: string, c = '#333333'): Line[] {
    return s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).flatMap((l) => {
      const m = /^[-•*]\s*(.+)$/.exec(l);
      return [...text(col, [run(m ? m[1] : l, c)], m ? { indent: 13, bullet: run('•', c) } : {}), gap(1)];
    });
  }

  const sum = (ls: Line[]) => ls.reduce((s, l) => s + l.h, 0);
  /** Põe um bloco inteiro na página; se não cabe no que resta, vai para a próxima (maior que uma página, corre). */
  function place(col: Column, block: Line[]) {
    const next = () => {
      col.page++;
      col.y = col.top;
    };
    const total = sum(block);
    if (col.y + total > H - col.bottom && col.y > col.top && total <= H - col.top - col.bottom) next();
    for (const l of block) {
      if (col.y + l.h > H - col.bottom && col.y > col.top) next();
      l.draw(pageAt(col.page), col.y);
      col.y += l.h;
    }
  }

  /** Título e blocos da seção; o título nunca fica sozinho no fim da página. */
  function section(col: Column, title: string, blocks: Line[][], o: { aside?: boolean } = {}) {
    const list = blocks.filter((b) => b.length);
    if (!list.length) return;
    const start = col.page || col.y !== col.start ? [gap(model === 'resumido' ? 11 : 14)] : [];
    const green = model === 'moderno' ? '#14532d' : '#1f8a4c';
    const h2: Run = { text: t(title).toUpperCase(), font: sansBold, size: model === 'resumido' ? 9 : 9.5, color: classic ? '#1d1d1f' : green };
    const hd = text(col, [h2]);
    const rule: Line[] = [];
    if (classic) rule.push({ h: 9, draw: (p, y) => p.drawLine({ start: { x: col.x, y: H - y - 2 }, end: { x: col.x + col.w, y: H - y - 2 }, thickness: 0.6, color: color('#999999') }) });
    else if (model === 'moderno' && !o.aside) rule.push({ h: 9, draw: (p, y) => p.drawLine({ start: { x: col.x, y: H - y - 2 }, end: { x: col.x + Math.min(col.w, width(h2)), y: H - y - 2 }, thickness: 1.5, color: color('#22c55e') }) });
    else rule.push(gap(4));
    list.forEach((b, i) => place(col, i ? b : [...start, ...hd, ...rule, ...b]));
  }

  const by = (k: ResumeKind) => cvItems(items, k);
  const when = (i: ResumeItem, year = false) => run(cvPeriod(i, year), '#666666', regular, classic ? 10 : 9.5);

  function entry(col: Column, i: ResumeItem, note = true): Line[] {
    return [
      ...text(col, [run(i.title, '#1d1d1f', bold, classic ? 11.5 : base)], { right: when(i) }),
      ...(i.org ? text(col, [run(i.org, '#444444', classic ? serifItalic : regular)]) : []),
      ...(note && i.note.trim() ? [gap(2), ...rich(col, i.note)] : []),
      gap(8),
    ];
  }
  const langRuns = (i: ResumeItem) => [run(i.title, '#1d1d1f', bold), ...(i.note.trim() ? [{ ...run(i.note, '#555555'), text: ` ${t(i.note)}` }] : [])];
  const contact = cvContacts(head);
  const summary = head.summary.trim();

  if (model === 'moderno') {
    const first = pageAt(0);
    const box: Column = { x: mm(14), w: W - mm(28), page: 0, y: mm(15), start: mm(15), top: 0, bottom: 0 };
    const top = [...text(box, [run(name, '#ffffff', sansBold, 25)], { lh: 1.2 }), ...(head.headline.trim() ? [gap(3), ...text(box, [run(head.headline, '#a7f3c4', sans, 11.5)])] : [])];
    const band = mm(15) + sum(top) + mm(8);
    first.drawRectangle({ x: 0, y: H - band, width: W, height: band, color: color('#14532d') });
    place(box, top);

    const col = (x: number, w: number): Column => ({ x, w, page: 0, y: band + mm(8), start: band + mm(8), top: mm(14), bottom: mm(12) });
    const side = col(mm(14), mm(62 - 14 - 7));
    const main = col(mm(62 + 9), W - mm(62 + 9 + 14));
    section(side, 'Contato', [contact.flatMap((c) => [...text(side, [run(c, '#1d1d1f', sans, 9)]), gap(3)])], { aside: true });
    section(side, 'Habilidades', [chips(side, by('habilidade').map((i) => i.title))], { aside: true });
    section(side, 'Idiomas', by('idioma').map((i) => [...text(side, langRuns(i)), gap(3)]), { aside: true });
    section(side, 'Cursos', by('curso').map((i) => {
      const w = cvPeriod(i);
      return [...text(side, [run(i.title, '#1d1d1f', bold)]), ...(w ? text(side, [when(i)]) : []), ...(i.org ? text(side, [run(i.org, '#444444', sans, 9)]) : []), gap(7)];
    }), { aside: true });
    if (summary) section(main, 'Sobre', [rich(main, summary)]);
    for (const k of ['experiencia', 'formacao', 'conquista'] as const) section(main, CV_TITLES[k], by(k).map((i) => entry(main, i)));
    return pdf.save();
  }

  const side = classic ? 17 : 16;
  const topM = mm(classic ? 16 : 14);
  const col: Column = { x: mm(side), w: W - mm(side * 2), page: 0, y: topM, start: topM, top: topM, bottom: topM };

  if (classic) {
    place(col, [
      ...text(col, [run(name, '#1d1d1f', serif, 24)], { center: true, lh: 1.2 }),
      ...(head.headline.trim() ? text(col, [run(head.headline, '#444444', serifItalic, 12)], { center: true }) : []),
      ...(contact.length ? [gap(4), ...text(col, [run(contact.join('  |  '), '#444444', sans, 9.5)], { center: true })] : []),
      { h: 10, draw: (p, y) => p.drawLine({ start: { x: col.x, y: H - y - 9 }, end: { x: col.x + col.w, y: H - y - 9 }, thickness: 1.2, color: color('#1d1d1f') }) },
    ]);
    if (summary) section(col, 'Resumo profissional', [rich(col, summary)]);
    for (const k of ['experiencia', 'formacao', 'curso', 'conquista'] as const) section(col, CV_TITLES[k], by(k).map((i) => entry(col, i)));
    section(col, CV_TITLES.idioma, by('idioma').map((i) => text(col, langRuns(i))));
    const skills = by('habilidade').map((i) => i.title).join(' · ');
    section(col, CV_TITLES.habilidade, [skills ? text(col, [run(skills, '#333333')]) : []]);
    return pdf.save();
  }

  place(col, [
    ...text(col, [run(name, '#1d1d1f', sansBold, 20)], { lh: 1.2 }),
    ...(head.headline.trim() ? text(col, [run(head.headline, '#1f8a4c', sansBold, 11)]) : []),
    ...(contact.length ? [gap(2), ...text(col, [run(contact.join(' · '), '#555555', sans, 9)])] : []),
    ...(summary ? [gap(9), ...text(col, [run(summary.split(/\r?\n/)[0], '#333333')])] : []),
  ]);
  const short = (i: ResumeItem, note: boolean): Line[] => {
    const first = i.note.split(/\r?\n/).map((l) => l.replace(/^[-•*]\s*/, '').trim()).find(Boolean) ?? '';
    return [
      ...text(col, [run(i.title, '#1d1d1f', sansBold), ...(i.org ? [{ ...run(i.org), text: ` · ${t(i.org)}` }] : [])], { right: when(i, true) }),
      ...(note && first ? text(col, [run(first, '#444444')]) : []),
      gap(5),
    ];
  };
  section(col, 'Experiência', by('experiencia').slice(0, 3).map((i) => short(i, true)));
  section(col, 'Formação e cursos', [...by('formacao').slice(0, 2), ...by('curso').slice(0, 3)].map((i) => short(i, false)));
  const both = [...by('habilidade').map((i) => i.title), ...by('idioma').map((i) => (i.note.trim() ? `${i.title} (${i.note.trim()})` : i.title))].join(' · ');
  section(col, 'Habilidades e idiomas', [both ? text(col, [run(both, '#333333')]) : []]);
  return pdf.save();

  /** Habilidades em etiquetas arredondadas (modelo Moderno). */
  function chips(c: Column, list: string[]): Line[] {
    const rows: { r: Run; w: number }[][] = [];
    let used = 0;
    for (const s of list) {
      let r = run(s, '#1d1d1f', sans, 8.5);
      if (!r.text) continue;
      if (width(r) + 12 > c.w) r = { ...r, size: Math.max(5, (r.size * (c.w - 12)) / width(r)) };
      const w = width(r) + 12;
      if (!rows.length || used + w > c.w) {
        rows.push([]);
        used = 0;
      }
      rows.at(-1)!.push({ r, w });
      used += w + 4;
    }
    return rows.map((row) => ({
      h: 19,
      draw: (p, y) => {
        let x = c.x;
        for (const { r, w } of row) {
          const h = 15;
          const k = h / 2;
          p.drawSvgPath(`M${k},0 H${w - k} A${k},${k} 0 0 1 ${w - k},${h} H${k} A${k},${k} 0 0 1 ${k},0 Z`, { x, y: H - y, color: color('#ffffff'), borderColor: color('#b7dcc3'), borderWidth: 0.7 });
          p.drawText(r.text, { x: x + 6, y: H - y - k - r.size * 0.34, size: r.size, font: r.font, color: color(r.color) });
          x += w + 4;
        }
      },
    }));
  }
}
