// Carreira × LinkedIn (15/12). O LinkedIn não deixa apps pessoais lerem o perfil;
// o caminho é o arquivo de "Obter uma cópia dos seus dados" (um ZIP com planilhas CSV).
// Aqui: abrir o ZIP, ler as planilhas, virar itens do currículo, e o texto
// pronto para colar no LinkedIn.
import type { CvHead, ResumeItem, ResumeKind } from './types.ts';

/** Lê um CSV (aspas, vírgulas e quebras de linha dentro de aspas). */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  const t = text.replace(/^﻿/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"' && t[i + 1] === '"') (cell += '"'), i++;
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') row.push(cell), (cell = '');
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      row.push(cell), rows.push(row), (row = []), (cell = '');
    } else cell += c;
  }
  if (cell || row.length) row.push(cell), rows.push(row);
  // Algumas planilhas do LinkedIn começam com linhas de aviso ("Notes: ...") antes do cabeçalho.
  const headIdx = rows.findIndex((r) => !/^notes?:?$/i.test(r[0]?.trim() ?? '') && r.every((x) => x.trim() && x.length < 60));
  if (headIdx < 0) return [];
  const head = rows[headIdx].map((h) => h.trim());
  return rows
    .slice(headIdx + 1)
    .filter((r) => r.some((x) => x.trim()))
    .map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])));
}

const MONTHS: Record<string, string> = {
  jan: '01', feb: '02', fev: '02', mar: '03', apr: '04', abr: '04', may: '05', mai: '05', jun: '06',
  jul: '07', aug: '08', ago: '08', sep: '09', set: '09', oct: '10', out: '10', nov: '11', dec: '12', dez: '12',
};

/** "Mar 2020", "mar. de 2020", "2020", "03/2020" → "2020-03" (só o ano vira janeiro). */
export function liMonth(s: string): string {
  const t = s.trim().toLowerCase();
  if (!t) return '';
  let m = /^(\d{1,2})\/(\d{4})$/.exec(t);
  if (m) return `${m[2]}-${m[1].padStart(2, '0')}`;
  m = /^(\d{4})-(\d{2})/.exec(t);
  if (m) return `${m[1]}-${m[2]}`;
  m = /([a-zç]{3})[a-zç.]*\s*(?:de\s+)?(\d{4})/.exec(t);
  if (m && MONTHS[m[1]]) return `${m[2]}-${MONTHS[m[1]]}`;
  m = /(\d{4})/.exec(t);
  return m ? `${m[1]}-01` : '';
}

/** Arquivos do LinkedIn por nome (sem pasta, sem maiúsculas). */
export type LinkedInFiles = Record<string, string>;
const get = (r: Record<string, string>, ...keys: string[]) => keys.map((k) => r[k]).find((v) => v && v.trim())?.trim() ?? '';

export interface LinkedInImport {
  items: Omit<ResumeItem, 'id' | 'createdAt'>[];
  head: Partial<CvHead>;
}

export function fromLinkedIn(files: LinkedInFiles): LinkedInImport {
  const csv = (name: string) => {
    const k = Object.keys(files).find((f) => f.toLowerCase().replace(/\s|_/g, '') === name);
    return k ? parseCsv(files[k]) : [];
  };
  const items: LinkedInImport['items'] = [];
  const add = (kind: ResumeKind, title: string, org = '', from = '', to = '', note = '') => {
    if (title.trim()) items.push({ kind, title: title.trim(), org: org.trim(), from, to, note: note.trim(), cycleId: null });
  };
  for (const r of csv('positions.csv')) {
    const loc = get(r, 'Location');
    add('experiencia', get(r, 'Title'), get(r, 'Company Name'), liMonth(get(r, 'Started On')), liMonth(get(r, 'Finished On')), [get(r, 'Description'), loc && `Local: ${loc}`].filter(Boolean).join('\n'));
  }
  for (const r of csv('education.csv')) {
    const degree = get(r, 'Degree Name');
    add('formacao', degree || get(r, 'School Name'), degree ? get(r, 'School Name') : '', liMonth(get(r, 'Start Date')), liMonth(get(r, 'End Date')), [get(r, 'Notes'), get(r, 'Activities')].filter(Boolean).join('\n'));
  }
  for (const r of csv('certifications.csv')) {
    const when = liMonth(get(r, 'Started On', 'Finished On'));
    add('curso', get(r, 'Name'), get(r, 'Authority'), when, when, get(r, 'Url'));
  }
  for (const r of csv('courses.csv')) add('curso', get(r, 'Name'));
  for (const r of csv('languages.csv')) add('idioma', get(r, 'Name'), '', '', '', get(r, 'Proficiency'));
  for (const r of csv('skills.csv')) add('habilidade', get(r, 'Name'));
  for (const r of csv('honors.csv')) {
    const when = liMonth(get(r, 'Issued On'));
    add('conquista', get(r, 'Title'), '', when, when, get(r, 'Description'));
  }
  const p = csv('profile.csv')[0] ?? {};
  const email = csv('emailaddresses.csv');
  const phone = csv('phonenumbers.csv')[0];
  const site = get(p, 'Websites').replace(/^\[|\]$/g, '').split(',')[0]?.replace(/^[A-Z]+:/, '').trim() ?? '';
  const head: Partial<CvHead> = {
    name: [get(p, 'First Name'), get(p, 'Last Name')].filter(Boolean).join(' '),
    headline: get(p, 'Headline'),
    summary: get(p, 'Summary'),
    city: get(p, 'Geo Location', 'Address'),
    email: get(email.find((e) => /yes|sim/i.test(get(e, 'Primary'))) ?? email[0] ?? {}, 'Email Address'),
    phone: phone ? get(phone, 'Number') : '',
    link: site,
  };
  for (const k of Object.keys(head) as (keyof CvHead)[]) if (!head[k]) delete head[k];
  return { items, head };
}

