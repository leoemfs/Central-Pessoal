/**
 * M47 + M56.2: falar no botão +. Entra a frase falada; sai o que o app entendeu (tipo e campos), para a pessoa conferir.
 * Regras puras: nada aqui salva sozinho. Dia, hora e local vêm de `textoLivre.ts` (M27).
 */
import { payWay, quickIncome } from './finWidgets.ts';
import { apaga, lerPagamento } from './falarPagamento.ts';
import { addExpense, splitAmount } from './finance.ts';
import { addIncome } from './incomes.ts';
import { kindOf, newList } from './lists.ts';
import { addToList } from './listWidgets.ts';
import { newNote } from './notas.ts';
import { addWater, setWater, waterOn, waterSetup } from './saude.ts';
import { addRepeat } from './repete.ts';
import { newRepeat } from './repeteTarefa.ts';
import { acharData, lerTexto, limpar, primeiraMaiuscula, semAcento, semTrechos, type Trecho } from './textoLivre.ts';
import type { AppData, PaymentMethod, RepeatFreq } from './types.ts';
import { uid } from './utils.ts';
import { defaultAccount } from './accounts.ts';

export type TipoVoz = 'despesa' | 'receita' | 'tarefa' | 'compromisso' | 'nota' | 'diario' | 'agua' | 'compras';

export const TIPOS: { id: TipoVoz; label: string; icon: string }[] = [
  { id: 'despesa', label: 'Despesa', icon: 'wallet' },
  { id: 'receita', label: 'Entrada', icon: 'coins' },
  { id: 'tarefa', label: 'Tarefa', icon: 'tasks' },
  { id: 'compromisso', label: 'Compromisso', icon: 'calendar' },
  { id: 'nota', label: 'Nota', icon: 'note' },
  { id: 'diario', label: 'Diário', icon: 'journal' },
  { id: 'agua', label: 'Água', icon: 'drop' },
  { id: 'compras', label: 'Lista', icon: 'listChecks' },
];

export type Entendido =
  | {
      tipo: 'despesa'; cents: number; description: string; categoryId: string | null; date: string;
      method: PaymentMethod; cardId: string | null; voucherId: string | null; accountId: string | null;
      /** Fora do cartão: já saiu o dinheiro ("pago") ou ainda é conta a pagar ("a pagar", boleto). */
      paid: boolean;
      /** "em 10 vezes" (o valor é o total) / "10x de 50" (o valor é o de cada uma). */
      parcelas: { count: number; mode: 'parcela' | 'total' } | null;
    }
  | { tipo: 'receita'; cents: number; description: string; sourceId: string | null; date: string; /** Conta dita pelo nome; null = a de sempre. */ accountId: string | null }
  | { tipo: 'tarefa'; title: string; due: string | null; repeat?: RepeatFreq }
  | { tipo: 'compromisso'; title: string; date: string; time: string; location: string; repeat?: RepeatFreq }
  | { tipo: 'nota' | 'diario'; text: string }
  | { tipo: 'agua'; qty: number; unit: string }
  | { tipo: 'compras'; items: string[]; listId: string | null; listName: string };

// ---------- Números ----------

const PALAVRAS: Record<string, number> = {
  um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14,
  quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90,
  cem: 100, cento: 100, duzentos: 200, trezentos: 300, quatrocentos: 400, quinhentos: 500, seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900,
};
const P = `(?:${[...Object.keys(PALAVRAS), 'mil'].join('|')})`;
const EXTENSO = `${P}(?:\\s+(?:e\\s+)?${P})*`;
const DIGITOS = '(?:\\d{1,3}(?:\\.\\d{3})+(?:,\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)(?:\\s+mil\\b)?';
const NUM = `(?:${DIGITOS}|${EXTENSO})`;

/** "35", "89,90", "1.200,50", "2 mil", "mil e duzentos" → número. */
export function lerNumero(s: string): number {
  const t = semAcento(s).trim();
  if (/^\d/.test(t)) {
    const n = t.replace(/\s*mil$/, '');
    const v = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(n) ? Number(n.replace(/\./g, '').replace(',', '.')) : Number(n.replace(',', '.'));
    return t.endsWith('mil') ? v * 1000 : v;
  }
  let total = 0;
  let parte = 0;
  for (const w of t.split(/\s+/)) {
    if (w === 'e') continue;
    if (w === 'mil') {
      total += (parte || 1) * 1000;
      parte = 0;
    } else parte += PALAVRAS[w] ?? 0;
  }
  return total + parte;
}

const PREP_VALOR = '(?:(?:por|de|foi|foram|custou|deu|no valor de)\\s+)?';
const COM_MOEDA = [
  new RegExp(`\\b${PREP_VALOR}(${NUM})\\s*(?:reais|real|contos?|pilas?)\\b(?:\\s+e\\s+(${NUM})(?:\\s+centavos?)?\\b)?`),
  new RegExp(`(?:\\b${PREP_VALOR})?r\\$\\s*(${DIGITOS})`),
];
const CENTAVOS = new RegExp(`\\b${PREP_VALOR}(${NUM})\\s+centavos?\\b`);
const SEM_MOEDA = [new RegExp(`\\b${PREP_VALOR}(${DIGITOS})(?![\\dº°/:]|\\s*(?:x\\b|vezes|kg|quilos?|h\\b|horas?|%))`), new RegExp(`\\b${PREP_VALOR}((?!(?:um|uma)\\b(?!\\s+mil))${EXTENSO})\\b(?!\\s*(?:x\\b|vezes))`)];

