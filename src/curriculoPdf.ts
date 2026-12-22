// M22: currículo em PDF, com 3 modelos. Monta um documento HTML completo
// (com o próprio estilo e o tamanho da folha), que a tela mostra como prévia
// e manda imprimir ("Salvar como PDF"). O arquivo para o Drive (N9.4) sai de curriculoArquivo.ts.
import type { CvHead, ResumeItem, ResumeKind } from './types.ts';

export type CvModel = 'classico' | 'resumido' | 'moderno';

export const CV_MODELS: { id: CvModel; label: string; hint: string }[] = [
  { id: 'classico', label: 'Clássico', hint: 'Uma coluna, sóbrio. O mais profissional.' },
  { id: 'resumido', label: 'Resumido', hint: 'Cabe em 1 página, só o essencial.' },
  { id: 'moderno', label: 'Moderno', hint: 'Duas colunas, com uma faixa de cor.' },
];

export function emptyCvHead(): CvHead {
  return { name: '', headline: '', email: '', phone: '', city: '', link: '', summary: '' };
}

export function normalizeCvHead(raw: unknown): CvHead {
  const r = typeof raw === 'object' && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const s = (v: unknown) => (typeof v === 'string' ? v : '');
  return { name: s(r.name), headline: s(r.headline), email: s(r.email), phone: s(r.phone), city: s(r.city), link: s(r.link), summary: s(r.summary) };
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const mes = (m: string) => (m ? `${MESES[Number(m.slice(5, 7)) - 1] ?? ''} ${m.slice(0, 4)}`.trim() : '');

/** "mar 2020 – atual", "2019 – 2022" (resumido usa só o ano), "jun 2024". */
export function cvPeriod(i: ResumeItem, yearOnly = false): string {
  const f = (m: string) => (yearOnly ? m.slice(0, 4) : mes(m));
  const ranged = i.kind === 'experiencia' || i.kind === 'formacao';
  if (!i.from && !i.to) return '';
  if (ranged && i.from && !i.to) return `${f(i.from)} – atual`;
  if (ranged && i.from && i.to && f(i.from) !== f(i.to)) return `${f(i.from)} – ${f(i.to)}`;
  return f(i.to || i.from);
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Texto com quebras de linha; linhas começadas por "-" ou "•" viram lista. */
function rich(s: string): string {
  const lines = s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return '';
  const out: string[] = [];
  let ul: string[] = [];
  const flush = () => {
    if (ul.length) out.push(`<ul>${ul.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`);
    ul = [];
  };
  for (const l of lines) {
    const m = /^[-•*]\s*(.+)$/.exec(l);
    if (m) ul.push(m[1]);
    else {
      flush();
      out.push(`<p>${esc(l)}</p>`);
    }
  }
  flush();
  return out.join('');
}

/** Ordem dos itens: atual primeiro, depois do mais recente para o mais antigo. */
export function cvItems(items: ResumeItem[], kind: ResumeKind): ResumeItem[] {
  const end = (i: ResumeItem) => i.to || (i.from ? '9999-99' : '');
  return items.filter((i) => i.kind === kind && i.title.trim()).sort((a, b) => end(b).localeCompare(end(a)) || b.from.localeCompare(a.from));
}

export const CV_TITLES: Record<ResumeKind, string> = {
  experiencia: 'Experiência profissional',
  formacao: 'Formação',
  curso: 'Cursos e certificados',
  idioma: 'Idiomas',
  habilidade: 'Habilidades',
  conquista: 'Conquistas',
};

export interface CvDoc {
  model: CvModel;
  name: string;
  head: CvHead;
  items: ResumeItem[];
}

export function cvContacts(h: CvHead): string[] {
  return [h.email, h.phone, h.city, h.link.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')].map((x) => x.trim()).filter(Boolean);
}

function entry(i: ResumeItem, opts: { note: boolean; yearOnly?: boolean }): string {
  const when = cvPeriod(i, opts.yearOnly);
  const sub = [i.org].filter(Boolean).join('');
  return `<div class="it"><div class="it-top"><b>${esc(i.title)}</b>${when ? `<span class="when">${esc(when)}</span>` : ''}</div>${sub ? `<div class="org">${esc(sub)}</div>` : ''}${opts.note && i.note.trim() ? `<div class="note">${rich(i.note)}</div>` : ''}</div>`;
}

function section(title: string, body: string): string {
  return body ? `<section><h2>${esc(title)}</h2>${body}</section>` : '';
}

const langs = (list: ResumeItem[]) => list.map((i) => `<div class="lang"><b>${esc(i.title)}</b>${i.note.trim() ? ` <span>${esc(i.note.trim())}</span>` : ''}</div>`).join('');
const tags = (list: ResumeItem[]) => (list.length ? `<div class="tags">${list.map((i) => `<span>${esc(i.title)}</span>`).join('')}</div>` : '');

/** Só o miolo (sem <html>): seções por modelo. */
export function cvBody(doc: CvDoc): string {
  const { model, head, items } = doc;
  const by = (k: ResumeKind) => cvItems(items, k);
  const name = esc(doc.name.trim() || 'Seu nome');
  const headline = head.headline.trim() ? `<div class="headline">${esc(head.headline.trim())}</div>` : '';
  const contact = cvContacts(head);
  const summary = head.summary.trim();
  const list = (k: ResumeKind, note = true, yearOnly = false) => by(k).map((i) => entry(i, { note, yearOnly })).join('');

  if (model === 'resumido') {
    const exp = by('experiencia').slice(0, 3);
    const extras = [...by('formacao').slice(0, 2), ...by('curso').slice(0, 3)];
    const firstLine = (s: string) => s.split(/\r?\n/).map((l) => l.replace(/^[-•*]\s*/, '').trim()).find(Boolean) ?? '';
    return [
      `<header><h1>${name}</h1>${headline}${contact.length ? `<div class="contact">${contact.map(esc).join(' · ')}</div>` : ''}</header>`,
      summary ? `<p class="summary">${esc(summary.split(/\r?\n/)[0])}</p>` : '',
      section('Experiência', exp.map((i) => `<div class="it"><div class="it-top"><b>${esc(i.title)}</b>${i.org ? ` · ${esc(i.org)}` : ''}<span class="when">${esc(cvPeriod(i, true))}</span></div>${firstLine(i.note) ? `<div class="note"><p>${esc(firstLine(i.note))}</p></div>` : ''}</div>`).join('')),
      section('Formação e cursos', extras.map((i) => `<div class="it"><div class="it-top"><b>${esc(i.title)}</b>${i.org ? ` · ${esc(i.org)}` : ''}<span class="when">${esc(cvPeriod(i, true))}</span></div></div>`).join('')),
      section('Habilidades e idiomas', [by('habilidade').map((i) => i.title), by('idioma').map((i) => (i.note.trim() ? `${i.title} (${i.note.trim()})` : i.title))].flat().length ? `<p class="inline">${esc([...by('habilidade').map((i) => i.title), ...by('idioma').map((i) => (i.note.trim() ? `${i.title} (${i.note.trim()})` : i.title))].join(' · '))}</p>` : ''),
    ].join('');
  }

  if (model === 'moderno') {
    const side = [
      contact.length ? section('Contato', contact.map((c) => `<div class="c">${esc(c)}</div>`).join('')) : '',
      section('Habilidades', tags(by('habilidade'))),
      section('Idiomas', langs(by('idioma'))),
      section('Cursos', list('curso', false)),
    ].join('');
    const main = [
      summary ? section('Sobre', rich(summary)) : '',
      section(CV_TITLES.experiencia, list('experiencia')),
      section(CV_TITLES.formacao, list('formacao')),
      section(CV_TITLES.conquista, list('conquista')),
    ].join('');
    return `<header><h1>${name}</h1>${headline}</header><div class="cols"><aside>${side}</aside><main>${main}</main></div>`;
  }

  return [
    `<header><h1>${name}</h1>${headline}${contact.length ? `<div class="contact">${contact.map(esc).join('  |  ')}</div>` : ''}</header>`,
    summary ? section('Resumo profissional', rich(summary)) : '',
    section(CV_TITLES.experiencia, list('experiencia')),
    section(CV_TITLES.formacao, list('formacao')),
    section(CV_TITLES.curso, list('curso')),
    section(CV_TITLES.conquista, list('conquista')),
    section(CV_TITLES.idioma, langs(by('idioma'))),
    section(CV_TITLES.habilidade, by('habilidade').length ? `<p class="inline">${esc(by('habilidade').map((i) => i.title).join(' · '))}</p>` : ''),
  ].join('');
}

const BASE = `*{box-sizing:border-box}html,body{margin:0;background:#fff;color:#1d1d1f;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font:10.5pt/1.45 "Helvetica Neue",Helvetica,Arial,sans-serif}
h1,h2,p{margin:0}.it{break-inside:avoid;margin:0 0 9px}.it-top{display:flex;gap:8px;align-items:baseline}.it-top .when{margin-left:auto;white-space:nowrap;color:#666;font-size:9.5pt}
.org{color:#444}.note{color:#333;margin-top:2px}.note p{margin:0 0 2px}.note ul{margin:2px 0 0;padding-left:16px}.note li{margin:0 0 1px}
section{margin-top:14px}h2{break-after:avoid}.lang span{color:#555}.inline{color:#333}
.page{max-width:180mm;margin:0 auto}`;

const CSS: Record<CvModel, string> = {
  classico: `@page{size:A4;margin:16mm 17mm}@media screen{body{padding:16mm 17mm}}
body{font-family:Georgia,"Times New Roman",serif}
header{text-align:center;border-bottom:1.5px solid #1d1d1f;padding-bottom:10px}h1{font-size:24pt;font-weight:normal;letter-spacing:.5px}
.headline{font-size:11.5pt;color:#444;margin-top:2px;font-style:italic}.contact{font-size:9.5pt;color:#444;margin-top:6px;font-family:Helvetica,Arial,sans-serif}
h2{font-size:10pt;text-transform:uppercase;letter-spacing:1.6px;border-bottom:.6px solid #999;padding-bottom:3px;margin-bottom:8px;font-family:Helvetica,Arial,sans-serif;font-weight:600}
.it-top b{font-size:11pt}.org{font-style:italic}`,
  resumido: `@page{size:A4;margin:14mm 16mm}@media screen{body{padding:14mm 16mm}}
body{font-size:10pt;line-height:1.38}
header h1{font-size:20pt;font-weight:700;letter-spacing:-.2px}.headline{font-size:11pt;color:#1f8a4c;font-weight:600}.contact{font-size:9pt;color:#555;margin-top:3px}
.summary{margin-top:10px;color:#333}section{margin-top:11px}
h2{font-size:9pt;text-transform:uppercase;letter-spacing:1.3px;color:#1f8a4c;margin-bottom:5px}
.it{margin-bottom:5px}.it-top b{font-weight:600}.note{color:#444}`,
  moderno: `@page{size:A4;margin:0}
body{font-size:10pt}.page{max-width:none}
header{background:#14532d;color:#fff;padding:16mm 14mm 9mm}h1{font-size:25pt;font-weight:700;letter-spacing:-.3px}.headline{font-size:11.5pt;color:#a7f3c4;margin-top:3px}
.cols{display:grid;grid-template-columns:62mm 1fr;min-height:250mm}
aside{background:#eef6f0;padding:8mm 7mm 10mm 14mm}main{padding:8mm 14mm 10mm 9mm}
aside section:first-child,main section:first-child{margin-top:0}
h2{font-size:9.5pt;text-transform:uppercase;letter-spacing:1.4px;color:#14532d;margin-bottom:7px;font-weight:700}
main h2{border-bottom:2px solid #22c55e;padding-bottom:3px;display:inline-block}
aside .c{font-size:9pt;word-break:break-word;margin-bottom:3px}aside .it-top{display:block}aside .it-top .when{display:block;margin:0}aside .org{font-size:9pt}
.tags{display:flex;flex-wrap:wrap;gap:4px}.tags span{background:#fff;border:1px solid #b7dcc3;border-radius:10px;padding:1px 7px;font-size:8.5pt}
.lang{font-size:9.5pt;margin-bottom:3px}.it-top b{font-weight:600}`,
};

/** Documento HTML completo, pronto para a prévia (iframe) e para imprimir. */
export function cvHtml(doc: CvDoc): string {
  const title = `Currículo - ${doc.name.trim() || 'sem nome'}`;
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${BASE}\n${CSS[doc.model]}</style></head><body class="m-${doc.model}"><div class="page">${cvBody(doc)}</div></body></html>`;
}

/** Nome sugerido do arquivo: "Curriculo - Fulano de Tal (Classico)". */
export function cvFileName(doc: CvDoc): string {
  const m = CV_MODELS.find((x) => x.id === doc.model)!.label.normalize('NFD').replace(/[̀-ͯ]/g, '');
  return `Curriculo - ${doc.name.trim() || 'sem nome'} (${m})`;
}