const keyOf = (i: { kind: string; title: string; org: string }) => `${i.kind}|${i.title.trim().toLowerCase()}|${i.org.trim().toLowerCase()}`;

/** Só o que ainda não está no currículo (mesmo tipo, nome e empresa). */
export function newFromLinkedIn(found: LinkedInImport['items'], current: ResumeItem[]): LinkedInImport['items'] {
  const seen = new Set(current.map(keyOf));
  return found.filter((i) => {
    const k = keyOf(i);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const mes = (m: string) => (m ? `${MES[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}` : '');

/** Texto para colar no LinkedIn, com os campos na ordem do formulário de lá. */
export function linkedinText(i: ResumeItem): string {
  const lines: string[] = [];
  const f = (label: string, v: string) => v.trim() && lines.push(`${label}: ${v.trim()}`);
  if (i.kind === 'experiencia') {
    f('Cargo', i.title), f('Empresa', i.org), f('Início', mes(i.from)), f('Término', i.to ? mes(i.to) : i.from ? 'Atual' : '');
  } else if (i.kind === 'formacao') {
    f('Instituição', i.org), f('Diploma / curso', i.title), f('Início', mes(i.from)), f('Término', mes(i.to));
  } else if (i.kind === 'curso') {
    f('Nome', i.title), f('Organização emissora', i.org), f('Data de emissão', mes(i.to || i.from));
  } else if (i.kind === 'idioma') {
    f('Idioma', i.title), f('Nível', i.note);
    return lines.join('\n');
  } else if (i.kind === 'habilidade') {
    return i.title.trim();
  } else {
    f('Título', i.title), f('Emissor', i.org), f('Data', mes(i.to || i.from));
  }
  if (i.note.trim()) lines.push('', i.note.trim());
  return lines.join('\n');
}

// ---------- ZIP (para o arquivo do LinkedIn), sem biblioteca ----------

/** Abre um ZIP e devolve os arquivos .csv como texto. Usa o descompactador do navegador. */
export async function readZipCsv(buf: ArrayBuffer): Promise<LinkedInFiles> {
  const v = new DataView(buf);
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) {
    if (v.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('Não é um arquivo ZIP');
  const count = v.getUint16(eocd + 10, true);
  let p = v.getUint32(eocd + 16, true);
  const out: LinkedInFiles = {};
  const dec = new TextDecoder();
  for (let n = 0; n < count; n++) {
    if (v.getUint32(p, true) !== 0x02014b50) break;
    const method = v.getUint16(p + 10, true);
    const size = v.getUint32(p + 20, true);
    const nameLen = v.getUint16(p + 28, true);
    const extraLen = v.getUint16(p + 30, true);
    const commentLen = v.getUint16(p + 32, true);
    const local = v.getUint32(p + 42, true);
    const name = dec.decode(new Uint8Array(buf, p + 46, nameLen));
    p += 46 + nameLen + extraLen + commentLen;
    if (!/\.csv$/i.test(name)) continue;
    const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
    const raw = new Uint8Array(buf, start, size);
    let bytes: Uint8Array;
    if (method === 0) bytes = raw;
    else if (method === 8) bytes = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    else continue;
    out[name.split('/').pop()!] = dec.decode(bytes);
  }
  return out;
}