/** Valor em centavos. `solto`: aceita número sem "reais" ("gastei 35 no mercado"). */
export function lerValor(texto: string, solto: boolean): { cents: number; span: Trecho } | null {
  const t = semAcento(texto);
  const span = (m: RegExpExecArray): Trecho => [m.index, m.index + m[0].length];
  for (const re of COM_MOEDA) {
    const m = re.exec(t);
    if (!m) continue;
    const cent = m[2] ? lerNumero(m[2]) : 0;
    // "35 reais e 50" são centavos; "35 reais e 200…" não é: fica só o valor.
    return cent > 99 ? { cents: Math.round(lerNumero(m[1]) * 100), span: [m.index, m.index + m[0].search(/\s+e\s+[^\s]+(?:\s+centavos?)?$/)] } : { cents: Math.round(lerNumero(m[1]) * 100 + cent), span: span(m) };
  }
  const c = CENTAVOS.exec(t);
  if (c) return { cents: Math.round(lerNumero(c[1])), span: span(c) };
  if (!solto) return null;
  for (const re of SEM_MOEDA) {
    const m = re.exec(t);
    if (m && lerNumero(m[1]) > 0) return { cents: Math.round(lerNumero(m[1]) * 100), span: span(m) };
  }
  return null;
}

// ---------- Que tipo é ----------

const COMECO: [TipoVoz, RegExp][] = [
  ['nota', /^\s*(?:nova\s+)?(?:nota|notas|anotar|anota|anote|anotacao)\b(?:\s+ai\b)?(?:\s+que\b)?\s*[:,–-]?\s*/],
  ['diario', /^\s*(?:querido\s+diario|no\s+diario|diario)\b\s*[:,–-]?\s*/],
  ['tarefa', /^\s*(?:(?:nova\s+)?tarefa|lembrete|(?:me\s+)?(?:lembrar|lembre|lembra)(?:\s+(?:de|que))?|(?:eu\s+)?preciso(?:\s+de)?|(?:eu\s+)?tenho\s+(?:que|de)|nao\s+(?:posso\s+)?esquecer(?:\s+de)?)\b\s*[:,–-]?\s*/],
  ['compromisso', /^\s*(?:compromisso|marcar|marca|marque|agendar|agenda|agende)\b\s*[:,–-]?\s*/],
  ['compras', /^\s*(?:comprar|(?:(?:coloca|colocar|poe|por|bota|botar|adiciona|adicionar)\s+(?=.*\bna\s+lista\b))|lista\s+de\s+compras|lista|(?:nova\s+)?compras?)\b\s*[:,–-]?\s*/],
  ['despesa', /^\s*(?:nova\s+)?(?:despesa|gasto|compra)\b\s*[:,–-]?\s*(?:de\s+)?/],
  ['receita', /^\s*(?:nova\s+)?(?:receita|entrada)\b\s*[:,–-]?\s*(?:de\s+)?/],
];
/** Começou com "nota" ou "anotar": é nota porque a pessoa quis, não porque o app não entendeu. */
export const pediuNota = (frase: string) => COMECO[0][1].test(semAcento(frase));
const VERBO_GASTO = /\b(?:eu\s+)?(?:ja\s+)?(?:gastei|paguei|comprei|torrei)\b/;
const VERBO_ENTRADA = /\b(?:eu\s+)?(?:recebi|ganhei|entrou|entraram|caiu|cairam)\b/;
const BEBI = /\b(?:eu\s+)?(?:bebi|tomei|beber)\b/;
const DIARIO = /^\s*(?:hoje\s+(?:foi|eu(?!\s+(?:tenho|vou|preciso))|me|o\s+dia|a\s+gente|nos|estou|fiquei|senti|acordei|consegui)|me\s+senti|estou\s+me\s+sentindo|meu\s+dia|acordei)\b/;
/** "pagar", "ligar", "resolver": começa mandando fazer algo. */
const FAZER = /^\s*[a-z]{2,}(?:ar|er|ir|or)\b/;

const QTD_AGUA = new RegExp(`\\b(?:(meio|meia)|(${NUM}))\\s*(litros?|l|ml|mililitros?|copos?|garrafas?|garrafinhas?)\\b(\\s+e\\s+mei[oa])?`);

