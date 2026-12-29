/**
 * M88: treino da voz e "Frases que eu entendo". Regras puras: quais frases mostrar, com os nomes das contas, cartões,
 * remédios e hábitos da pessoa, e se o que ela falou deu no que se esperava. Nada aqui salva.
 * Toda frase com nome passa antes pelo leitor de verdade (`lerFala`); se ele não a entender, vale a frase comum.
 */
import { entender, falta, TIPOS, type Entendido, type TipoVoz } from './falar.ts';
import { ouvirComando, type Comando } from './falarMarcar.ts';
import { openBills } from './finance.ts';
import { isArchived, isPaused, isScheduled } from './habits.ts';
import { dosesOn } from './remedios.ts';
import { isHidden } from './setup.ts';
import { semAcento } from './textoLivre.ts';
import type { AppData } from './types.ts';
import { addDays } from './utils.ts';

/** O que a frase deve virar. Os três últimos marcam o que já está cadastrado. */
export type Espera = TipoVoz | 'conta' | 'remedio' | 'habito';

export interface FraseVoz {
  id: string;
  espera: Espera;
  texto: string;
  /** O nome que é da pessoa, em destaque na frase. */
  nome?: string;
  ajuda: string;
}
export interface GrupoVoz {
  id: string;
  label: string;
  icon: string;
  frases: FraseVoz[];
}

// ---------- O que a fala virou ----------

export interface Lido {
  tipo: Espera | 'rotina';
  cmd: Comando | null;
  e: Entendido;
  /** O que faltou dizer; null = nada. */
  falta: string | null;
}
const DO_COMANDO: Partial<Record<Comando['acao'], Espera | 'rotina'>> = { agua: 'agua', conta: 'conta', entrada: 'receita', remedio: 'remedio', habito: 'habito', marcar: 'habito', abrir: 'rotina', atrasar: 'rotina' };

/** Lê a frase como o + leria: primeiro os comandos, depois o resto. `agora`: minutos desde 0h. */
export function lerFala(d: AppData, frase: string, hoje: string, agora: number): Lido {
  const c = ouvirComando(d, frase, hoje, agora);
  const cmd = c && c.acao !== 'nada' ? c : null;
  const e = entender(d, frase, hoje);
  return { tipo: (cmd && DO_COMANDO[cmd.acao]) || e.tipo, cmd, e, falta: cmd ? null : falta(e) };
}

// ---------- Deu certo? ----------

const ERA: Record<Espera, string> = {
  despesa: 'um gasto', receita: 'uma entrada', tarefa: 'uma tarefa', compromisso: 'um compromisso', nota: 'uma nota', diario: 'um registro no Diário', agua: 'água',
  compras: 'um item da lista', conta: 'uma conta paga', remedio: 'um remédio', habito: 'um hábito',
};
const DICA: Record<Espera, string> = {
  despesa: 'Comece com **Gastei** ou **Compra** e diga o valor',
  receita: 'Comece com **Entrada** e diga o valor',
  tarefa: 'Comece com **Tarefa**',
  compromisso: 'Comece com **Compromisso** e diga o dia ou a hora',
  nota: 'Comece com **Nota**',
  diario: 'Comece com **Diário**',
  agua: 'Comece com **Água** e diga a quantidade',
  compras: 'Comece com **Comprar** ou **Lista**',
  conta: 'Comece com **Paguei** e diga o nome da conta',
  remedio: 'Comece com **Tomei** ou **Remédio** e diga o nome',
  habito: 'Comece com **Marcar** e diga o nome do hábito',
};
const virou = (t: Lido['tipo']) => (t === 'rotina' ? 'rotina' : t === 'conta' ? 'conta paga' : t === 'remedio' ? 'remédio' : t === 'habito' ? 'hábito' : TIPOS.find((x) => x.id === t)!.label.toLowerCase());
/** No uso normal, o cartão resolve estes com um toque: não é erro da fala. */
const NO_CARTAO = ['a categoria', 'a fonte', 'conferir as parcelas', 'a descrição'];

/** O que dizer quando a frase não deu no esperado; null = deu certo. Texto com **negrito**. */
export function confere(espera: Espera, l: Lido): string | null {
  // Pagar uma conta que já existe também é um gasto dito do jeito certo.
  const certo = l.tipo === espera || (espera === 'despesa' && l.tipo === 'conta');
  if (!certo) return `Era para ser ${ERA[espera]}, mas virou **${virou(l.tipo)}**. ${DICA[espera]}: a primeira palavra manda.`;
  if (l.falta && !NO_CARTAO.includes(l.falta)) return `Quase: faltou ${l.falta}. ${DICA[espera]}.`;
  return null;
}

