/**
 * M27: "escrever do seu jeito". Entra a frase e a data de hoje; saem o título, a data, a hora e o local.
 * A mesma regra serve para a voz no botão + (M47, `falar.ts`).
 */
import { addDays, addMonths, daysInMonth, fromISO, mondayOf, monthKey, pad } from './utils.ts';

/** Pedaço da frase que o app entendeu (posições no texto original). */
export type Trecho = [inicio: number, fim: number];

export interface TextoLivre {
  title: string;
  /** AAAA-MM-DD, ou null se a frase não diz o dia. */
  date: string | null;
  /** HH:MM ou '' (sem hora). */
  time: string;
  location: string;
  /** O que foi entendido, para destacar enquanto se escreve. */
  spans: Trecho[];
}

/** Sem acentos e em minúsculas, letra por letra: as posições continuam as mesmas do texto original. */
export function semAcento(s: string): string {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i].normalize('NFD')[0].toLowerCase();
    out += c.length === 1 ? c : s[i];
  }
  return out;
}

export const primeiraMaiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const DIAS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
const MESES = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const HORAS: Record<string, number> = { uma: 1, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12 };

const PREP_DIA = '(?:(?:para|pra|pro|ate|em|no|na|nesse|nessa|neste|nesta|esse|essa|este|esta|de|do|da)\\s+(?:o\\s+|a\\s+)?)?';
const DIA_SEMANA = new RegExp(
  `\\b${PREP_DIA}(?:proxim[ao]\\s+)?(${DIAS.join('|')})(?:[-\\s]feira)?\\b(\\s+(?:da|na)\\s+(?:semana\\s+que\\s+vem|proxima\\s+semana)|\\s+que\\s+vem)?(?!\\s+(?:via|parcela|vez|fase|etapa|dose|serie|temporada|edicao)\\b)`,
);
const RELATIVO = new RegExp(`\\b${PREP_DIA}(depois de amanha|amanha|hoje|anteontem|ontem)\\b`);
const DIA_MES = new RegExp(`\\b${PREP_DIA}(?:dia\\s+)?(\\d{1,2}|primeiro)[º°]?\\s+de\\s+(${MESES.join('|')})(?:\\s+(?:de|do)\\s+(\\d{4}))?\\b`);
const DIA_BARRA = new RegExp(`\\b${PREP_DIA}(?:dia\\s+)?(\\d{1,2})/(\\d{1,2})(?:/(\\d{4}|\\d{2}))?(?![\\d/])`);
const DIA_N = new RegExp(`\\b${PREP_DIA}dia\\s+(\\d{1,2}|primeiro)\\b[º°]?(?!\\s*(?:/|horas?\\b))`);

const isoOk = (y: number, m: number, d: number) => (m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(`${y}-${pad(m)}`) ? `${y}-${pad(m)}-${pad(d)}` : null);

/** Dia e mês sem ano: o próximo (ou, no que já aconteceu, o último). */
function semAno(d: number, m: number, hoje: string, passado: boolean): string | null {
  const y = Number(hoje.slice(0, 4));
  for (const k of [0, 1, 2, 3, 4]) {
    const iso = isoOk(passado ? y - k : y + k, m, d);
    if (iso && (passado ? iso <= hoje : iso >= hoje)) return iso;
  }
  return null;
}

