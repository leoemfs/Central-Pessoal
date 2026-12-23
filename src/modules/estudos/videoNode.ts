import { Node } from '@tiptap/react';
import { webUrl } from '../../links';
import { appName, parseVideoLink } from '../../videoLink';

/**
 * M70: card de vídeo dentro do editor (Notebook, Notas e Diário).
 * Um bloco só (não edita por dentro), com o link e o título. Tocar abre no YouTube/YT Music.
 * No texto simples (`content`) fica o link (ver `docToPlain`).
 */
export const VideoCardNode = Node.create({
  name: 'videoCard',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: false,
  addAttributes() {
    return {
      url: { default: '', parseHTML: (el) => el.getAttribute('data-video-card') ?? '' },
      title: { default: '', parseHTML: (el) => el.getAttribute('data-title') ?? '' },
    };
  },
  parseHTML() {
    return [{ tag: 'div[data-video-card]' }];
  },
  renderHTML({ node }) {
    return ['div', { 'data-video-card': node.attrs.url, 'data-title': node.attrs.title }];
  },
  addNodeView() {
    return ({ node }) => {
      const v = parseVideoLink(node.attrs.url as string);
      const title = (node.attrs.title as string) || (v?.kind === 'playlist' ? 'Playlist' : 'Vídeo');
      const dom = document.createElement('div');
      dom.className = 'ed-vcard vc vc-compact';
      dom.contentEditable = 'false';
      const a = document.createElement('a');
      a.className = 'vc-row';
      const to = v?.url ?? webUrl(node.attrs.url);
      if (to) a.href = to;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      const thumb = document.createElement('span');
      thumb.className = `vc-thumb${v?.kind === 'playlist' ? ' square' : ''}`;
      thumb.setAttribute('aria-hidden', 'true');
      const music = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';
      if (v?.thumb) {
        const img = document.createElement('img');
        img.src = v.thumb;
        img.alt = '';
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        img.onerror = () => (thumb.innerHTML = music);
        thumb.append(img);
      } else thumb.innerHTML = music;
      const text = document.createElement('span');
      text.className = 'vc-text';
      const b = document.createElement('b');
      b.textContent = title;
      const small = document.createElement('small');
      small.textContent = v ? `${appName(v)} · ${v.kind === 'playlist' ? 'Playlist' : 'Vídeo'}` : (node.attrs.url as string);
      text.append(b, small);
      a.append(thumb, text);
      // Abre na hora (dentro do editor o navegador às vezes não segue o link sozinho).
      a.addEventListener('click', (ev) => {
        ev.preventDefault();
        if (to) window.open(to, '_blank', 'noopener');
      });
      dom.append(a);
      return { dom };
    };
  },
});
