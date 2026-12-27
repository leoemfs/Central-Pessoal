/**
 * M56.3: comandos das Rotinas e das práticas ("começar meditação", "pular o bloco de estudos", "atrasar tudo 30 minutos").
 * Vem antes de `falar.ts` e só responde ao que hoje viraria nota: as outras frases seguem como eram.
 * Regras puras: abrir não salva nada; marcar e atrasar passam pelo cartão antes de `aplicarRotina`.
 */
import { lerNumero, qualTipo } from './falar.ts';
import { BREATH, GUIDED, LINK_OPTIONS, STRETCH, WORKOUTS } from './practices.ts';
import { blockAction, blocksFor, currentBlock, fromMin, isExtraPiece, isFreeBlock, markBlock, markOf, pushRest, pushTargets, toMin, type DayBlock } from './rotinas.ts';
import { semAcento } from './textoLivre.ts';
import type { AppData, BlockMark } from './types.ts';
import { YOGA } from './yoga.ts';

export type ComandoRotina =
  /** Abre a prática ou a ferramenta do bloco. `to` vazio: o bloco não tem nada ligado. */
  | { acao: 'abrir'; label: string; to: string }
  /** `ja`: o bloco já tinha esta ou outra marca (na tela também é preciso desfazer antes de trocar). */
  | { acao: 'marcar'; block: DayBlock; mark: BlockMark; ja: BlockMark | undefined }
  | { acao: 'atrasar'; minutes: number; blocks: { name: string; de: string; para: string }[] }
  /** Era um comando de rotina, mas não há o que fazer: a frase vira nota, com o motivo no cartão. */
  | { acao: 'nada'; aviso: string };

/** O máximo que "atrasar tudo" aceita, em minutos. */
export const MAX_ATRASO = 180;

// ---------- Palavras ----------

const SOLTAS = new Set(['a', 'o', 'as', 'os', 'e', 'de', 'do', 'da', 'dos', 'das', 'no', 'na', 'nos', 'nas', 'em', 'com', 'para', 'pra', 'um', 'uma', 'meu', 'minha', 'meus', 'minhas']);
/** Palavras que importam num nome, sem acento e sem o plural ("Pescoço e ombros" → pescoco, ombro). */
const palavras = (s: string): string[] =>
  semAcento(s).split(/[^a-z0-9]+/).filter((w) => w && !SOLTAS.has(w)).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w));
const ARTIGOS = /^(?:(?:o|a|os|as|um|uma|meu|minha|meus|minhas)\s+)+/;

// ---------- Práticas ----------

const PRATICAS: { type: string; re: RegExp; itens: Record<string, { title: string }> }[] = [
  { type: 'meditacao', re: /^(?:meditacao|meditar)\b/, itens: GUIDED },
  { type: 'respiracao', re: /^(?:(?:exercicios?\s+de\s+)?respiracao|respirar)\b/, itens: BREATH },
  { type: 'alongamento', re: /^(?:alongamentos?|(?:me\s+)?alongar)\b/, itens: STRETCH },
  { type: 'yoga', re: /^(?:yoga|ioga)\b/, itens: YOGA },
  { type: 'treino', re: /^(?:treinos?|treinar)\b/, itens: WORKOUTS },
  { type: 'caminhada', re: /^(?:caminhada|caminhar|corrida|correr)\b/, itens: {} },
  { type: 'gratidao', re: /^(?:(?:tres|3)\s+coisas\s+boas|gratidao)\b/, itens: {} },
];
const nomeDaPratica = (type: string) => LINK_OPTIONS.find((o) => o.value === type)?.label ?? '';

/** "alongamento da lombar" → alongamento:lombar. null = não é uma prática do app. `t` já sem acento. */
function lerPratica(t: string): { link: string; label: string } | null {
  for (const { type, re, itens } of PRATICAS) {
    const m = re.exec(t);
    if (!m) continue;
    const resto = t.slice(m[0].length).trim();
    if (!resto) return { link: type, label: nomeDaPratica(type) };
    // "treino a": aqui o "a" é o nome da ficha, não um artigo.
    const letra = Object.keys(itens).find((k) => k.toLowerCase() === resto);
    const ditas = palavras(resto);
    const id = letra ?? (ditas.length ? Object.keys(itens).find((k) => {
      const nome = [...palavras(itens[k].title), ...palavras(k)];
      return ditas.every((w) => nome.includes(w));
    }) : undefined);
    return id ? { link: `${type}:${id}`, label: `${nomeDaPratica(type)} · ${itens[id].title}` } : null;
  }
  return null;
}

const VONTADE = '(?:(?:eu\\s+)?(?:quero|vou|vamos|bora|hora\\s+de)\\s+)?';
const COMECAR = new RegExp(`^${VONTADE}(?:comecar|comeca|comece|iniciar|inicia|inicie|abrir|abre|abra|fazer|faz|praticar)\\s+(.+)$`);
/** Sem "começar": só quando a prática já é um verbo ("meditar", "vou treinar"). */
const VERBO = new RegExp(`^${VONTADE}((?:meditar|respirar|(?:me\\s+)?alongar|treinar|caminhar|correr)\\b.*)$`);