// ---------- As frases ----------

const minuscula = (s: string) => (s.length > 1 && s[1] === s[1].toLowerCase() ? s[0].toLowerCase() + s.slice(1) : s);
/** Só nomes curtos o bastante para falar. */
const curto = (s: string) => s.length > 1 && s.length <= 28;
const FEMININO = /^(?:luz|energia|agua|internet|tv|academia|escola|faculdade|creche|terapia|casa|conta|fatura|parcela|mensalidade|prestacao)\b/;
const MASCULINO = /^(?:gas|aluguel|condominio|celular|telefone|boleto|iptu|ipva|seguro|plano|curso|carro|cartao|consorcio|emprestimo|financiamento|salario|pagamento|adiantamento|decimo|freela|bonus)\b/;
/** "Conta de luz" → "a luz"; "Aluguel" → "o aluguel"; nome próprio fica sem artigo. */
function contaFalada(titulo: string): { artigo: string; nome: string } {
  const nome = minuscula(titulo.replace(/^conta\s+(?:de|da|do)\s+/i, '').trim());
  const t = semAcento(nome);
  return { artigo: FEMININO.test(t) ? 'a ' : MASCULINO.test(t) ? 'o ' : '', nome };
}
/** "Losartana 50 mg" → "losartana". */
const remedioFalado = (s: string) => minuscula(s.replace(/\s+\d+(?:[.,]\d+)?\s*(?:mg|ml|mcg|g|ui|%|gotas?|comprimidos?)\b.*$/i, '').trim());