const SOMAR = '(?:(?:eu\\s+)?(?:ja\\s+)?(?:marcar|marca|marque|registrar|registra|registre|anotar|anota|anote|adicionar|adiciona|adicione|somar|soma|some|bebi|tomei)\\s+)?';
const QUANTO = `(?:mei[oa]|${NUM})(?:\\s*(?:litros?|l|ml|mililitros?|copos?|garrafas?|garrafinhas?)\\b(?:\\s+e\\s+mei[oa])?)?`;
/** M87: "água 250", "mais 250 de água", "marque +250 na meta de água", "bebi 250". O número sozinho é em ml. */
const AGUA_PEDIDA: [RegExp, number][] = [
  [new RegExp(`^${SOMAR}(?:(?:mais\\b|\\+)\\s*)?(${QUANTO})\\s+(?:(?:de|na|da|em|para|pra|a|minha)\\s+)*(?:meta\\s+(?:de|da)\\s+)?agua$`), 50],
  // "Água 80" pode ser a conta: só de 100 em diante, e "água 89,90" segue sendo gasto.
  [new RegExp(`^(?:meta\\s+(?:de|da)\\s+)?agua\\s*[:,+–-]?\\s*(?:(?:mais\\b|de\\b|\\+)\\s*)?(${QUANTO})$`), 100],
  [new RegExp(`^(?:eu\\s+)?(?:ja\\s+)?(?:bebi|tomei)\\s+(?:mais\\s+)?(${QUANTO})$`), 50],
];
function aguaPedida(texto: string): number | null {
  const t = semAcento(texto).trim().replace(/[.!…]+$/, '').replace(/\s+(?:(?:de|por)\s+)?(?:hoje|agora)$/, '');
  for (const [re, min] of AGUA_PEDIDA) {
    const q = re.exec(t)?.[1];
    if (!q) continue;
    if (QTD_AGUA.test(q)) return lerAgua(q);
    const n = lerNumero(q);
    return !/,/.test(q) && Number.isInteger(n) && n >= min && n <= 5000 ? n : null;
  }
  return null;
}

/** ml ditos na frase ("meio litro", "2 copos", "300 ml"); null = não disse quanto. */
export function lerAgua(texto: string): number | null {
  const t = semAcento(texto);
  const m = QTD_AGUA.exec(t);
  if (!m) return aguaPedida(texto);
  const n = (m[1] ? 0.5 : lerNumero(m[2])) + (m[4] ? 0.5 : 0);
  const por = /^(ml|mili)/.test(m[3]) ? 1 : m[3].startsWith('l') ? 1000 : m[3].startsWith('c') ? 250 : 500;
  return Math.round(n * por);
}

/** Entradas que não se confundem com outra coisa ("salário 3000"); "projeto 2" e "presente 50" ficam de fora. */
const ENTRADA_CURTA = /\b(?:salario|freela|freelas|freelance|bico|plantao|decimo|plr|dividendos?|rendimentos?)\b/;
/** Só a quantidade e a palavra água: "500 ml de água", "água 2 copos". */
const SO_AGUA = /^(?:(?:de|agua|hoje|mais|\s|[.,])+)$/;

/**
 * M81: o jeito curto de quem escreve com pressa, sem verbo nem "reais": "32 mercado", "uber 18,50", "salário 3000".
 * O número fica numa ponta e o resto precisa dizer do que é (palavra conhecida, categoria sua ou gasto que já existe);
 * com centavos, basta o número. "7 receitas rápidas" e "sala 12" continuam sendo nota.
 */
function tipoCurto(frase: string, hoje: string, d?: AppData): TipoVoz | null {
  const t = semAcento(frase).trim();
  const qtd = QTD_AGUA.exec(t);
  if (qtd && /\bagua\b/.test(t) && SO_AGUA.test(t.replace(qtd[0], ' '))) return 'agua';
  const pista = (x: string) => PISTAS.some(([re]) => re.test(x));
  const pag = d ? lerPagamento(d, frase) : null;
  const semPag = pag ? semTrechos(frase, pag.spans) : frase;
  // "Uber" e "jantar" terminam como verbo, mas são gasto.
  if (semPag.trim().split(/\s+/).length > 7 || (FAZER.test(t) && !pista(t.split(/\s+/)[0]))) return null;
  const data = acharData(semPag, hoje, true);
  if (data && data.date > hoje) return null;
  const semData = data ? semTrechos(semPag, [data.span]).trim() : semPag.trim();
  const u = semAcento(semData);
  const valor = /^(?:r\$\s*)?\d/.test(u) || /\d$/.test(u) ? lerValor(semData, true) : null;
  if (!valor || valor.cents <= 0) return null;
  const nome = limpar(semArtigo(semTrechos(semData, [valor.span])));
  // Sem nome, ou com outro número solto ("curso 2 aula 5"): não dá para ter certeza.
  if (!/[a-z]{2}/.test(semAcento(nome)) || /(?:^|\s)\d+(?:\s|$)/.test(nome)) return null;
  if (ENTRADA_CURTA.test(u)) return 'receita';
  const centavos = /\d,\d{2}(?!\d)/.test(u);
  const conhecido = pista(u) || (d ? categoriaDe(d, semData, nome) !== null : false);
  // "Transferi 50 no pix" e "mandei 20" não são gasto.
  const dinheiro = pag?.claro && !/^[a-z]*(?:ei|[aeiu]i|ri|di)\b/.test(semAcento(nome));
  return centavos || conhecido || dinheiro ? 'despesa' : null;
}