/** A data que a frase diz. `passado`: gasto e entrada olham para trás ("paguei sexta" = a sexta que passou). */
export function acharData(texto: string, hoje: string, passado = false): { date: string; span: Trecho } | null {
  const t = semAcento(texto);
  const achou = (m: RegExpExecArray, date: string | null) => (date ? { date, span: [m.index, m.index + m[0].length] as Trecho } : null);

  let m = DIA_MES.exec(t);
  if (m) {
    const d = m[1] === 'primeiro' ? 1 : Number(m[1]);
    const mes = MESES.indexOf(m[2]) + 1;
    const r = achou(m, m[3] ? isoOk(Number(m[3]), mes, d) : semAno(d, mes, hoje, passado));
    if (r) return r;
  }
  m = DIA_BARRA.exec(t);
  if (m) {
    const ano = m[3] ? (m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3])) : null;
    const r = achou(m, ano ? isoOk(ano, Number(m[2]), Number(m[1])) : semAno(Number(m[1]), Number(m[2]), hoje, passado));
    if (r) return r;
  }
  m = RELATIVO.exec(t);
  if (m) {
    const n = { 'depois de amanha': 2, amanha: 1, hoje: 0, ontem: -1, anteontem: -2 }[m[1]]!;
    return achou(m, addDays(hoje, n));
  }
  m = DIA_SEMANA.exec(t);
  if (m) {
    const alvo = DIAS.indexOf(m[1]);
    const agora = fromISO(hoje).getDay();
    if (m[2]?.includes('semana')) return achou(m, addDays(mondayOf(hoje), 7 + ((alvo + 6) % 7)));
    // "Sexta" dita numa sexta é a da outra semana: para o próprio dia, diz-se "hoje".
    return achou(m, passado ? addDays(hoje, -((agora - alvo + 7) % 7)) : addDays(hoje, (alvo - agora + 7) % 7 || 7));
  }
  m = DIA_N.exec(t);
  if (m) {
    const d = m[1] === 'primeiro' ? 1 : Number(m[1]);
    for (let k = 0; k < 12 && d >= 1 && d <= 31; k++) {
      const mes = addMonths(monthKey(hoje), passado ? -k : k);
      if (d > daysInMonth(mes)) continue;
      const iso = `${mes}-${pad(d)}`;
      if (passado ? iso <= hoje : iso >= hoje) return achou(m, iso);
    }
  }
  return null;
}

const PREP_HORA = '(?:(?:para|pra|a partir d|ate|la pel|pel|d)?(?:as|a|ao)\\s+)?';
const PERIODO = '(?:\\s+(?:da|de)\\s+(manha|tarde|noite|madrugada))';
const NUM_HORA = `(\\d{1,2}|${Object.keys(HORAS).join('|')})`;
const HORA_CHEIA = new RegExp(`\\b${PREP_HORA}(meio[-\\s]dia|meia[-\\s]noite)(\\s+e\\s+meia)?\\b`);
const HORA_PONTOS = new RegExp(`\\b${PREP_HORA}(\\d{1,2}):(\\d{2})(?:\\s*(?:h|hrs?|horas)\\b)?${PERIODO}?`);
const HORA_H = new RegExp(`\\b${PREP_HORA}${NUM_HORA}\\s*(?:hrs|hr|horas|hora|h)(?:\\s*(?:e\\s+)?(\\d{2}|meia)(?!\\d|\\s*(?:reais|real))(?:\\s*(?:minutos|min|m)\\b)?|(?![a-z0-9]))${PERIODO}?(?!\\s+de\\b)`);
const HORA_PERIODO = new RegExp(`\\b${PREP_HORA}${NUM_HORA}(?:\\s+e\\s+(meia|\\d{2}))?${PERIODO}\\b`);
const HORA_AS = new RegExp(
  `\\b(?:para as|pra as|a partir das|ate as|las|pelas|das|as)\\s+${NUM_HORA}(?:\\s+e\\s+(meia|\\d{2}))?(?=\\s*(?:$|[,.;!]|(?:no|na|em|com|para|pra|hoje|amanha|depois|dia|${DIAS.join('|')})\\b))`,
);

/** A hora que a frase diz. De 1 a 5 sem dizer o período vira tarde ("às 3" = 15:00). */
export function acharHora(texto: string): { time: string; span: Trecho } | null {
  const t = semAcento(texto);
  const monta = (m: RegExpExecArray, h: number, min: number, periodo?: string, exata = false) => {
    let hh = h;
    if ((periodo === 'tarde' || periodo === 'noite') && h < 12) hh = h + 12;
    else if (periodo === 'noite' && h === 12) hh = 0;
    else if (!periodo && !exata && h >= 1 && h <= 5) hh = h + 12;
    if (hh > 23 || min > 59) return null;
    return { time: `${pad(hh)}:${pad(min)}`, span: [m.index, m.index + m[0].length] as Trecho };
  };
  const num = (s: string) => HORAS[s] ?? Number(s);
  const minutos = (s?: string) => (!s ? 0 : s === 'meia' ? 30 : Number(s));

  let m = HORA_CHEIA.exec(t);
  if (m) return monta(m, m[1].startsWith('meio') ? 12 : 0, m[2] ? 30 : 0, undefined, true);
  m = HORA_PONTOS.exec(t);
  if (m) {
    const r = monta(m, Number(m[1]), Number(m[2]), m[3], m[1].startsWith('0'));
    if (r) return r;
  }
  for (const re of [HORA_H, HORA_PERIODO, HORA_AS]) {
    m = re.exec(t);
    const r = m && monta(m, num(m[1]), minutos(m[2]), m[3], m[1].startsWith('0'));
    if (r) return r;
  }
  return null;
}