/** Todas as frases de um assunto, só dos módulos à vista, na ordem da lista. */
export function frasesDaVoz(d: AppData, hoje: string, agora: number): GrupoVoz[] {
  const tem = (m: string) => !isHidden(d, m);
  const ler = (texto: string) => lerFala(d, texto, hoje, agora);
  /** A 1ª frase com nome que o leitor entende. */
  const comNome = <T,>(xs: T[], monta: (x: T) => FraseVoz | null, serve: (l: Lido, x: T) => boolean): FraseVoz | null => {
    for (const x of xs) {
      const f = monta(x);
      if (!f || !curto(f.nome ?? '')) continue;
      const l = ler(f.texto);
      if (!confere(f.espera, l) && serve(l, x)) return f;
    }
    return null;
  };

  const dinheiro = (): FraseVoz[] => {
    const gasto = comNome(
      d.accounts.filter((a) => a.kind === 'banco'),
      (a) => ({ id: 'gasto', espera: 'despesa', texto: `Gastei 35 no mercado no débito ${a.name.trim()}`, nome: a.name.trim(), ajuda: `${a.name.trim()} é uma das suas contas. Pode trocar o valor, o lugar e a conta.` }),
      ({ e }, a) => e.tipo === 'despesa' && e.cents === 3500 && e.accountId === a.id,
    );
    const cartao = comNome(
      d.cards,
      (c) => ({ id: 'cartao', espera: 'despesa', texto: `Compra crédito ${c.name.trim()} 80 farmácia`, nome: c.name.trim(), ajuda: `${c.name.trim()} é um dos seus cartões. Dá para dizer as parcelas: "3x de 80".` }),
      ({ e }, c) => e.tipo === 'despesa' && e.cents === 8000 && e.cardId === c.id,
    );
    const conta = comNome(
      openBills(d, addDays(hoje, 31), hoje).filter((b) => b.type === 'despesa' && b.amount > 0),
      (b) => {
        const { artigo, nome } = contaFalada(b.title);
        return { id: 'conta', espera: 'conta', texto: `Paguei ${artigo}${nome}`, nome, ajuda: 'Marca como paga a conta que já está cadastrada, sem criar outra.' };
      },
      ({ cmd }, b) => cmd?.acao === 'conta' && cmd.bill.key === b.key,
    );
    // M89: uma entrada prevista e ainda não recebida.
    const caiu = comNome(
      d.incomes.filter((i) => !i.receivedAt && !i.voucherId && i.amount > 0).sort((a, b) => a.date.localeCompare(b.date)),
      (i) => {
        const { artigo, nome } = contaFalada(i.description);
        return { id: 'caiu', espera: 'receita', texto: `Caiu ${artigo}${nome}`, nome, ajuda: 'Marca como recebida a entrada que já está prevista, sem criar outra. Dá para dizer o valor e a conta.' };
      },
      ({ cmd }, i) => cmd?.acao === 'entrada' && cmd.income.description === i.description,
    );
    return [
      gasto ?? { id: 'gasto', espera: 'despesa', texto: 'Gastei 35 no mercado', ajuda: 'Pode trocar o valor e o lugar.' },
      cartao ?? { id: 'cartao', espera: 'despesa', texto: 'Compra no pix 80 farmácia', ajuda: 'Diga pix, débito, crédito ou dinheiro. Com conta ou cartão cadastrado, vale o nome dele.' },
      conta ?? { id: 'conta', espera: 'despesa', texto: 'Paguei 90 de luz no pix', ajuda: 'Se a conta já estiver cadastrada, "paguei a luz" marca como paga.' },
      { id: 'entrada', espera: 'receita', texto: 'Entrada 150 freela', ajuda: 'Pode trocar o valor e de onde veio.' },
      ...(caiu ? [caiu] : []),
    ];
  };

  const agenda = (): FraseVoz[] => [
    { id: 'compromisso', espera: 'compromisso', texto: 'Dentista sexta às 15h', ajuda: 'Pode trocar o que é, o dia e a hora.' },
    { id: 'tarefa', espera: 'tarefa', texto: 'Tarefa pagar o IPVA', ajuda: 'Com um dia na frase, ele vira o prazo: "até sexta".' },
  ];

  const saude = (): FraseVoz[] => {
    const remedio = comNome(
      dosesOn(d, hoje).map((x) => x.med),
      (m) => {
        const nome = remedioFalado(m.name);
        return { id: 'remedio', espera: 'remedio', texto: `Tomei ${/^\S*a\b/.test(semAcento(nome)) ? 'a' : 'o'} ${nome}`, nome, ajuda: 'Marca a dose da hora. Dá para dizer o horário: "remédio 8:00".' };
      },
      ({ cmd }, m) => cmd?.acao === 'remedio' && cmd.doses.every((x) => x.med.id === m.id),
    );
    const habito = comNome(
      d.habits.filter((h) => h.kind !== 'abandonar' && !isArchived(h, hoje) && !isPaused(h, hoje) && isScheduled(h, hoje)),
      (h) => ({ id: 'habito', espera: 'habito', texto: `Marcar ${minuscula(h.name.trim())}`, nome: minuscula(h.name.trim()), ajuda: 'Marca o hábito de hoje.' }),
      ({ cmd }, h) => (cmd?.acao === 'habito' ? cmd.habit.id === h.id : cmd?.acao === 'marcar'),
    );
    return [
      { id: 'agua', espera: 'agua', texto: 'Água 250', ajuda: 'O número sozinho é em ml. Também vale "meio litro de água" e "2 copos de água".' },
      ...(remedio ? [remedio] : []),
      ...(habito ? [habito] : []),
    ];
  };

  const notas = (): FraseVoz[] => [
    // Sempre: o que não cabe em nada vira nota.
    { id: 'nota', espera: 'nota', texto: 'Nota ideia de presente', ajuda: 'Diga Nota e o que quiser guardar.' },
    ...(tem('diario') ? [{ id: 'diario', espera: 'diario', texto: 'Diário hoje foi um dia bom', ajuda: 'Diga Diário e conte do seu jeito.' } as FraseVoz] : []),
    ...(tem('arquivo') ? [{ id: 'compras', espera: 'compras', texto: 'Comprar leite e ovos', ajuda: 'Cada coisa vira um item da lista de mercado.' } as FraseVoz] : []),
  ];

  return [
    ...(tem('financas') ? [{ id: 'dinheiro', label: 'Dinheiro', icon: 'wallet', frases: dinheiro() }] : []),
    ...(tem('agenda') ? [{ id: 'agenda', label: 'Agenda e tarefas', icon: 'calendar', frases: agenda() }] : []),
    ...(tem('nucleo') ? [{ id: 'saude', label: 'Saúde e hábitos', icon: 'drop', frases: saude() }] : []),
    { id: 'notas', label: tem('diario') && tem('arquivo') ? 'Notas, Diário e listas' : tem('arquivo') ? 'Notas e listas' : tem('diario') ? 'Notas e Diário' : 'Notas', icon: 'note', frases: notas() },
  ];
}

/** As frases do treino: um gasto, um compromisso e a água; faltando módulo, entram nota e Diário no lugar. */
export function frasesDoTreino(grupos: GrupoVoz[]): FraseVoz[] {
  const todas = grupos.flatMap((g) => g.frases);
  return ['gasto', 'compromisso', 'agua', 'nota', 'diario'].flatMap((id) => todas.find((f) => f.id === id) ?? []).slice(0, 3);
}
/** O assunto da frase, no alto do treino ("1 de 3 · Um gasto"). */
export const assunto = (f: FraseVoz): string => {
  const s = ERA[f.espera];
  return s[0].toUpperCase() + s.slice(1);
};