/** "10x de 50", "em 3 vezes sem juros". */
const VEZES = new RegExp(`\\b(?:parcelad[oa]s?\\s+)?(?:em\\s+|de\\s+)?(${NUM})\\s*(?:x|vezes|parcelas)\\b(?:\\s+(?:iguais|sem\\s+juros))*(\\s+de\\b)?(?:\\s+sem\\s+juros)?`);

/** "Compra" pode ser um gasto ("compra no débito 27,50") ou a lista ("compra leite e ovos"): decide pelo dinheiro na frase. */
function compraFoiGasto(frase: string, hoje: string, d?: AppData): boolean {
  const pag = d ? lerPagamento(d, frase) : null;
  if (pag?.claro || lerValor(frase, false) || VEZES.test(semAcento(frase))) return true;
  const semPag = pag ? semTrechos(frase, pag.spans) : frase;
  const data = acharData(semPag, hoje, true);
  const u = semAcento(data ? semTrechos(semPag, [data.span]) : semPag);
  const n = /^\s*(?:nova\s+)?compra\s+(?:de\s+)?(\d+)\s/.exec(u);
  if (n && Number(n[1]) >= 10 && PISTAS.some(([re]) => re.test(u))) return true; // "compra 30 mercado"
  return /\d$/.test(u) || /\d,\d{2}(?!\d)/.test(u) || /^\s*(?:nova\s+)?compra\s+(?:de\s+)?\d+\s+(?:no|na|em|com)\b/.test(u);
}
const TOMEI = /^\s*(?:eu\s+)?(?:ja\s+)?tomei\b/;

/** `d`: com os dados da pessoa, o jeito curto reconhece também as categorias e os gastos dela. */
export function qualTipo(frase: string, hoje: string, d?: AppData): TipoVoz {
  const t = semAcento(frase.normalize('NFC'));
  if (aguaPedida(frase) !== null) return 'agua';
  const livre = lerTexto(frase, hoje);
  const comeco = COMECO.find(([, re]) => re.test(t))?.[0];
  if (comeco === 'compras' && /^\s*(?:nova\s+)?compras?\b/.test(t) && compraFoiGasto(frase, hoje, d)) return 'despesa';
  // "Comprar presente amanhã" tem dia: é tarefa, não lista.
  if (comeco === 'compras' && livre.date && !/\blista\b/.test(t)) return 'tarefa';
  // "Marcar" sem dia nem hora ainda é algo a fazer.
  if (comeco === 'compromisso' && !livre.date && !livre.time && !/^\s*compromisso/.test(t)) return 'tarefa';
  if (comeco) return comeco;
  if (BEBI.test(t) && (/\bagua\b/.test(t) || (QTD_AGUA.test(t) && !/\b(?:litros?|l|ml|copos?|garrafas?)\s+(?:e\s+mei[oa]\s+)?de\b/.test(t)))) return 'agua';
  if (VERBO_ENTRADA.test(t) && lerValor(frase, true)) return 'receita';
  if (VERBO_GASTO.test(t) && (lerValor(frase, true) || /^\s*(?:eu\s+)?(?:gastei|paguei)\b/.test(t))) return 'despesa';
  if (DIARIO.test(t)) return 'diario';
  // "Tomei o remédio às 6h" já aconteceu: não é compromisso.
  if (livre.time && !TOMEI.test(t)) return 'compromisso';
  if (/\b(?:a\s+pagar|nao\s+paguei)\b/.test(t) && !FAZER.test(t) && lerValor(livre.date ? semTrechos(frase, livre.spans) : frase, true)) return 'despesa';
  const curto = tipoCurto(frase, hoje, d);
  if (curto) return curto;
  if (livre.date && !TOMEI.test(t)) return FAZER.test(t) ? 'tarefa' : 'compromisso';
  if (lerValor(frase, false) && !FAZER.test(t)) return 'despesa';
  return 'nota'; // nada se perde
}

// ---------- Campos de cada tipo ----------

const tiraComeco = (frase: string, tipos: TipoVoz[]) => {
  const t = semAcento(frase);
  for (const [tipo, re] of COMECO) {
    const m = tipos.includes(tipo) ? re.exec(t) : null;
    if (m) return frase.slice(m[0].length);
  }
  return frase;
};

const ARTIGO = /^(?:(?:no|na|nos|nas|em|de|do|da|dos|das|com|pelo|pela|para|pra|por|o|a|os|as|um|uma)\s+)+/;
const semArtigo = (s: string) => s.slice(ARTIGO.exec(semAcento(s))?.[0].length ?? 0);

