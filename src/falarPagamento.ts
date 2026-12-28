/**
 * M87: como foi pago, dito na frase: forma ("no débito", "pix"), conta ou cartão pelo nome ("conta Mercado Pago",
 * "crédito PicPay") e situação ("pago", "a pagar"). Regras puras, usadas por `falar.ts` e `falarMarcar.ts`.
 */
import { ACCOUNT_METHODS } from './accounts.ts';
import { semAcento, type Trecho } from './textoLivre.ts';
import type { AppData, PaymentMethod } from './types.ts';

/** Troca os trechos por espaços: as posições do resto continuam as mesmas. */
export const apaga = (s: string, xs: Trecho[]) => xs.reduce((r, [a, b]) => r.slice(0, a) + ' '.repeat(b - a) + r.slice(b), s);

const PAGO = /\b(?:(?:no|na|com|com o|com a|pelo|pela|via|em|de|usando o)\s+)?(?:cartao\s+de\s+(credito|debito)|(pix|debito|credito|cartao|dinheiro|boleto|especie)|(vale(?:[-\s](?:alimentacao|refeicao))?|va|vr)(?=\s*(?:$|[,.;])|\s+(?:no|na|em|hoje|ontem)\b))\b/;
const METODO: Record<string, PaymentMethod> = { pix: 'pix', debito: 'debito', credito: 'cartao', cartao: 'cartao', dinheiro: 'dinheiro', especie: 'dinheiro', boleto: 'boleto' };

// ---------- Conta e cartão pelo nome ----------

/** Palavras que fazem parte do cadastro mas ninguém fala ("Conta Nubank" é dita "Nubank"). */
const GENERICAS = new Set(['conta', 'banco', 'cartao', 'credito', 'debito', 'corrente', 'digital', 'de', 'do', 'da']);
/** Nomes que são também palavra comum ou loja: só valem com a forma de pagamento do lado ("cartão Renner", "conta Caixa"). */
const COMUNS = new Set([
  'casa', 'caixa', 'principal', 'reserva', 'carteira', 'poupanca', 'pessoal', 'trabalho', 'viagem', 'mercado', 'familia', 'brasil', 'original', 'empresa', 'nossa', 'minha',
  'renner', 'riachuelo', 'marisa', 'magalu', 'magazine', 'carrefour', 'assai', 'atacadao', 'amazon', 'shopee', 'americanas', 'casas', 'pernambucanas', 'havan', 'extra', 'shell', 'ipiranga', 'porto',
]);
const TIPO = 'conta|banco|cartao|credito|debito|pix|boleto|vale';
/** O que vem grudado antes do nome e sai com ele: "no débito da conta …". */
const ANTES = new RegExp(`(?:\\b(?:de|do|da|no|na|em|com|pelo|pela|via|o|a|meu|minha|usando|corrente|digital|${TIPO})\\s+)*$`);
const DEPOIS = /^\s+(?:credito|debito|pix)\b/;

export interface NomeDito<T> {
  item: T;
  /** O nome e o que o acompanha ("no débito conta Mercado Pago"). */
  span: Trecho;
  /** Disse conta, cartão, débito… junto do nome. */
  perto: '' | 'conta' | 'cartao';
  tam: number;
}

const escapa = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** O reconhecimento de voz separa ou junta: "pic pay", "nu bank", "mercadopago". */
const letras = (w: string) => (w.length >= 5 ? [...w].map(escapa).join('\\s?') : escapa(w));

