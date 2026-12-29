/**
 * M87: comandos que marcam o que já está cadastrado, em vez de criar outro: conta a pagar ("paguei a luz"),
 * entrada prevista ("caiu o salário", M89), remédio ("tomei o remédio", "remédio 6:30"), meta de água ("meta de água") e hábito ("marcar leitura").
 * Junta com os das Rotinas (`falarRotina.ts`). Regras puras: tudo passa pelo cartão antes de `aplicarComando`.
 */
import { entender, qualTipo } from './falar.ts';
import { acharNome, apaga, lerPagamento } from './falarPagamento.ts';
import { aplicarRotina, faltaRotina, ouvirRotina, type ComandoRotina } from './falarRotina.ts';
import { openBills, payExpense, payInvoice, type Bill } from './finance.ts';
import { diffDays, isArchived, isDone, isPaused, isQuantity, isScheduled, setAmount, toggleCheck } from './habits.ts';
import { receiveIncome } from './incomes.ts';
import { dosesOn, medHabitCandidate, takeDoses, type Dose } from './remedios.ts';
import { fromMin, toMin } from './rotinas.ts';
import { setWater, waterOn, waterSetup } from './saude.ts';
import { acharHora, lerTexto, semAcento } from './textoLivre.ts';
import type { AppData, Habit, Income } from './types.ts';
import { addDays } from './utils.ts';

export type ComandoMarcar =
  /** `qty`: o que falta para a meta de hoje; 0 = já bateu. */
  | { acao: 'agua'; qty: number; goal: number; unit: string }
  /** `at`: hora em que tomou. `ja`: a hora em que essas doses já estavam marcadas. */
  | { acao: 'remedio'; doses: Dose[]; at: string; ja: string | null }
  | { acao: 'habito'; habit: Habit; ja: boolean }
  /** `accountId`: a conta dita pelo nome; null = fica a que já estava. */
  | { acao: 'conta'; bill: Bill; amount: number; date: string; accountId: string | null }
  /** M89: entrada prevista que caiu. `accountId`: a conta dita pelo nome; null = fica a que já estava. */
  | { acao: 'entrada'; income: Income; amount: number; date: string; accountId: string | null };
export type Comando = ComandoRotina | ComandoMarcar;

// ---------- Palavras ----------

const SOLTAS = new Set(['a', 'o', 'as', 'os', 'e', 'de', 'do', 'da', 'dos', 'das', 'no', 'na', 'nos', 'nas', 'em', 'com', 'para', 'pra', 'um', 'uma', 'meu', 'minha', 'meus', 'minhas']);
const palavras = (s: string): string[] =>
  semAcento(s).split(/[^a-z0-9]+/).filter((w) => w && !SOLTAS.has(w)).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w));
/** 2 = o nome inteiro, 1 = parte dele, 0 = não é. */
const combina = (nome: string[], ditas: string[]) => (!ditas.length ? 0 : nome.join(' ') === ditas.join(' ') ? 2 : ditas.every((w) => nome.includes(w)) ? 1 : 0);

const MARQUE = '(?:marcar|marca|marque|concluir|conclui|conclua)';
const FEITA = '(?:(?:como|de)\\s+)?(?:conclui[dt][oa]s?|feit[oa]s?|tomad[oa]s?|batid[oa]s?|cumprid[oa]s?|complet[oa]s?|ok)';
const FIM = [new RegExp(`\\s*[,;]?\\s+(?:e\\s+)?${MARQUE}(?:\\s+${FEITA})?$`), new RegExp(`\\s+${FEITA}$`), /\s+(?:(?:para|pra|por|de)\s+)?hoje$/];
const ROTINA = /^(?:(?:na|da)\s+)?(?:minha\s+)?rotina(?:\s+(?:do\s+dia|de\s+hoje|diaria))?\s*[-–:,]?\s+/;
const COMECO = new RegExp(`^${MARQUE}\\s+(?:${FEITA}\\s+)?`);
const FIZ = /^(?:eu\s+)?(?:ja\s+)?(?:fiz|terminei|completei|cumpri|bati|fechei|atingi)\s+/;
const HABITO = /^(?:(?:o|a|meu|minha)\s+)*habito\s*:?\s+(?:(?:de|do|da)\s+)?/;
const ARTIGOS = /^(?:(?:o|a|os|as|um|uma|meu|minha|meus|minhas)\s+)+/;