/** Tira os trechos da frase e arruma o que sobra (espaços, pontuação e "para", "na"… soltos no fim). */
export function semTrechos(texto: string, spans: Trecho[]): string {
  let out = '';
  let at = 0;
  for (const [a, b] of [...spans].sort((x, y) => x[0] - y[0])) {
    if (a > at) out += `${texto.slice(at, a)} `;
    at = Math.max(at, b);
  }
  return limpar(out + texto.slice(at));
}

const SOLTA = /(?:^|\s)(?:para|pra|pro|de|do|da|no|na|em|ate|as|e|a|o|por)$/;
export function limpar(s: string): string {
  let r = s.replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').replace(/^[\s,.;:–-]+|[\s,.;:–-]+$/g, '');
  for (let m = SOLTA.exec(semAcento(r)); m; m = SOLTA.exec(semAcento(r))) r = r.slice(0, m.index).replace(/[\s,.;:–-]+$/, '');
  return r;
}

/** "na clínica Sorriso com a Ana" logo depois do dia ou da hora: o local vai até "com", "para" ou a vírgula. */
function acharLocal(texto: string, spans: Trecho[]): { location: string; span: Trecho } | null {
  const t = semAcento(texto);
  for (const [, fim] of [...spans].sort((x, y) => y[0] - x[0])) {
    const prox = Math.min(t.length, ...spans.map((s) => s[0]).filter((x) => x >= fim));
    const m = /^\s*(?:,\s*)?(?:nos|nas|no|na|em)\s+(.+?)(?=\s+(?:com|para|pra|pro|sobre)\s|[,;.!]|\s*$)/.exec(t.slice(fim, prox));
    if (!m) continue;
    const ini = fim + m[0].length - m[1].length;
    return { location: primeiraMaiuscula(texto.slice(ini, fim + m[0].length).trim()), span: [fim, fim + m[0].length] };
  }
  return null;
}

/** "Marcar", "agendar", "tenho"… no começo não fazem parte do título. */
const ABRE = /^\s*(?:(?:marcar|marca|marque|agendar|agenda|agende|compromisso|eu tenho|tenho)\b\s*:?\s*(?:(?:um|uma|o|a)\s+)?)+/;

export function lerTexto(frase: string, hoje: string, o: { local?: boolean; passado?: boolean } = {}): TextoLivre {
  const texto = frase.normalize('NFC');
  const hora = acharHora(texto);
  // A hora sai antes de procurar o dia: "às 15h do dia 20" não confunde os números.
  const semHora = hora ? texto.slice(0, hora.span[0]) + ' '.repeat(hora.span[1] - hora.span[0]) + texto.slice(hora.span[1]) : texto;
  const data = acharData(semHora, hoje, o.passado);
  const spans = [hora?.span, data?.span].filter((s): s is Trecho => Boolean(s));
  const lugar = o.local && spans.length ? acharLocal(texto, spans) : null;
  if (lugar) spans.push(lugar.span);
  const abre = o.local ? ABRE.exec(semAcento(texto)) : null;
  const resto = semTrechos(texto, abre ? [...spans, [0, abre[0].length]] : spans);
  return { title: primeiraMaiuscula(resto), date: data?.date ?? null, time: hora?.time ?? '', location: lugar?.location ?? '', spans: spans.sort((a, b) => a[0] - b[0]) };
}

/** A frase em pedaços, com o que foi entendido marcado (para o destaque embaixo do campo). */
export function destacar(frase: string, spans: Trecho[]): { text: string; on: boolean }[] {
  const texto = frase.normalize('NFC');
  const out: { text: string; on: boolean }[] = [];
  let at = 0;
  for (const [a, b] of [...spans].sort((x, y) => x[0] - y[0])) {
    if (a > at) out.push({ text: texto.slice(at, a), on: false });
    if (b > Math.max(a, at)) out.push({ text: texto.slice(Math.max(a, at), b), on: true });
    at = Math.max(at, b);
  }
  if (at < texto.length) out.push({ text: texto.slice(at), on: false });
  return out;
}
