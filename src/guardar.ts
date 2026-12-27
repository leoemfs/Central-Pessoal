/**
 * M81: Compartilhar do celular › MyKhaos pergunta onde guardar (Nota · Tarefa · Lista · Filme ou série).
 * Regras puras: ler o que chegou, escolher o destino mais provável e guardar, com o desfazer.
 */
import { linkName, readShared, type Shared } from './assistir.ts';
import { entender, qualTipo, salvarVoz } from './falar.ts';
import { kindOf } from './lists.ts';
import { quickListOptions } from './listWidgets.ts';
import { newNote } from './notas.ts';
import { lerTexto, semAcento } from './textoLivre.ts';
import type { AppData } from './types.ts';
import { uid } from './utils.ts';

export type Destino = 'nota' | 'tarefa' | 'lista' | 'filme';

export interface Compartilhado {
  title: string;
  /** O texto, sem o link e sem repetir o título. */
  text: string;
  link: string;
  /** O que o formulário de filme usa (M34). */
  film: Shared;
}

const cut = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);
const MARCA = /^\s*(?:[-*•▪◦‣–]|\[[ xX]?\]|[☐☑✅✔]|\d{1,2}[.)])\s+/;
const temLink = (s: string) => /https?:\/\/\S+/i.test(s);

/** `null`: não chegou nada útil. */
export function lerCompartilhado(search: string): Compartilhado | null {
  const film = readShared(search);
  if (!film) return null;
  const q = new URLSearchParams(search);
  const title = (q.get('titulo') ?? '').trim().replace(/\s+/g, ' ');
  const bruto = (q.get('texto') ?? '')
    .replace(/https?:\/\/[^\s<>"]+/gi, (u) => (film.link && (film.link === u || film.link.startsWith(u.replace(/[).,;!?]+$/, ''))) ? '' : u))
    .split(/\r?\n/)
    .map((l) => l.trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  // Lista copiada de outro app: sem os "-" e "[ ]" da frente de cada linha.
  const text = bruto.includes('\n') ? bruto.split('\n').map((l) => l.replace(MARCA, '')).join('\n') : bruto;
  const t = temLink(title) ? '' : title;
  return { title: t, text: semAcento(text) === semAcento(t) ? '' : text, link: film.link, film };
}

/** Como chamar o que chegou: o título, senão a primeira linha do texto, senão o site. */
export const nomeDe = (c: Compartilhado): string => cut(c.title || c.text.split('\n').find((l) => l.trim()) || (c.link ? `Link de ${linkName(c.link)}` : ''), 120);

const FILME = /\b(?:trailer|teaser|filme|filmes|temporada|episodio)\b/;
const SITE_FILME = /(?:^|\.)(?:netflix|primevideo|disneyplus|max|hbomax|globoplay|imdb|letterboxd|justwatch|adorocinema|themoviedb)\./;

/** Itens para a lista: um por linha; numa linha só, separados por vírgula ou "e" (como na voz). */
export function itensDe(d: AppData, c: Compartilhado, hoje: string): string[] {
  const linhas = c.text.split('\n').map((l) => l.trim()).filter((l) => l && !temLink(l));
  if (linhas.length > 1) return linhas.slice(0, 80).map((l) => cut(l, 120));
  if (c.link) return [nomeDe(c)];
  const e = entender(d, linhas[0] ?? c.title, hoje, 'compras');
  return e.tipo === 'compras' ? e.items : [];
}

/** O site de onde veio, para lembrar a última escolha. Sem link: ''. */
export const siteDe = (c: Compartilhado): string => (c.link ? linkName(c.link) : '');

/** Já vem marcado: o da última vez neste site; senão, pelo que está escrito; na dúvida, Nota. */
export function destinoProvavel(d: AppData, c: Compartilhado, hoje: string, lembrado: Record<string, Destino> = {}): Destino {
  const site = siteDe(c);
  if (site && lembrado[site]) return lembrado[site];
  if (FILME.test(semAcento(`${c.title} ${c.text}`)) || SITE_FILME.test(`.${site}`)) return 'filme';
  // Instagram e TikTok não mandam o título: até a primeira escolha, seguem como eram (M34).
  if (site === 'Instagram' || site === 'TikTok') return 'filme';
  if (c.link) return 'nota';
  const linhas = c.text.split('\n').filter((l) => l.trim());
  if (linhas.length >= 3 && linhas.every((l) => l.length <= 40)) return 'lista';
  if (linhas.length > 1) return 'nota';
  const t = qualTipo(linhas[0] ?? c.title, hoje, d);
  return t === 'compras' ? 'lista' : t === 'tarefa' || t === 'compromisso' ? 'tarefa' : 'nota';
}

/** As listas que podem receber (a última usada primeiro); filmes têm o próprio destino. */
export const listasPara = (d: AppData) => quickListOptions(d).filter((o) => kindOf(d, o.list) !== 'assistir');

/** Guarda em Nota, Tarefa ou Lista. `junto`: o que a pessoa escreveu na folha. (Filme vai pelo formulário dele.) */
export function guardar(d: AppData, c: Compartilhado, destino: Exclude<Destino, 'filme'>, junto: string, listId: string | null, hoje: string, now: string, novoId: () => string = uid): { data: AppData; undo: (x: AppData) => AppData } {
  const extra = junto.trim();
  const corpo = (...partes: string[]) => partes.map((p) => p.trim()).filter(Boolean).join('\n\n');
  if (destino === 'nota') {
    const id = novoId();
    const note = newNote(id, 'nota', now, { title: cut(c.title, 120), content: corpo(extra, c.text, c.link) });
    return { data: { ...d, notes: [note, ...d.notes] }, undo: (x) => ({ ...x, notes: x.notes.filter((n) => n.id !== id) }) };
  }
  if (destino === 'tarefa') {
    const id = novoId();
    const nome = nomeDe(c);
    // "Ver isso sexta": o que foi escrito junto dá o nome e o prazo; o que chegou vai para as observações.
    const lido = lerTexto(extra || (c.link ? '' : nome), hoje);
    const title = lido.title.trim() ? (lido.time ? `${lido.title} (${lido.time})` : lido.title) : nome;
    const texto = semAcento(c.text) === semAcento(title) ? '' : c.text;
    const notes = corpo(title === c.title ? '' : c.title, texto, c.link);
    const task = { id, title, notes, due: lido.date ?? (lido.time ? hoje : null), priority: 'media' as const, tag: '', done: false, createdAt: now, doneAt: null, remind: false };
    return { data: { ...d, tasks: [...d.tasks, task] }, undo: (x) => ({ ...x, tasks: x.tasks.filter((t) => t.id !== id) }) };
  }
  const items = [...itensDe(d, c, hoje), ...(extra ? [extra] : [])];
  const list = d.lists.find((l) => l.id === listId);
  return salvarVoz(d, { tipo: 'compras', items, listId: list?.id ?? null, listName: list?.name ?? 'Mercado' }, hoje, now, novoId);
}