/** Palavras que dizem a categoria, na ordem em que as categorias são procuradas. */
const PISTAS: [RegExp, string[]][] = [
  [/\b(?:supermercado|mercado(?!\s*(?:livre|pago))|mercadinho|feira|acougue|hortifruti|sacolao|atacadao)\b/, ['mercado', 'supermercado', 'alimentacao']],
  [/\b(?:padaria|ifood|restaurante|lanche|lanchonete|almoco|jantar|janta|cafe|pizza|pizzaria|hamburguer|acai|sorvete|comida|marmita)\b/, ['restaurante', 'alimentacao', 'comida']],
  [/\b(?:luz|energia|agua|internet|aluguel|gas|condominio|iptu|telefone|celular)\b/, ['contas de casa', 'casa', 'moradia']],
  [/\b(?:uber|99|taxi|onibus|metro|gasolina|combustivel|etanol|alcool|posto|estacionamento|pedagio|oficina|passagem|ipva)\b/, ['transporte', 'carro']],
  [/\b(?:farmacia|remedios?|medico|dentista|consulta|exames?|academia|terapia)\b/, ['saude', 'farmacia']],
  [/\b(?:curso|livros?|faculdade|escola|mensalidade|apostila)\b/, ['educacao', 'estudos']],
  [/\b(?:netflix|spotify|disney|hbo|max|youtube|prime|globoplay)\b/, ['streaming', 'assinaturas', 'lazer']],
  [/\b(?:cinema|show|bar|cerveja|festa|viagem|jogo|passeio|balada)\b/, ['lazer']],
  [/\b(?:roupas?|camisa|camiseta|calca|tenis|sapato|presente|shopping|amazon|shopee|renner|riachuelo|mercado\s?livre)\b/, ['roupas', 'vestuario', 'compras']],
];

const temPalavra = (t: string, nome: string) => {
  const n = semAcento(nome).trim();
  return n.length > 1 && new RegExp(`(?:^|[^a-z0-9])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:$|[^a-z0-9])`).test(t);
};

/** Categoria: a do último gasto com o mesmo nome; senão o nome dela dito na frase; senão a pista da palavra. */
export function categoriaDe(d: AppData, frase: string, description: string): string | null {
  const existe = new Set(d.categories.map((c) => c.id));
  const nome = semAcento(description).trim();
  if (nome) {
    const igual = [...d.expenses].filter((e) => existe.has(e.categoryId) && semAcento(e.description).trim() === nome).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    if (igual) return igual.categoryId;
  }
  const t = semAcento(frase);
  // "Mercado Pago" e "Mercado Livre" não são a categoria Mercado.
  const dita = d.categories.find((c) => temPalavra(t.replace(/\bmercado\s+(?=pago\b|livre\b)/g, ' '), c.name));
  if (dita) return dita.id;
  for (const [re, nomes] of PISTAS) {
    if (!re.test(t)) continue;
    for (const n of nomes) {
      const c = d.categories.find((x) => semAcento(x.name).trim() === n);
      if (c) return c.id;
    }
  }
  return null;
}

function lerDespesa(d: AppData, frase: string, hoje: string): Entendido {
  let texto = tiraComeco(frase, ['despesa']);
  const verbo = VERBO_GASTO.exec(semAcento(texto));
  const spans: Trecho[] = verbo ? [[verbo.index, verbo.index + verbo[0].length]] : [];

  // Forma de pagamento, conta, cartão ou vale pelo nome ("no débito conta Mercado Pago") e "pago" saem juntos.
  const pag = lerPagamento(d, texto);
  spans.push(...pag.spans);

  // Parcelas: "10x de 50" (cada uma) ou "1200 em 10 vezes" (o total).
  let parcelas: { count: number; mode: 'parcela' | 'total' } | null = null;
  const px = VEZES.exec(semAcento(apaga(texto, spans)));
  if (px) {
    const count = lerNumero(px[1]);
    if (count >= 2 && count <= 120) {
      parcelas = { count, mode: px[2] ? 'parcela' : 'total' };
      spans.push([px.index, px.index + px[0].length]);
      const juros = /\bsem\s+juros\b/.exec(semAcento(texto));
      if (juros) spans.push([juros.index, juros.index + juros[0].length]);
    }
  }

  // Ainda a pagar: "dia 10" é o próximo; já gasto, o que passou.
  const data = acharData(apaga(texto, spans), hoje, pag.paid !== false);
  if (data) spans.push(data.span);
  const valor = lerValor(apaga(texto, spans), true);
  if (valor) spans.push(valor.span);

  let description = primeiraMaiuscula(limpar(semArtigo(semTrechos(texto, spans))));
  let categoryId = categoriaDe(d, apaga(texto, spans), description);
  // "Roupas Renner", com a categoria Roupas: a categoria já diz roupas, a descrição fica com a loja.
  for (const c of d.categories) {
    const nome = semAcento(c.name).trim().replace(/s$/, '');
    const m = nome.length > 2 ? new RegExp(`^${nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?\\s+(?!(?:d[aeo]s?|para|pra|com|e|n[ao]s?|em|a|o|ao)\\b)(?=[a-z0-9])`).exec(semAcento(description)) : null;
    if (!m) continue;
    description = primeiraMaiuscula(description.slice(m[0].length));
    categoryId = c.id;
    break;
  }
  // Sem dizer como pagou: do mesmo jeito do último gasto da categoria (como no "+ Gasto" do Início).
  let { method, cardId } = pag;
  let accountId = pag.accountId;
  if (!method) {
    const way = payWay(d, categoryId ?? '');
    // Parcelado sem dizer como é no cartão, se houver um.
    if (parcelas && d.cards.length) [method, cardId, accountId] = ['cartao', way.cardId ?? d.cards[0].id, null];
    else ({ method, cardId, accountId } = way);
  } else accountId ??= defaultAccount(d.accounts, method);
  const paid = method === 'vale' || (method !== 'cartao' && !parcelas && (pag.paid ?? method !== 'boleto'));
  return { tipo: 'despesa', cents: valor?.cents ?? 0, description, categoryId, date: data?.date ?? hoje, method, cardId, voucherId: pag.voucherId, accountId, paid, parcelas };
}

