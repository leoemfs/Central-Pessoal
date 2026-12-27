/**
 * M56.3: transcrever uma nota em áudio, só no computador. Regras puras; quem ouve o áudio é `transcreverAudio.ts`.
 */
import { docFor, plainToDoc } from './richText.ts';
import type { Note } from './types.ts';

/** O que o navegador conta sobre si (`navigator.userAgentData`, do Chrome e do Edge). */
export interface Navegador {
  mobile: boolean;
  platform: string;
  brands: { brand: string; version: string }[];
}
/** A partir desta versão o reconhecimento aceita um áudio pronto. Antes dela, ele abriria o microfone. */
export const VERSAO_MINIMA = 135;

/** Chrome ou Edge atualizados no computador. No Android (celular ou tablet) o navegador só ouve o microfone. */
export function podeTranscrever(n: Navegador | undefined): boolean {
  if (!n || n.mobile || /android/i.test(n.platform)) return false;
  return n.brands.some((b) => /^(Google Chrome|Microsoft Edge)$/.test(b.brand) && Number.parseInt(b.version, 10) >= VERSAO_MINIMA);
}

/** Junta os trechos reconhecidos, em ordem. (Diferente de `juntarFala`: aqui nenhum trecho repete o anterior.) */
export const juntarTrechos = (partes: string[]): string => partes.map((p) => p.trim().replace(/\s+/g, ' ')).filter(Boolean).join(' ');

/** O texto da transcrição no fim da nota, sem mexer no que já está escrito. Nas caixinhas, cada linha vira um item. */
export function comTranscricao(n: Pick<Note, 'content' | 'doc' | 'checklist'>, texto: string): Pick<Note, 'content' | 'doc'> {
  const novo = texto.trim();
  const antes = n.content.replace(/\s+$/, '');
  if (n.checklist) {
    const itens = novo.split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
    return { content: antes ? `${antes}\n${itens}` : itens, doc: n.doc };
  }
  if (!antes) return { content: novo, doc: plainToDoc(novo) };
  const doc = docFor(n.content, n.doc);
  // Tira as linhas vazias do fim, para ficar só uma entre o texto de antes e o novo.
  const blocos = [...(doc.content ?? [])];
  while (blocos.length && blocos[blocos.length - 1].type === 'paragraph' && !blocos[blocos.length - 1].content?.length) blocos.pop();
  return { content: `${antes}\n\n${novo}`, doc: { ...doc, content: [...blocos, { type: 'paragraph' }, ...(plainToDoc(novo).content ?? [])] } };
}