// ---------- Blocos ----------

const PULAR = new RegExp(`^${VONTADE}(?:pular|pula|pule|pulei)\\s+(.+)$`);
const TERMINEI = /^(?:eu\s+)?(?:ja\s+)?(?:terminei|acabei|fiz|conclui|completei|finalizei)\s+(?:de\s+)?(.+)$/;
const FEITO = /^(.+?)\s+(?:(?:ja\s+)?(?:feit|concluid|terminad)[oa]|(pulad[oa]))$/;
const ESTE = /^(?:(?:o\s+)?(?:este|esse|nesse|neste)\s+bloco|(?:o\s+)?bloco\s+(?:atual|de\s+agora))$/;
const BLOCO = /^bloco\s+(?:d[aeo]s?\s+)?(?:(?:o|a|os|as|meu|minha)\s+)?/;

const NAO_ACHEI = 'Não achei esse bloco na rotina de hoje, então virou nota.';

/** O quanto o que foi dito combina com o bloco: 3 = o nome inteiro, 2 = parte dele, 1 = o que está ligado a ele. */
function combina(d: AppData, b: DayBlock, dito: string, ditas: string[]): number {
  const nome = palavras(b.name);
  if (nome.join(' ') === ditas.join(' ')) return 3;
  if (ditas.every((w) => nome.includes(w))) return 2;
  const [kind, type, sub] = b.link.split(':');
  if (kind === 'pratica') {
    const p = lerPratica(dito)?.link.split(':');
    return p && p[0] === type && (!p[1] || !sub || p[1] === sub) ? 1 : 0;
  }
  if (kind === 'estudos') return /^(?:estudo|estudar)$/.test(ditas.join(' ')) ? 1 : 0;
  if (kind === 'habito') {
    const h = d.habits.find((x) => x.id === type);
    return h && ditas.every((w) => palavras(h.name).includes(w)) ? 1 : 0;
  }
  return 0;
}

/** O bloco de hoje com aquele nome. Com mais de um: o que ainda não foi marcado, depois o de agora, depois o mais perto. */
function acharBloco(d: AppData, dito: string, hoje: string, agora: number, serve: (b: DayBlock) => boolean): DayBlock | null {
  const ditas = palavras(dito);
  if (!ditas.length) return null;
  const todos = blocksFor(d.rotinas, hoje).filter((b) => !isExtraPiece(b.id) && serve(b));
  const atual = currentBlock(todos, agora)?.id;
  const longe = (b: DayBlock) => (b.id === atual ? -1 : Math.abs(toMin(b.start) - agora));
  const marcado = (b: DayBlock) => (markOf(d.rotinas, hoje, b.id) ? 1 : 0);
  return (
    todos
      .map((b) => ({ b, n: combina(d, b, dito, ditas) }))
      .filter((x) => x.n > 0)
      .sort((x, y) => y.n - x.n || marcado(x.b) - marcado(y.b) || longe(x.b) - longe(y.b))[0]?.b ?? null
  );
}

// ---------- Atrasar tudo ----------

const ATRASAR = new RegExp(
  `^${VONTADE}(?:atrasar|atrasa|atrase|empurrar|empurra|empurre|adiar|adia|adie)\\s+` +
    '(?:tudo|(?:toda\\s+)?(?:a\\s+)?(?:minha\\s+)?rotina|(?:o\\s+)?(?:meu\\s+)?dia|(?:todos\\s+)?os\\s+(?:meus\\s+)?blocos|o\\s+resto(?:\\s+do\\s+dia)?)' +
    '(?:\\s+(?:de\\s+)?hoje)?(?:\\s+(?:em|por|uns|umas))*(?:\\s+(.+))?$',
);
/** "30 minutos", "meia hora", "1h30", "uma hora e quinze" → minutos; 0 = não é uma duração. */
function lerDuracao(t: string): number {
  if (/^meia\s+hora$/.test(t)) return 30;
  const h = /^(\w+?)\s*h(?:oras?)?(?:\s*(?:e\s+)?(\S.*?))?(?:\s*min(?:utos?)?)?$/.exec(t);
  if (h) {
    const horas = lerNumero(h[1]);
    const resto = !h[2] ? 0 : h[2] === 'meia' ? 30 : lerNumero(h[2]);
    return horas && (!h[2] || resto) ? Math.round(horas * 60 + resto) : 0;
  }
  const m = /^(.+?)\s*min(?:utos?|utinhos)?$/.exec(t);
  return m ? Math.round(lerNumero(m[1])) || 0 : 0;
}

// ---------- A frase ----------