/** Tira da frase o pedido de marcar ("rotina do dia, marcar concluído …", "… marque concluído para hoje") e diz se havia um. */
function semPedido(t: string): { r: string; pediu: boolean } {
  let r = t;
  let pediu = false;
  const tira = (re: RegExp) => {
    const n = r.replace(re, '').trim();
    if (n === r || !n) return false;
    r = n;
    return true;
  };
  tira(ROTINA);
  if (tira(COMECO)) pediu = true;
  for (let mudou = true; mudou; ) {
    mudou = false;
    for (const [i, re] of FIM.entries()) if (tira(re)) [mudou, pediu] = [true, pediu || i < 2];
  }
  if (tira(FIZ)) pediu = true;
  if (tira(HABITO)) pediu = true;
  return { r, pediu };
}

// ---------- Água ----------

const META_AGUA = /^(?:(?:completar|completa|bater|fechar)\s+)?(?:(?:a|minha)\s+)*meta\s+(?:de|da)\s+agua(?:\s+do\s+dia)?$/;
function metaDeAgua(d: AppData, hoje: string): ComandoMarcar {
  const { goal, unit } = waterSetup(d);
  return { acao: 'agua', qty: Math.max(0, Math.round((goal - waterOn(d, hoje)) * 100) / 100), goal, unit };
}

// ---------- Remédio ----------

const REMEDIO = new Set(['remedio', 'medicamento', 'medicacao', 'medicacoe', 'comprimido', 'capsula']);
/** Palavras que não dizem qual é o remédio. */
const ENFEITE = new Set(['diario', 'dia', 'hoje', 'todo', 'toda', 'manha', 'tarde', 'noite', 'agora', 'mg', 'ml', 'gota', 'dose', 'horario', 'hora', 'ja', 'eu', 'tomei']);
const PERIODO: Record<string, [number, number]> = { manha: [0, 720], tarde: [720, 1080], noite: [1080, 1440] };

