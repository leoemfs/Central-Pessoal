// Roda dentro da página: mede a camada de cima (janela, menu ou a tela) e devolve o que está errado.
// Também lista o que dá para tocar e resume a tela (para o robô saber se já esteve nela).
(() => {
  const vis = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0;
  const LAYERS = '.sheet, .fullscreen, .page-menu, .voz, .mj-wins, .pin-lock, .jn-dialog-shade, .ed-menu, [role="dialog"]';
  const layer = () => {
    const all = [...document.querySelectorAll(LAYERS)].filter(vis).filter((e) => !e.closest('main.main .coach'));
    const tops = all.filter((e) => !all.some((o) => o !== e && o.contains(e) && o.matches('.sheet, .fullscreen')) || e.matches('.page-menu, .ed-menu'));
    return tops.at(-1) ?? null;
  };
  const cls = (el) => (typeof el.className === 'string' ? el.className : el.getAttribute?.('class') ?? '').split(/\s+/).filter((c) => c && !/^(active|on|open|done|sel|selected|current|anim|out|in)$/.test(c)).slice(0, 3).join('.');
  const name = (el) => { const p = []; let e = el; for (let i = 0; e && e !== document.body && i < 3; i++, e = e.parentElement) { const c = cls(e); p.unshift(e.tagName.toLowerCase() + (c ? '.' + c : '')); } return p.join(' > '); };
  const txt = (el) => (el.getAttribute?.('aria-label') || el.innerText || el.value || el.placeholder || '').replace(/\s+/g, ' ').trim().slice(0, 70);
  const cs = (el) => getComputedStyle(el);
  const rolaX = (el) => { const s = cs(el); return /auto|scroll/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 1; };
  const rolaY = (el) => { const s = cs(el); return /auto|scroll/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1; };
  const solto = (el, até) => { for (let e = el; e && e !== até; e = e.parentElement) if (/absolute|fixed|sticky/.test(cs(e).position)) return e; return null; };
  /** Folhas com texto próprio e as linhas dele. */
  const leaves = (root) => {
    const out = []; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const n = w.currentNode; const t = n.textContent.trim(); const el = n.parentElement;
      if (!t || !el || /^(SCRIPT|STYLE|OPTION|TITLE)$/.test(el.tagName) || el.closest('svg, .sr-only') || !vis(el)) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      const rects = [...r.getClientRects()].filter((x) => x.width > 0.5 && x.height > 0.5);
      if (rects.length) out.push({ el, t, rects });
    }
    return out;
  };

  /** Só a parte da linha que aparece (tira o que as caixas em volta escondem). */
  const aparece = (el, rects) => {
    let l = -Infinity, r = Infinity, t = -Infinity, b = Infinity;
    for (let a = el; a && a !== document.body; a = a.parentElement) { const s = cs(a); if (s.overflowX !== 'visible' || s.overflowY !== 'visible') { const q = a.getBoundingClientRect(); l = Math.max(l, q.left); r = Math.min(r, q.right); t = Math.max(t, q.top); b = Math.min(b, q.bottom); } if (s.position === 'fixed') break; }
    return rects.map((q) => ({ left: Math.max(q.left, l), right: Math.min(q.right, r), top: Math.max(q.top, t), bottom: Math.min(q.bottom, b) })).map((q) => ({ ...q, height: q.bottom - q.top })).filter((q) => q.right - q.left > 1 && q.height > 1);
  };

  window.__medir = (opt = {}) => {
    const vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const top = layer(); const root = top ?? document.body;
    const out = []; const seen = new Set();
    const add = (tipo, el, px, extra = '') => { const k = tipo + '|' + name(el); if (seen.has(k)) { const o = out.find((x) => x.k === k); o.n++; if (px > o.px) { o.px = Math.round(px); o.t = extra || txt(el); } return; } seen.add(k); const r = el.getBoundingClientRect(); out.push({ k, tipo, sel: name(el), t: extra || txt(el), px: Math.round(px), n: 1, box: [r.left, r.top, r.width, r.height].map(Math.round) }); };
    const de = document.scrollingElement;
    if (de.scrollWidth > vw + 1) add('tela rola para o lado', de, de.scrollWidth - vw);
    if (top) {
      const r = top.getBoundingClientRect();
      if (r.bottom > vh + 1 || r.top < -1 || r.right > vw + 1 || r.left < -1) add('janela passa da tela', top, Math.max(r.bottom - vh, -r.top, r.right - vw, -r.left));
      for (const b of top.querySelectorAll('.sheet-body, .page-menu-in, .pr-body, .sheet-cols')) if (/auto|scroll|hidden/.test(cs(b).overflowX) && b.scrollWidth > b.clientWidth + 1 && !b.matches('.hscroll')) add('janela rola para o lado', b, b.scrollWidth - b.clientWidth);
    }
    const folhas = leaves(root);
    const partes = [...folhas.map((f) => ({ el: f.el, rects: f.rects, texto: true })), ...[...root.querySelectorAll('button, input, textarea, img, svg, canvas, a')].filter(vis).map((el) => ({ el, rects: [el.getBoundingClientRect()], texto: false }))];
    for (const { el, rects, texto } of partes) {
      if (el.tagName !== 'BUTTON' && el.closest('svg') && el.closest('svg') !== el) continue;
      const l = Math.min(...rects.map((r) => r.left)), rr = Math.max(...rects.map((r) => r.right));
      let corte = null, dir = Infinity, esq = -Infinity, scroll = false;
      for (let a = el; a && a !== document.body; a = a.parentElement) {
        const s = cs(a); if (rolaX(a)) { scroll = true; break; }
        if (s.overflowX !== 'visible' && a !== document.documentElement) { const b = a.getBoundingClientRect(); if (b.right < dir) { dir = b.right; corte = a; } if (b.left > esq) { esq = b.left; if (l < b.left - 2) corte = a; } }
        if (s.position === 'fixed') break;
      }
      if (scroll) continue;
      const passa = Math.max(rr - dir, esq - l);
      if (corte && passa > 2 && l < dir && rr > esq) {
        let ret = false; for (let a = el; a && a !== corte.parentElement; a = a.parentElement) if (cs(a).textOverflow === 'ellipsis' || cs(a).webkitLineClamp !== 'none') ret = true;
        if (!ret) add(texto ? 'texto cortado no lado' : 'peça cortada no lado', el, passa);
      } else if ((rr > vw + 1 || l < -1) && rr > 0 && l < vw && (!corte || dir > vw)) add('passa da borda da tela', el, Math.max(rr - vw, -l));
    }
    // botão, campo ou imagem cortado em cima ou embaixo por uma caixa que não rola
    for (const el of root.querySelectorAll('button, a.btn, input, textarea')) {
      if (!vis(el)) continue; const r = el.getBoundingClientRect();
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const s = cs(a); if (rolaY(a) || rolaX(a)) break;
        if (/hidden|clip/.test(s.overflowY)) { const b = a.getBoundingClientRect(); const f = Math.max(r.bottom - b.bottom, b.top - r.top); if (f > 2) { add('peça cortada na altura', el, f); break; } }
        if (s.position === 'fixed') break;
      }
    }
    for (const { el, t, rects } of folhas) {
      // reticências
      let ret = null; for (let a = el; a && a !== root.parentElement; a = a.parentElement) { const s = cs(a); if (s.textOverflow === 'ellipsis' && s.overflowX !== 'visible') { ret = a; break; } if (s.display !== 'inline' && s.webkitLineClamp === 'none' && a !== el) break; }
      if (ret && ret.scrollWidth > ret.clientWidth + 1) { const parte = ret.clientWidth / ret.scrollWidth; add(parte < 0.45 || ret.clientWidth < 70 ? 'reticências: quase nada à vista' : 'reticências', ret, ret.scrollWidth - ret.clientWidth, `${Math.round(parte * 100)}% à vista: ${t.slice(0, 60)}`); }
      // linha cortada na altura
      for (let a = el; a && a !== root.parentElement && a !== document.body; a = a.parentElement) {
        const s = cs(a); if (rolaY(a)) break;
        // com número certo de linhas (line-clamp), só conta a linha que aparece pela metade
        if (s.webkitLineClamp !== 'none') { const b = a.getBoundingClientRect(); const c = rects.find((r) => { const h = r.bottom - r.top, some = r.bottom - b.bottom; return some > h * 0.28 && some < h * 0.8; }); if (c) add('texto cortado na altura', el, c.bottom - b.bottom); break; }
        if (/hidden|clip/.test(s.overflowY)) { const b = a.getBoundingClientRect(); const c = rects.find((r) => (r.top < b.bottom - 1 && r.bottom > b.bottom + 4) || (r.top < b.top - 4 && r.bottom > b.top + 1)); if (c) add('texto cortado na altura', el, Math.max(c.bottom - b.bottom, b.top - c.top)); }
        if (s.position === 'fixed') break;
      }
      // estoura a caixa (cartão, botão ou ficha) onde está
      for (let a = el; a && a !== root && a !== document.body; a = a.parentElement) {
        const s = cs(a); if (rolaX(a) || rolaY(a) || s.overflowX !== 'visible' || s.overflowY !== 'visible') break;
        const caixa = (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && !/, 0\)$/.test(s.backgroundColor)) || parseFloat(s.borderTopWidth) + parseFloat(s.borderLeftWidth) > 1 || s.backgroundImage !== 'none';
        if (!caixa || s.display === 'inline') continue;
        const b = a.getBoundingClientRect(); const f = Math.max(...rects.map((r) => Math.max(r.right - b.right, b.left - r.left, r.bottom - b.bottom - 3, b.top - r.top - 3)));
        if (f > 2 && !solto(el, a)) add('texto passa da caixa', el, f, `${t.slice(0, 50)} (caixa ${cls(a)})`);
        break;
      }
      // valor em dinheiro ou palavra partida em duas linhas
      if (rects.length > 1) {
        const n = [...el.childNodes].find((c) => c.nodeType === 3 && c.textContent.trim() === t);
        if (n) for (const m of n.textContent.matchAll(/(?:[−-]?R\$\s?)?[\d.]+,\d\d|[\p{L}\d]{3,18}/gu)) {
          const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
          const topos = new Set([...r.getClientRects()].filter((q) => q.width > 1).map((q) => Math.round(q.top / 4)));
          if (topos.size > 1) add(/,\d\d$/.test(m[0]) ? 'valor partido em duas linhas' : 'palavra partida em duas linhas', el, 0, `${m[0]} em «${t.slice(0, 50)}»`);
        }
      }
      const fs = parseFloat(cs(el).fontSize); if (fs < 10) add('letra menor que 10', el, 0, `${fs}px: ${t.slice(0, 40)}`);
      if (/^(apagar|remover|deletar|restaurar)\b/i.test(t) && el.closest('button, [role=menuitem], h2, h3')) add('palavra fora do padrão', el, 0, t.slice(0, 60));
      if (/Central Pessoal|\bCP ?Hub\b/i.test(t)) add('nome antigo na tela', el, 0, t.slice(0, 80));
    }
    // textos um em cima do outro
    const fs = folhas.slice(0, 700).map((f) => ({ ...f, rects: aparece(f.el, f.rects), s: solto(f.el, root) }));
    for (let i = 0; i < fs.length; i++) for (let j = i + 1; j < fs.length; j++) {
      const A = fs[i], B = fs[j]; if (A.el === B.el || A.s !== B.s || A.el.contains(B.el) || B.el.contains(A.el)) continue;
      const x = A.rects.some((r) => B.rects.some((q) => Math.min(r.right, q.right) - Math.max(r.left, q.left) > 4 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > Math.min(r.height, q.height) * 0.4));
      if (x) add('textos sobrepostos', A.el, 1, `${A.t.slice(0, 35)} × ${B.t.slice(0, 35)}`);
    }
    // campos: valor ou dica que não cabe
    const cv = (window.__cv ??= document.createElement('canvas').getContext('2d'));
    for (const i of root.querySelectorAll('input, textarea')) {
      if (!vis(i) || /checkbox|radio|range|color|file|hidden/.test(i.type)) continue;
      const s = cs(i); const w = i.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      if (i.placeholder && !i.value && i.tagName === 'INPUT') { cv.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const m = cv.measureText(i.placeholder).width; if (m > w + 2) add('dica do campo cortada', i, m - w, i.placeholder); }
      if (i.value && i.tagName === 'INPUT' && /text|search|url/.test(i.type) && i.scrollWidth > i.clientWidth + 8) add('texto do campo não aparece inteiro', i, i.scrollWidth - i.clientWidth, i.value);
      if (/date|time|month/.test(i.type) && i.scrollWidth > i.clientWidth + 2) add('data ou hora cortada', i, i.scrollWidth - i.clientWidth, i.type);
      const p = i.parentElement.getBoundingClientRect(), r = i.getBoundingClientRect(); if (r.right > p.right + 2 && cs(i.parentElement).display !== 'inline') add('campo passa da caixa', i, r.right - p.right);
    }
    for (const s of root.querySelectorAll('select')) if (vis(s)) add('lista do celular (select)', s, 0);
    for (const b of root.querySelectorAll('button, a.btn')) if (vis(b) && /^editar\b/i.test((b.innerText || '').trim()) && !b.closest('.page-menu') && !(b.classList.contains('btn') && b.classList.contains('soft')) && !b.matches('.wd-headbtn')) add('Editar fora do padrão', b, 0);
    if (opt.toque) for (const b of root.querySelectorAll('button, a[href], [role=button], label.toggle')) {
      if (!vis(b)) continue; const r = b.getBoundingClientRect(); if (r.width >= opt.toque && r.height >= opt.toque) continue;
      if (r.top < 0 || r.bottom > vh || r.left < 0 || r.right > vw) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, m = opt.toque / 2 - 2; const hit = (x, y) => { const e = document.elementFromPoint(x, y); return !e || b.contains(e) || e.contains(b) === false && e.closest('button, a, [role=button]') === b; };
      if (!hit(cx, cy)) continue; // coberto pela barra ou por outra peça
      const falta = [[cx, cy - m], [cx, cy + m], [cx - m, cy], [cx + m, cy]].filter(([x, y]) => x > 0 && y > 0 && x < vw && y < vh && !hit(x, y)).length;
      if (falta >= 2) add('botão pequeno para o dedo', b, 0, `${Math.round(r.width)}×${Math.round(r.height)}: ${txt(b).slice(0, 40)}`);
    }
    // janela que poderia ser menu pequeno (lista curta, sem campo para preencher)
    if (top?.matches('.sheet') && !top.querySelector('.quick-list') && !top.closest('.pop')) {
      const campos = top.querySelectorAll('input, textarea, [contenteditable=true], .sel-field, [aria-haspopup]').length; const bs = [...top.querySelectorAll('.sheet-body button, .sheet-body a')].filter(vis).length; const tam = (top.querySelector('.sheet-body')?.innerText ?? '').length;
      if (!campos && bs >= 2 && bs <= 12 && tam < 420) add('candidata a menu pequeno', top, 0, `${txt(top)} (${bs} opções)`);
    }
    if (/Algo deu errado/i.test(document.body.innerText)) add('tela de erro', document.body, 0);
    return out.map(({ k, ...o }) => o);
  };

  /** O que está preso embaixo cobre o fim da tela? (só celular; chamar com a página no fim) */
  window.__fim = () => {
    const main = document.querySelector('main.main'); if (!main || layer()) return null;
    const bar = [...document.querySelectorAll('nav, button, div')].filter((e) => cs(e).position === 'fixed' && vis(e) && e.getBoundingClientRect().top > window.innerHeight * 0.8 && e.getBoundingClientRect().height > 30 && e.getBoundingClientRect().height < 160);
    if (!bar.length) return null;
    const topo = Math.min(...bar.map((b) => b.getBoundingClientRect().top)); const fim = Math.max(0, ...leaves(main).filter((f) => !solto(f.el, main)).flatMap((f) => f.rects.map((r) => r.bottom)));
    return fim > topo + 2 ? { px: Math.round(fim - topo), sel: name(bar[0]) } : null;
  };

  window.__resumo = () => {
    const top = layer(); const root = top ?? document.querySelector('main.main') ?? document.body;
    const cl = new Set(); for (const e of root.querySelectorAll('*')) { if (e.closest('svg') && e.tagName !== 'svg') continue; const c = cls(e); if (c) cl.add(c); }
    const heads = [...root.querySelectorAll('h1,h2,h3,.sheet-head,[role=tab][aria-selected=true],.segmented .active')].filter(vis).map((h) => h.innerText.replace(/[\d.,/]+/g, '#').trim().slice(0, 40)).join('|');
    let h = 0; for (const ch of [...cl].sort().join(' ') + heads + (top ? 'L' + (top.matches('.page-menu, .ed-menu') ? top.innerText.replace(/\d+/g, '#').slice(0, 200) : '') : '')) h = (h * 31 + ch.charCodeAt(0)) | 0;
    return { hash: location.hash, sig: (top ? cls(top) + ':' : 'tela:') + h, title: top ? txt(top.querySelector('.sheet-head h2, h2, h1') ?? top) : (document.querySelector('header h1, .topbar')?.innerText ?? '').replace(/\s+/g, ' ').slice(0, 60), camada: top ? cls(top) : '', txtlen: root.innerText.length };
  };

  /** Peças tocáveis da camada de cima, com uma chave que vale em qualquer aparelho. */
  window.__tocar = () => {
    const top = layer(); const roots = top ? [top] : [...document.querySelectorAll('header, main.main, .fab, .topbar')];
    const els = [...new Set(roots.flatMap((r) => [...r.querySelectorAll('button, a[href^="#/"], [role=button], [role=tab], summary, .row[tabindex]')].concat(r.matches('button') ? [r] : [])))].filter(vis).filter((e) => !e.disabled && !e.closest('[aria-hidden=true]'));
    const count = {}; window.__els = new Map();
    return els.map((e) => { const c = cls(e); const base = e.tagName + '|' + c + '|' + txt(e).replace(/[\d.,/:]+/g, '#').slice(0, 40); count[base] = (count[base] ?? 0) + 1; const key = base + '|' + count[base]; window.__els.set(key, e); return { key, grupo: e.tagName + '|' + c + '|' + cls(e.parentElement), t: txt(e), href: e.getAttribute('href') ?? '' }; });
  };
  window.__clicar = (key) => { window.__tocar(); const e = window.__els.get(key); if (!e) return false; e.scrollIntoView({ block: 'center' }); e.click(); return true; };
})();