/** O comando de rotina ou de prática da frase; null = não é um (segue para `entender`). `agora`: minutos desde 0h. */
export function ouvirRotina(d: AppData, bruta: string, hoje: string, agora: number): ComandoRotina | null {
  const frase = bruta.normalize('NFC').trim().replace(/\s+/g, ' ').replace(/[.!?…]+$/, '');
  const t = semAcento(frase);

  const atraso = ATRASAR.exec(t);
  if (atraso) {
    const minutes = atraso[1] ? lerDuracao(atraso[1]) : 0;
    if (atraso[1] && !minutes) return null; // "adiar tudo para amanhã" é outra coisa
    const blocks = pushTargets(d.rotinas, hoje, agora).map((b) => ({ name: b.name, de: b.start, para: fromMin(toMin(b.start) + minutes) }));
    return blocks.length ? { acao: 'atrasar', minutes, blocks } : { acao: 'nada', aviso: 'Não há bloco com hora marcada para atrasar hoje, então virou nota.' };
  }

  const semAgora = t.replace(/\s+agora$/, '');
  const comeca = COMECAR.exec(semAgora)?.[1].replace(ARTIGOS, '');
  const bloco = comeca && (ESTE.test(comeca) || BLOCO.test(comeca)) ? comeca : null;
  const pratica = bloco ? null : lerPratica(comeca ?? VERBO.exec(semAgora)?.[1] ?? '');
  if (pratica) return viraNota(d, semAgora, hoje) ? { acao: 'abrir', label: pratica.label, to: `nucleo/pratica/${encodeURIComponent(pratica.link)}` } : null;

  const semHoje = t.replace(/\s+(?:(?:de|por)\s+)?(?:hoje|agora)$/, (x, i: number) => (/\bbloco$/.test(t.slice(0, i)) ? x : ''));
  const pular = PULAR.exec(semHoje)?.[1];
  const depois = FEITO.exec(semHoje);
  const alvo = (bloco ?? pular ?? TERMINEI.exec(semHoje)?.[1] ?? depois?.[1])?.replace(ARTIGOS, '');
  if (!alvo || !viraNota(d, semHoje, hoje)) return null;
  const pulou = Boolean(!bloco && (pular || depois?.[2]));

  let b: DayBlock | null;
  if (ESTE.test(alvo)) {
    b = currentBlock(blocksFor(d.rotinas, hoje), agora) ?? null;
    if (!b) return { acao: 'nada', aviso: 'Nenhum bloco está acontecendo agora, então virou nota.' };
    // Tempo livre nunca é falha: na tela também não dá para pular.
    if (pulou && isFreeBlock(b)) return { acao: 'nada', aviso: 'Agora é tempo livre: não há o que pular. Virou nota.' };
  } else {
    const nome = alvo.replace(BLOCO, '');
    b = acharBloco(d, nome, hoje, agora, (x) => !pulou || !isFreeBlock(x));
    // Só avisa quando a pessoa disse "bloco": "terminei o livro" é uma nota comum.
    if (!b) return nome !== alvo && palavras(nome).length ? { acao: 'nada', aviso: NAO_ACHEI } : null;
  }
  if (bloco) return { acao: 'abrir', label: b.name, to: blockAction(b).to };
  return { acao: 'marcar', block: b, mark: pulou ? 'pulei' : 'feito', ja: markOf(d.rotinas, hoje, b.id) };
}

/** Só o que antes virava nota: despesa, tarefa, compromisso e os outros continuam na frente. */
const viraNota = (d: AppData, t: string, hoje: string) => qualTipo(t, hoje, d) === 'nota';

/** Por que ainda não dá para salvar direto do cartão; null = pronto. */
export function faltaRotina(c: ComandoRotina): string | null {
  if (c.acao === 'marcar' && c.ja) return `Este bloco já está como ${c.ja === 'feito' ? 'Feito' : 'Pulei'} hoje. Para mudar, toque em Desfazer nele, em Rotinas.`;
  if (c.acao === 'atrasar' && !c.minutes) return 'Falta dizer quanto. Exemplo: "atrasar tudo 30 minutos".';
  if (c.acao === 'atrasar' && c.minutes > MAX_ATRASO) return 'Dá para atrasar até 3 horas.';
  return null;
}

/** Marca o bloco ou empurra os que faltam (as mesmas regras de Rotinas). Só chamar com `faltaRotina() === null`. */
export function aplicarRotina(c: ComandoRotina, hoje: string, agora: number): { fn: (d: AppData) => AppData; undo: (antes: AppData) => (d: AppData) => AppData } {
  if (c.acao === 'marcar') return { fn: markBlock(hoje, c.block, c.mark), undo: () => markBlock(hoje, c.block, undefined) };
  if (c.acao === 'atrasar')
    return {
      fn: pushRest(hoje, c.minutes, agora),
      // Volta aos horários de antes, sem perder um ajuste que o dia já tinha.
      undo: (antes) => (d) => {
        const moves = { ...d.rotinas.moves };
        if (antes.rotinas.moves[hoje]) moves[hoje] = antes.rotinas.moves[hoje];
        else delete moves[hoje];
        return { ...d, rotinas: { ...d.rotinas, moves } };
      },
    };
  return { fn: (d) => d, undo: () => (d) => d };
}
