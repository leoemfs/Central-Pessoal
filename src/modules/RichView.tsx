import type { ReactNode } from 'react';
import { webUrl } from '../links';
import type { RichNode } from '../types';

/**
 * E82: mostra (só leitura) um texto com formatação, sem carregar o editor.
 * Cobre o que a barra de Notas e do Diário cria: negrito, itálico, realce, sublinhado, listas, caixinhas, títulos e citação.
 * Mostra também o texto do projeto de um curso (que pode trazer bloco de código).
 */
function marks(text: ReactNode, list: RichNode['marks'], key: number): ReactNode {
  let out = text;
  for (const m of list ?? []) {
    if (m.type === 'bold') out = <strong>{out}</strong>;
    else if (m.type === 'italic') out = <em>{out}</em>;
    else if (m.type === 'highlight') out = <mark>{out}</mark>;
    else if (m.type === 'underline') out = <u>{out}</u>;
    else if (m.type === 'strike') out = <s>{out}</s>;
    else if (m.type === 'code') out = <code>{out}</code>;
    else if (m.type === 'textStyle' && typeof m.attrs?.color === 'string') out = <span style={{ color: m.attrs.color }}>{out}</span>;
    else if (m.type === 'link' && webUrl(m.attrs?.href)) out = <a href={webUrl(m.attrs?.href)!} target="_blank" rel="noopener noreferrer">{out}</a>;
  }
  return <span key={key}>{out}</span>;
}

function node(n: RichNode, key: number): ReactNode {
  const kids = (n.content ?? []).map(node);
  switch (n.type) {
    case 'text':
      return marks(n.text ?? '', n.marks, key);
    case 'hardBreak':
      return <br key={key} />;
    case 'paragraph':
      return <p key={key}>{kids.length ? kids : <br />}</p>;
    case 'heading': {
      const H = n.attrs?.level === 1 ? 'h3' : 'h4';
      return <H key={key}>{kids}</H>;
    }
    case 'bulletList':
      return <ul key={key}>{kids}</ul>;
    case 'orderedList':
      return <ol key={key}>{kids}</ol>;
    case 'listItem':
      return <li key={key}>{kids}</li>;
    case 'taskList':
      return <ul key={key} className="rv-tasks">{kids}</ul>;
    case 'taskItem':
      return (
        <li key={key} className={n.attrs?.checked ? 'done' : undefined}>
          <span aria-hidden="true">{n.attrs?.checked ? '☑' : '☐'}</span> <div>{kids}</div>
        </li>
      );
    case 'blockquote':
      return <blockquote key={key}>{kids}</blockquote>;
    case 'codeBlock':
      return (
        <pre key={key}>
          <code>{kids}</code>
        </pre>
      );
    case 'horizontalRule':
      return <hr key={key} />;
    default:
      return <div key={key}>{kids}</div>;
  }
}

export function RichView({ doc, className = '' }: { doc: RichNode; className?: string }) {
  return <div className={`rich-view ${className}`}>{(doc.content ?? []).map(node)}</div>;
}