/** O item cujo nome foi dito. O maior trecho ganha; "Nubank Ultravioleta" também é achado por "Nubank". `t` sem acento. */
export function acharNome<T extends { name: string }>(t: string, xs: T[], inteiro = false): NomeDito<T> | null {
  let melhor: NomeDito<T> | null = null;
  const nota = (n: NomeDito<T>) => (n.perto ? 1000 : 0) + n.tam;
  for (const item of xs) {
    const todas = semAcento(item.name).split(/[^a-z0-9&]+/).filter(Boolean);
    const proprias = todas.filter((w) => !GENERICAS.has(w));
    const ws = inteiro || !proprias.length ? todas : proprias;
    for (let n = ws.length; n > (inteiro ? ws.length - 1 : 0); n--) {
      if (!ws[0]) break;
      const re = new RegExp(`(^|[^a-z0-9])(${ws.slice(0, n).map(letras).join('[\\s-]*')})(?![a-z0-9])`, 'g');
      const vaga = !inteiro && n === 1 && (COMUNS.has(ws[0]) || (ws.length > 1 && ws[0].length < 4 && !/\d/.test(ws[0])));
      let achou = false;
      for (let m = re.exec(t); m; m = re.exec(t)) {
        const ini = m.index + m[1].length;
        const fim = ini + m[2].length;
        const antes = ANTES.exec(t.slice(0, ini))?.[0] ?? '';
        const depois = DEPOIS.exec(t.slice(fim))?.[0] ?? '';
        const junto = `${antes} ${depois}`;
        const perto = /\b(?:conta|banco|debito|pix|boleto)\b/.test(junto) ? 'conta' : /\b(?:cartao|credito|vale)\b/.test(junto) ? 'cartao' : '';
        if (vaga && !perto) continue;
        const x: NomeDito<T> = { item, span: [ini - antes.length, fim], perto, tam: m[2].length };
        if (!melhor || nota(x) > nota(melhor)) melhor = x;
        achou = true;
      }
      if (achou) break;
    }
  }
  return melhor;
}

// ---------- Pagamento ----------

const JA_PAGO = /\b(?:ja\s+)?(?:(?:esta|ta|foi)\s+)?(?:pag[oa]|quitad[oa])\b/;
const A_PAGAR = /\b(?:(?:ainda\s+)?nao\s+(?:foi\s+|esta\s+|ta\s+)?(?:pag[oa]|paguei|quitad[oa]|quitei)|(?:para|pra|a|por)\s+pagar|em\s+aberto)\b/;

export interface Pagamento {
  spans: Trecho[];
  /** null = a frase não diz como. */
  method: PaymentMethod | null;
  cardId: string | null;
  voucherId: string | null;
  /** A conta dita pelo nome; null = não disse. */
  accountId: string | null;
  /** "pago" / "a pagar"; null = não disse. */
  paid: boolean | null;
  /** Disse pix, débito, crédito ou o nome da conta ou do cartão: não há dúvida de que é dinheiro. */
  claro: boolean;
}

export function lerPagamento(d: AppData, texto: string): Pagamento {
  const t = semAcento(texto);
  const spans: Trecho[] = [];
  const pago = PAGO.exec(t);
  let method: PaymentMethod | null = null;
  if (pago) {
    spans.push([pago.index, pago.index + pago[0].length]);
    method = pago[3] ? 'vale' : METODO[pago[1] ?? pago[2]];
  }
  const card = acharNome(t, d.cards);
  const conta = acharNome(t, d.accounts);
  const vale = acharNome(t, d.vouchers, true);
  let cardId: string | null = null;
  let voucherId: string | null = null;
  let accountId: string | null = null;
  let nome: NomeDito<unknown> | null = null;

  if (method === 'cartao' || (method === null && card && conta?.perto !== 'conta')) {
    method = 'cartao';
    nome = card ?? conta;
    // "Crédito PicPay" sem um cartão PicPay cadastrado: melhor perguntar do que usar outro cartão.
    cardId = card?.item.id ?? (conta ? null : (d.cards[0]?.id ?? null));
  } else if (method === 'vale' || (method === null && vale && !conta)) {
    method = 'vale';
    nome = vale;
    voucherId = vale?.item.id ?? d.vouchers[0]?.id ?? null;
  } else if (conta || (method && ACCOUNT_METHODS.includes(method))) {
    method ??= conta!.item.kind === 'dinheiro' ? 'dinheiro' : 'debito';
    nome = conta ?? card;
    accountId = conta?.item.id ?? null;
  }
  if (nome) spans.push(nome.span);

  // "Mercado Pago" não quer dizer que foi pago.
  const resto = apaga(t, spans).replace(/\bmercado\s*pago\b/g, (x) => ' '.repeat(x.length));
  const aberto = A_PAGAR.exec(resto);
  const ja = aberto ? null : JA_PAGO.exec(resto);
  const s = aberto ?? ja;
  if (s) spans.push([s.index, s.index + s[0].length]);
  const claro = Boolean(nome) || /credito|debito|pix/.test(pago?.[0] ?? '');
  return { spans, method, cardId, voucherId, accountId, paid: aberto ? false : ja ? true : null, claro };
}