/** Quantas letras mudam de uma palavra para a outra: a fala erra nome de remédio ("lozartana"). */
function distancia(a: string, b: string): number {
  let linha = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const nova = [i];
    for (let j = 1; j <= b.length; j++) nova[j] = Math.min(linha[j] + 1, nova[j - 1] + 1, linha[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    linha = nova;
  }
  return linha[b.length];
}
const parecida = (a: string, b: string) => a === b || (Math.min(a.length, b.length) >= 6 && distancia(a, b) <= (a.length >= 9 ? 2 : 1));

/** Os horários que a frase pode querer dizer: "6:30" sem período é da manhã ou da noite. */
function horasDitas(r: string): { mins: number[]; resto: string } | null {
  // O reconhecimento às vezes solta os números: "6 30", "seis e meia".
  const t = r.replace(/\b(\d{1,2})\s+([0-5]\d)$/, '$1:$2').replace(/(^|\s)(?!as\s)(\d{1,2}|seis|sete|oito|nove|dez|onze)\s+e\s+meia\b/, '$1as $2 e meia').replace(/\bas\s+as\b/, 'as');
  const h = acharHora(t);
  if (!h) return null;
  const m = toMin(h.time);
  const certa = /\b(?:manha|tarde|noite|madrugada|meio|meia[-\s]noite)\b/.test(t.slice(...h.span)) || /\b0\d/.test(t.slice(...h.span)) || m >= 1080;
  return { mins: certa ? [m] : [m, m < 720 ? m + 720 : m - 720], resto: apaga(t, [h.span]).replace(/\s+/g, ' ').trim() };
}

function ouvirRemedio(d: AppData, r: string, t: string, hoje: string, agora: number): Comando | null {
  const tomei = /^(?:eu\s+)?(?:ja\s+)?tomei\b/.test(r) || /\btomad[oa]s?$/.test(t);
  const hora = horasDitas(r);
  const resto = hora?.resto ?? r;
  const ws = palavras(resto);
  if (!tomei && !REMEDIO.has(ws[0])) return null;
  // "Remédio 45" é o preço; "tomei 2 comprimidos" é a quantidade.
  const soltos = resto.replace(/\d+\s*(?:mg|ml|gotas?|comprimidos?|capsulas?)\b/g, '').match(/\d+/g) ?? [];
  if (soltos.some((n) => !d.health.meds.some((m) => palavras(m.name).includes(n)))) return null;
  const nomes = ws.filter((w) => !REMEDIO.has(w) && !ENFEITE.has(w) && !/^\d+$/.test(w));
  const geral = ws.some((w) => REMEDIO.has(w));
  if (!geral && !nomes.length) return null;

  const todas = dosesOn(d, hoje);
  if (!todas.length) return !geral || nomes.length ? null : (acharHabito(d, 'remedio', hoje, agora) ?? (tomei ? { acao: 'nada', aviso: 'Nenhum remédio marcado para hoje em Saúde, então virou nota.' } : null));
  const doNome = (igual: (a: string, b: string) => boolean) => todas.filter((x) => nomes.every((w) => palavras(`${x.med.name} ${x.med.notes}`).some((y) => igual(w, y))));
  let doses = nomes.length ? doNome((a, b) => a === b) : todas;
  if (!doses.length) doses = doNome(parecida);
  if (!doses.length) return geral && tomei ? { acao: 'nada', aviso: 'Não achei esse remédio entre os de hoje, então virou nota.' } : null;

  const now = fromMin(agora);
  const pronto = (xs: Dose[], at: string): Comando => {
    const abertas = xs.filter((x) => !x.taken);
    return { acao: 'remedio', doses: abertas.length ? abertas : xs, at, ja: abertas.length ? null : xs[0].taken };
  };
  if (/\btod[oa]s\b/.test(r) && !hora) {
    const ate = doses.filter((x) => !x.taken && toMin(x.time) <= agora + 30);
    return pronto(ate.length ? ate : doses, now);
  }
  const p = hora ? undefined : PERIODO[/\bd[ae]\s+(manha|tarde|noite)\b/.exec(r)?.[1] ?? ''];
  if (p) {
    doses = doses.filter((x) => toMin(x.time) >= p[0] && toMin(x.time) < p[1]);
    if (!doses.length) return { acao: 'nada', aviso: 'Não há dose nesse período hoje.' };
  }
  const perto = (xs: Dose[], refs: number[]) => {
    const [a] = xs.flatMap((x) => refs.map((ref) => ({ x, ref, n: Math.abs(toMin(x.time) - ref) }))).sort((q, w) => q.n - w.n);
    return { ...a, grupo: xs.filter((y) => y.time === a.x.time) };
  };
  if (!hora) {
    // Sem dizer a hora: a que já é da hora e falta. Se todas essas já foram, avisa: marcar a próxima faria pular uma dose.
    const devidas = doses.filter((x) => toMin(x.time) <= agora + 60);
    const faltam = devidas.filter((x) => !x.taken);
    return pronto(perto(faltam.length ? faltam : devidas.length ? devidas : doses, [agora]).grupo, now);
  }
  // A hora dita já passou: "6:30" dito às 7h é o da manhã.
  const ditas = hora.mins.filter((m) => m <= agora + 5);
  const refs = ditas.length ? ditas : hora.mins;
  const alvo = perto(doses, refs);
  const umaSo = alvo.grupo.some((x) => todas.filter((y) => y.med.id === x.med.id).length === 1);
  if (alvo.n > 240 && !umaSo) return { acao: 'nada', aviso: `Não há dose perto das ${fromMin(refs[0])} hoje.` };
  return pronto(alvo.grupo, fromMin(alvo.ref));
}

// ---------- Hábito ----------

/** O bloco de hoje com esse nome (que marca o hábito junto) ou o hábito. */
function acharHabito(d: AppData, dito: string, hoje: string, agora: number): Comando | null {
  const bloco = ouvirRotina(d, `terminei ${dito}`, hoje, agora);
  if (bloco?.acao === 'marcar') return bloco;
  const ditas = palavras(dito);
  const vivos = d.habits.filter((h) => !isArchived(h, hoje) && h.kind !== 'abandonar' && !isPaused(h, hoje));
  const nota = (h: Habit) => combina(palavras(h.name), ditas);
  const h =
    vivos.filter((x) => nota(x) > 0).sort((a, b) => nota(b) - nota(a) || Number(isScheduled(b, hoje)) - Number(isScheduled(a, hoje)) || Number(isDone(a, hoje)) - Number(isDone(b, hoje)))[0] ??
    (ditas.join(' ') === 'remedio' ? medHabitCandidate(vivos) : null);
  if (!h) return null;
  // Ligado à Saúde: quem marca é o registro de lá.
  if (d.health.water.habitId === h.id) return metaDeAgua(d, hoje);
  if (d.health.medsHabitId === h.id && dosesOn(d, hoje).length) return ouvirRemedio(d, 'tomei remedio', '', hoje, agora);
  if (d.health.dietHabitId === h.id || d.health.sleepHabitId === h.id) return { acao: 'nada', aviso: `${h.name} é marcado pelo registro da Saúde.` };
  return { acao: 'habito', habit: h, ja: isDone(h, hoje) };
}

// ---------- Conta a pagar ----------

const PAGUEI = /^(?:eu\s+)?(?:ja\s+)?(?:paguei|quitei)\s+/;
const PAGA = [new RegExp(`^${MARQUE}\\s+(.+?)\\s+(?:como\\s+)?pag[oa]s?$`), /^((?:(?:a|o|minha|meu)\s+)?(?:conta|fatura|boleto|parcela|mensalidade)\s+.+?)\s+(?:(?:foi|esta|ta|ja)\s+)*pag[oa]s?$/];

function ouvirConta(d: AppData, bruta: string, hoje: string): Comando | null {
  const t0 = semAcento(bruta);
  const paga = PAGA.map((re) => re.exec(t0)).find(Boolean);
  // "Mercado Pago" no fim é a conta, não "foi pago".
  const frase = paga && !/\bmercado\s*pago$/.test(t0) ? `paguei ${bruta.slice(t0.indexOf(paga[1]), t0.indexOf(paga[1]) + paga[1].length)}` : bruta;
  const t = semAcento(frase);
  if (!PAGUEI.test(t)) return null;
  const e = entender(d, frase, hoje, 'despesa');
  if (e.tipo !== 'despesa' || e.parcelas) return null;
  const abertas = openBills(d, addDays(hoje, 31), hoje).filter((b) => b.amount > 0);
  const pronto = (bill: Bill, accountId: string | null): Comando => ({ acao: 'conta', bill, amount: e.cents ? e.cents / 100 : bill.amount, date: e.date, accountId });

  if (/\bfatura\b/.test(t) || /^(?:eu\s+)?(?:ja\s+)?paguei\s+(?:(?:o|meu)\s+)?cartao\b/.test(t)) {
    const card = acharNome(t, d.cards);
    const conta = acharNome(card ? apaga(t, [card.span]) : t, d.accounts);
    const bill = abertas.find((b) => b.type === 'fatura' && (!card || b.invoice!.card.id === card.item.id));
    if (bill) return pronto(bill, conta?.item.id ?? null);
    return /\bfatura\b/.test(t) ? { acao: 'nada', aviso: card ? `Não achei fatura do ${card.item.name} em aberto.` : 'Não achei fatura em aberto.' } : null;
  }

  const pag = lerPagamento(d, frase);
  if (pag.paid === false || pag.method === 'cartao' || pag.method === 'vale') return null;
  const ditas = palavras(e.description).filter((w) => !['conta', 'boleto', 'parcela'].includes(w));
  const nota = (b: Bill) => combina(palavras(b.title).filter((w) => w !== 'conta'), ditas);
  const valor = (b: Bill) => Number(e.cents > 0 && Math.round(b.amount * 100) === e.cents);
  const [bill] = abertas.filter((b) => b.type === 'despesa' && nota(b) > 0).sort((a, b) => nota(b) - nota(a) || valor(b) - valor(a) || a.dueDate.localeCompare(b.dueDate));
  return bill ? pronto(bill, pag.accountId) : null;
}

// ---------- Entrada prevista (M89) ----------

const CAIU = '(?:recebi|ganhei|entrou|entraram|caiu|cairam|pingou|pingaram)';
/** "Caiu o salário", "já recebi o salário 3200". */
const CAIU_ANTES = new RegExp(`^(?:eu\\s+)?(?:ja\\s+)?${CAIU}\\s+`);
/** "O salário caiu hoje na conta Nubank": o nome vem antes. */
const CAIU_DEPOIS = new RegExp(`^((?:(?!nao\\b|ainda\\b|quando\\b|se\\b|nem\\b)\\S+\\s+){1,6}?)(?:ja\\s+)?${CAIU}(?=\\s|$)`);
const RECEBIDA = [new RegExp(`^${MARQUE}\\s+(.+?)\\s+(?:como\\s+)?recebid[oa]s?$`), /^(?!nao\b)(.+?)\s+(?:(?:foi|esta|ta|ja)\s+)*recebid[oa]s?$/];
/** "Salário de dezembro", "do mês": quem escolhe o mês é a data mais perto, e o cartão mostra qual é. */
const MES = /\s+(?:(?:de|do|deste|desse|este|esse)\s+)*(?:mes|janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b/g;
/** O 13º tem número no nome: vira uma palavra só, para não ser lido como valor nem confundido com o salário. */
const juntaDecimo = (s: string) => semAcento(s).replace(/\b(?:13\s?[ºo°]|13(?=\s+salario\b)|decimo(?:\s+terceiro)?)(?:\s+salario\b)?/g, 'decimoterceiro');

function ouvirEntrada(d: AppData, bruta: string, hoje: string): Comando | null {
  const t = juntaDecimo(bruta);
  const recebida = RECEBIDA.map((re) => re.exec(t)).find(Boolean);
  const depois = recebida ? null : CAIU_DEPOIS.exec(t);
  const resto = recebida ? recebida[1] : CAIU_ANTES.test(t) ? t.replace(CAIU_ANTES, '') : depois ? `${depois[1].trim()} ${t.slice(depois[0].length).trim()}` : null;
  if (!resto) return null;
  const e = entender(d, `recebi ${resto.replace(MES, '')}`, hoje, 'receita');
  if (e.tipo !== 'receita' || e.date > hoje) return null;
  const ditas = palavras(e.description).filter((w) => w !== 'ja');
  if (!ditas.length) return null;
  const fonte = (i: Income) => palavras(d.incomeSources.find((s) => s.id === i.sourceId)?.name ?? '');
  const nota = (i: Income) => combina(palavras(juntaDecimo(i.description)), ditas);
  const dito = e.cents / 100;
  // Valor muito diferente do previsto é outra entrada: "recebi 150 de freela" não marca o freela de 2.000.
  const cabe = (i: Income) => (dito ? dito >= i.amount * 0.5 && dito <= i.amount * 1.5 : i.amount > 0);
  const longe = (i: Income) => Math.abs(diffDays(i.date, e.date));
  const entradas = d.incomes.filter((i) => !i.voucherId);
  // Pelo nome da entrada ou, se nenhuma se chama assim, pela fonte ("Empresa X", da fonte Salário).
  const comNome = entradas.filter((i) => nota(i) > 0);
  const nomeadas = comNome.length ? comNome : entradas.filter((i) => combina(fonte(i), ditas) === 2);
  // A que se repete pode cair uns dias antes; a avulsa, bem antes. A do mês que vem não entra no lugar da que já caiu.
  const [income] = nomeadas
    .filter((i) => !i.receivedAt && cabe(i) && i.date >= addDays(e.date, -31) && i.date <= addDays(e.date, i.seriesId ? 10 : 31))
    .sort((a, b) => nota(b) - nota(a) || longe(a) - longe(b) || a.date.localeCompare(b.date));
  if (income) return { acao: 'entrada', income, amount: dito || income.amount, date: e.date, accountId: e.accountId };
  const [ja] = nomeadas.filter((i) => i.receivedAt && i.receivedAt >= addDays(hoje, -10)).sort((a, b) => b.receivedAt!.localeCompare(a.receivedAt!));
  return ja && !dito ? { acao: 'nada', aviso: `${ja.description} já está como recebida em ${ja.receivedAt!.slice(8)}/${ja.receivedAt!.slice(5, 7)}, então virou nota.` } : null;
}

// ---------- A frase ----------

/** O comando da frase (marcar o que já existe, ou das Rotinas); null = não é um: segue para `entender`. `agora`: minutos desde 0h. */
export function ouvirComando(d: AppData, bruta: string, hoje: string, agora: number): Comando | null {
  const frase = bruta.normalize('NFC').trim().replace(/\s+/g, ' ').replace(/[.!?…]+$/, '');
  const t = semAcento(frase);
  const { r, pediu } = semPedido(t);
  if (META_AGUA.test(r)) return metaDeAgua(d, hoje);
  const forte = ouvirRemedio(d, r, t, hoje, agora) ?? ouvirConta(d, frase, hoje) ?? ouvirEntrada(d, frase, hoje);
  if (forte) return forte;
  const rotina = ouvirRotina(d, frase, hoje, agora);
  if (rotina && rotina.acao !== 'nada') return rotina;
  if (!pediu) return rotina;
  // "Marcar dentista sexta às 15h" é compromisso; só marca o que é de hoje e sem hora.
  const quando = lerTexto(t, hoje);
  if (quando.time || (quando.date && quando.date !== hoje) || !['nota', 'tarefa', 'compromisso'].includes(qualTipo(frase, hoje, d))) return rotina;
  return acharHabito(d, r.replace(ARTIGOS, ''), hoje, agora) ?? rotina;
}

const daRotina = (c: Comando): c is ComandoRotina => c.acao === 'abrir' || c.acao === 'marcar' || c.acao === 'atrasar' || c.acao === 'nada';

/** Por que ainda não dá para salvar direto do cartão; null = pronto. */
export function faltaComando(c: Comando): string | null {
  if (daRotina(c)) return faltaRotina(c);
  if (c.acao === 'agua' && c.qty <= 0) return 'A meta de água de hoje já foi batida.';
  if (c.acao === 'remedio' && c.ja) return `Já está marcado hoje, às ${c.ja}.`;
  if (c.acao === 'habito' && c.ja) return c.habit.auto?.some((p) => p.to === null) ? 'Este hábito está no automático: já conta como feito hoje.' : 'Este hábito já está marcado hoje.';
  return null;
}

/** Marca o que o cartão mostrou, pelos mesmos caminhos dos botões da tela. Só chamar com `faltaComando() === null`. */
export function aplicarComando(c: Comando, hoje: string, agora: number): { fn: (d: AppData) => AppData; undo: (antes: AppData) => (d: AppData) => AppData } {
  if (daRotina(c)) return aplicarRotina(c, hoje, agora);
  switch (c.acao) {
    case 'agua':
      return { fn: (d) => setWater(hoje, waterOn(d, hoje) + c.qty)(d), undo: () => (d) => setWater(hoje, waterOn(d, hoje) - c.qty)(d) };
    case 'remedio': {
      const keys = c.doses.map((x) => x.key);
      return { fn: takeDoses(hoje, keys, c.at), undo: () => takeDoses(hoje, keys, null) };
    }
    case 'habito': {
      const { id } = c.habit;
      // Meta com quantidade ("20 páginas"): desfazer volta ao que já tinha no dia.
      return { fn: toggleCheck(id, hoje), undo: (antes) => (isQuantity(c.habit) ? setAmount(id, hoje, antes.habits.find((h) => h.id === id)?.amounts[hoje] ?? 0) : toggleCheck(id, hoje)) };
    }
    case 'conta': {
      const { bill, amount, date, accountId } = c;
      if (bill.type === 'fatura') {
        const { card, month } = bill.invoice!;
        return {
          fn: (d) => payInvoice(d, card.id, month, date, accountId ?? undefined, amount),
          undo: (antes) => (d) => ({ ...d, cards: d.cards.map((x) => (x.id === card.id ? (antes.cards.find((y) => y.id === card.id) ?? x) : x)) }),
        };
      }
      return {
        fn: (d) => payExpense(d, bill.key, date, amount, accountId ?? undefined),
        // Numa conta fixa, o valor pago vira a previsão dos meses seguintes: desfazer devolve todos.
        undo: (antes) => (d) => {
          const era = new Map(antes.expenses.filter((e) => e.id === bill.key || (e.seriesId && e.seriesId === bill.expense!.seriesId)).map((e) => [e.id, e]));
          const stamp = new Date().toISOString();
          return {
            ...d,
            expenses: d.expenses.map((e) => (era.has(e.id) ? { ...era.get(e.id)!, updatedAt: stamp } : e)),
            series: d.series.map((s) => (s.id === bill.expense!.seriesId ? (antes.series.find((x) => x.id === s.id) ?? s) : s)),
          };
        },
      };
    }
    case 'entrada': {
      const { income, amount, date, accountId } = c;
      return {
        fn: (d) => receiveIncome(d, income.id, date, amount, accountId ?? undefined),
        // Na entrada que se repete, o valor novo vira a previsão dos próximos meses: desfazer devolve todos.
        undo: (antes) => (d) => {
          const era = new Map(antes.incomes.filter((i) => i.id === income.id || (i.seriesId && i.seriesId === income.seriesId)).map((i) => [i.id, i]));
          const stamp = new Date().toISOString();
          return {
            ...d,
            incomes: d.incomes.map((i) => (era.has(i.id) ? { ...era.get(i.id)!, updatedAt: stamp } : i)),
            incomeSeries: d.incomeSeries.map((s) => (s.id === income.seriesId ? (antes.incomeSeries.find((x) => x.id === s.id) ?? s) : s)),
          };
        },
      };
    }
  }
}