const FONTES: [RegExp, string][] = [
  [/\b(?:freela|freelas|freelance|bico|projeto|cliente|plantao)\b/, 'freelance'],
  [/\b(?:salario|pagamento|adiantamento)\b/, 'salario'],
  [/\b(?:bonus|premio|decimo|plr|presente)\b/, 'bonus'],
  [/\b(?:juros|dividendos?|rendimentos?|investimentos?)\b/, 'investimentos'],
];

function lerReceita(d: AppData, frase: string, hoje: string): Entendido {
  const texto = tiraComeco(frase, ['receita']);
  const verbo = VERBO_ENTRADA.exec(semAcento(texto));
  const spans: Trecho[] = verbo ? [[verbo.index, verbo.index + verbo[0].length]] : [];
  // "No pix da conta PicPay", "do Nubank": a conta em que entrou. Entrada não cai em cartão, e vale aqui é o nome dela.
  const pag = lerPagamento({ ...d, cards: [] }, apaga(texto, spans));
  const naConta = pag.method !== null && pag.method !== 'vale' && pag.method !== 'cartao';
  if (naConta) spans.push(...pag.spans);
  const data = acharData(texto, hoje, true);
  if (data) spans.push(data.span);
  const semData = data ? texto.slice(0, data.span[0]) + ' '.repeat(data.span[1] - data.span[0]) + texto.slice(data.span[1]) : texto;
  const valor = lerValor(semData, true);
  if (valor) spans.push(valor.span);
  const t = semAcento(texto);
  const description = primeiraMaiuscula(limpar(semArtigo(semTrechos(texto, spans))));
  const nome = semAcento(description).trim();
  const antes = nome ? [...d.incomes].filter((i) => semAcento(i.description).trim() === nome && d.incomeSources.some((s) => s.id === i.sourceId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] : undefined;
  const pista = FONTES.find(([re]) => re.test(t))?.[1];
  const src = d.incomeSources.find((s) => s.id === antes?.sourceId) ?? d.incomeSources.find((s) => temPalavra(t, s.name)) ?? d.incomeSources.find((s) => pista && semAcento(s.name).trim() === pista);
  return { tipo: 'receita', cents: valor?.cents ?? 0, description, sourceId: src?.id ?? null, date: data?.date ?? hoje, accountId: naConta ? pag.accountId : null };
}

const UNIDADES: [RegExp, string][] = [[/^(?:quilos?|kilos?|kg)$/, 'kg'], [/^(?:gramas?|g)$/, 'g'], [/^(?:litros?|l)$/, 'l'], [/^(?:mililitros?|ml)$/, 'ml'], [/^(?:duzias?|dz)$/, 'dz'], [/^(?:caixas?|cx)$/, 'cx'], [/^(?:pacotes?|pct)$/, 'pct']];

/** "dois quilos de tomate" → "2 kg tomate" (o jeito que as Listas entendem). */
export function itemDeLista(s: string): string {
  const txt = limpar(s.replace(/^\s*(?:mais|também)\s+/i, ''));
  const m = new RegExp(`^(${NUM})\\s+(?:([a-z]+)\\s+de\\s+)?(?=\\S)`).exec(semAcento(txt));
  if (m) {
    const un = m[2] ? UNIDADES.find(([re]) => re.test(m[2]))?.[1] : '';
    if (un !== undefined) return `${String(lerNumero(m[1])).replace('.', ',')}${un ? ` ${un}` : ''} ${txt.slice(m[0].length)}`;
  }
  return primeiraMaiuscula(txt);
}

function lerCompras(d: AppData, frase: string): Entendido {
  let texto = tiraComeco(frase, ['compras']);
  const listas = d.lists.filter((l) => kindOf(d, l) !== 'receita');
  // "na lista da viagem", "na lista de mercado": o nome escolhe a lista.
  const m = /\s*\b(?:na|para a|pra)\s+(?:minha\s+)?lista(?:\s+(?:de|do|da)\s+([^,:]+?))?\s*(?:$|(?=[,:]))/.exec(semAcento(texto));
  let dita: string | null = null;
  if (m) {
    if (m[1]) dita = texto.slice(m.index + m[0].indexOf(m[1]), m.index + m[0].indexOf(m[1]) + m[1].length).trim();
    texto = texto.slice(0, m.index) + texto.slice(m.index + m[0].length);
  }
  const mercado = listas.filter((l) => kindOf(d, l) === 'mercado');
  const alvo =
    (dita && listas.find((l) => semAcento(l.name).trim() === semAcento(dita!) || temPalavra(semAcento(l.name), dita!))) ||
    mercado.find((l) => l.id === d.settings.lastQuickList) ||
    mercado.find((l) => l.pinned) ||
    mercado[0] ||
    null;
  const items = texto.split(/\s*[,;:]\s*(?:e\s+)?|\s+e\s+(?!mei[oa]\b)|\s+mais\s+/i).map(itemDeLista).filter(Boolean);
  return { tipo: 'compras', items, listId: alvo?.id ?? null, listName: alvo?.name ?? 'Mercado' };
}

/** Lê a frase. `tipo`: escolhido pela pessoa em "Trocar"; sem ele, o app decide. */
export function entender(d: AppData, bruta: string, hoje: string, tipo?: TipoVoz): Entendido {
  const frase = bruta.normalize('NFC').trim().replace(/\s+/g, ' ');
  const k = tipo ?? qualTipo(frase, hoje, d);
  switch (k) {
    case 'despesa':
      return lerDespesa(d, frase, hoje);
    case 'receita':
      return lerReceita(d, frase, hoje);
    case 'tarefa': {
      const r = lerTexto(tiraComeco(frase, ['tarefa']), hoje, { repete: true });
      // A tarefa não tem campo de hora: ela fica no título, para não se perder.
      return { tipo: 'tarefa', title: r.time ? `${r.title} (${r.time})` : r.title, due: r.date ?? (r.time || r.repeat ? hoje : null), ...(r.repeat ? { repeat: r.repeat } : {}) };
    }
    case 'compromisso': {
      const r = lerTexto(tiraComeco(frase, ['compromisso', 'tarefa']), hoje, { local: true, repete: true });
      return { tipo: 'compromisso', title: r.title, date: r.date ?? hoje, time: r.time, location: r.location, ...(r.repeat ? { repeat: r.repeat } : {}) };
    }
    case 'agua': {
      const { step, unit } = waterSetup(d);
      const ml = lerAgua(frase);
      const u = semAcento(unit).trim();
      const qty = ml === null ? step : /^(l|litros?)$/.test(u) ? ml / 1000 : u === 'ml' ? ml : /^copos?$/.test(u) ? Math.round((ml / 250) * 2) / 2 : step;
      return { tipo: 'agua', qty, unit };
    }
    case 'compras':
      return lerCompras(d, frase);
    default:
      return { tipo: k, text: primeiraMaiuscula(tiraComeco(frase, ['nota', 'diario']).trim()) };
  }
}

/** O que ainda falta para salvar direto do cartão; null = pronto. Faltou: o botão vira "Completar". */
export function falta(e: Entendido): string | null {
  switch (e.tipo) {
    case 'despesa':
      if (e.cents <= 0) return 'o valor';
      if (!e.categoryId) return 'a categoria';
      if (e.method === 'cartao' && !e.cardId) return 'o cartão';
      if (e.method === 'vale' && !e.voucherId) return 'o vale';
      if (!e.parcelas) return null;
      // Fora do cartão, cada parcela é uma conta a pagar: o vencimento da primeira se confere no formulário.
      return e.method !== 'cartao' ? 'conferir as parcelas' : e.description.trim() ? null : 'a descrição';
    case 'receita':
      return e.cents <= 0 ? 'o valor' : !e.sourceId ? 'a fonte' : null;
    case 'tarefa':
    case 'compromisso':
      return e.title.trim() ? null : 'o título';
    case 'agua':
      return e.qty > 0 ? null : 'a quantidade';
    case 'compras':
      return e.items.length ? null : 'os itens';
    default:
      return e.text.trim() ? null : 'o texto';
  }
}

/** Salva o que foi entendido. Devolve também como desfazer. Só chamar com `falta() === null`. */
export function salvarVoz(d: AppData, e: Entendido, hoje: string, now: string, novoId: () => string = uid): { data: AppData; undo: (x: AppData) => AppData } {
  const id = novoId();
  switch (e.tipo) {
    case 'despesa': {
      const cat = d.categories.find((c) => c.id === e.categoryId);
      const paid = !e.paid ? null : e.date > hoje ? hoje : e.date;
      const valor = e.cents / 100;
      const data = addExpense(d, {
        kind: e.parcelas ? 'parcelada' : 'avulsa', description: e.description || cat?.name || 'Gasto', categoryId: e.categoryId!, method: e.method, cardId: e.method === 'cartao' ? e.cardId : null, date: e.date,
        amounts: !e.parcelas ? [valor] : e.parcelas.mode === 'total' ? splitAmount(valor, e.parcelas.count) : Array<number>(e.parcelas.count).fill(valor), paidAt: paid, voucherId: e.method === 'vale' ? e.voucherId : null, accountId: e.accountId,
      }, hoje);
      const tinha = new Set(d.expenses.map((x) => x.id));
      const novos = new Set(data.expenses.filter((x) => !tinha.has(x.id)).map((x) => x.id));
      const series = new Set(data.series.filter((x) => !d.series.includes(x)).map((x) => x.id));
      return { data, undo: (x) => ({ ...x, expenses: x.expenses.filter((y) => !novos.has(y.id)), series: x.series.filter((y) => !series.has(y.id)) }) };
    }
    case 'receita': {
      const src = d.incomeSources.find((s) => s.id === e.sourceId);
      // A conta é a da última entrada da mesma fonte, como no "+ Entrada" do Início.
      const tinha = new Set(d.incomes.map((x) => x.id));
      const accountId = e.accountId ?? quickIncome(d, { amount: 1, sourceId: e.sourceId! }, hoje).incomes.find((i) => !tinha.has(i.id))?.accountId ?? null;
      const data = addIncome(d, { description: e.description || src?.name || 'Entrada', sourceId: e.sourceId!, amount: e.cents / 100, date: e.date, recurring: false, receivedAt: e.date > hoje ? hoje : e.date, accountId }, hoje);
      const novos = new Set(data.incomes.filter((x) => !tinha.has(x.id)).map((x) => x.id));
      return { data, undo: (x) => ({ ...x, incomes: x.incomes.filter((y) => !novos.has(y.id)) }) };
    }
    case 'tarefa':
      return {
        data: { ...d, tasks: [...d.tasks, { id, title: e.title.trim(), notes: '', due: e.due, priority: 'media', tag: '', done: false, createdAt: now, doneAt: null, remind: false, ...(e.repeat && e.due ? { repeat: newRepeat({ freq: e.repeat, until: null }, e.due) } : {}) }] },
        undo: (x) => ({ ...x, tasks: x.tasks.filter((t) => t.id !== id) }),
      };
    case 'compromisso':
      if (e.repeat) {
        return {
          data: addRepeat(d, { title: e.title.trim(), date: e.date, time: e.time, location: e.location, description: '', remind: true, people: [] }, { freq: e.repeat, until: null }, hoje, id),
          undo: (x) => ({ ...x, eventSeries: x.eventSeries.filter((s) => s.id !== id), events: x.events.filter((t) => t.serie !== id) }),
        };
      }
      return {
        data: { ...d, events: [...d.events, { id, title: e.title.trim(), date: e.date, time: e.time, location: e.location, description: '', remind: true }] },
        undo: (x) => ({ ...x, events: x.events.filter((t) => t.id !== id) }),
      };
    case 'nota':
      return { data: { ...d, notes: [newNote(id, 'nota', now, { content: e.text.trim() }), ...d.notes] }, undo: (x) => ({ ...x, notes: x.notes.filter((n) => n.id !== id) }) };
    case 'diario':
      return {
        data: { ...d, journal: [...d.journal, { id, createdAt: now, title: '', summary: '', content: e.text.trim(), tag: '', photos: [], prompt: '', color: '', doc: null, people: [], updatedAt: now }] },
        undo: (x) => ({ ...x, journal: x.journal.filter((j) => j.id !== id) }),
      };
    case 'agua':
      return { data: addWater(hoje, e.qty)(d), undo: (x) => setWater(hoje, waterOn(x, hoje) - e.qty)(x) };
    case 'compras': {
      let data = d;
      let listId = d.lists.some((l) => l.id === e.listId) ? e.listId : null;
      const nova = !listId;
      if (!listId) {
        const cat = d.listCategories.find((c) => c.kind === 'mercado') ?? d.listCategories.find((c) => c.kind !== 'receita') ?? d.listCategories[0];
        listId = id;
        data = { ...d, lists: [...d.lists, { ...newList(e.listName, cat?.id ?? ''), id, createdAt: now }] };
      }
      const ids = e.items.map(() => novoId());
      e.items.forEach((it, i) => (data = addToList(data, listId!, it, ids[i])));
      return {
        data,
        undo: (x) => ({ ...x, lists: nova ? x.lists.filter((l) => l.id !== listId) : x.lists.map((l) => (l.id === listId ? { ...l, items: l.items.filter((it) => !ids.includes(it.id)) } : l)) }),
      };
    }
  }
}

/**
 * Junta os pedaços que o reconhecimento de voz devolve. No Android, o Chrome às vezes manda a frase inteira de novo
 * a cada pedaço ("gastei", "gastei 35", "gastei 35 no mercado"): o pedaço que continua o anterior o substitui.
 */
export function juntarFala(partes: string[]): string {
  const out: string[] = [];
  for (const bruta of partes) {
    const p = bruta.trim().replace(/\s+/g, ' ');
    if (!p) continue;
    const ant = out[out.length - 1];
    const a = ant === undefined ? '' : semAcento(ant);
    const b = semAcento(p);
    if (ant !== undefined && (b === a || b.startsWith(`${a} `))) out[out.length - 1] = p;
    else if (ant !== undefined && a.startsWith(`${b} `)) continue;
    else out.push(p);
  }
  return out.join(' ');
}
