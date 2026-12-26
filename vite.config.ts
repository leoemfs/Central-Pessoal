import { createHash } from 'node:crypto';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * M19: o app inicial não carrega mais Estudos, Carreira e Jornada (nem os desenhos do Fazer junto, do Destravar). Para abrirem sem internet mesmo na primeira vez,
 * a página leva a lista dos arquivos deles (e dos que o app já abre com ela), e `src/offline.ts` guarda todos no aparelho.
 * Só leitores e editores pesados (PDF, EPUB, editor de texto) seguem como antes: guardados quando usados.
 */
const MODULOS = /\/(modules\/(estudos\/(Estudos|Ciclos|Revisar)|Carreira|Jornada|VocePersonagem)\.tsx|jornada\/junto\.ts)$/;
function offlineList(): Plugin {
  return {
    name: 'offline-list',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const files = new Set<string>();
        const add = (name: string) => {
          const c = ctx.bundle?.[name];
          if (files.has(name) || c?.type !== 'chunk') return;
          files.add(name);
          c.viteMetadata?.importedCss.forEach((f) => files.add(f));
          c.viteMetadata?.importedAssets.forEach((f) => f.endsWith('.woff2') && files.add(f));
          c.imports.forEach(add);
        };
        for (const c of Object.values(ctx.bundle ?? {})) if (c.type === 'chunk' && (c.isEntry || MODULOS.test(c.facadeModuleId ?? ''))) add(c.fileName);
        return { html, tags: [{ tag: 'script', attrs: { type: 'application/json', id: 'offline-files' }, children: JSON.stringify([...files]), injectTo: 'body' }] };
      },
    },
  };
}

/**
 * C9: política de conteúdo (CSP). Só roda código do próprio app e o login do Google. Vale só no app publicado.
 * O script de tema do index.html entra pela impressão digital (hash), calculada aqui. Serviço de fora novo que traga
 * código, janela embutida ou estilo precisa entrar nesta lista. Conexões e imagens: qualquer https (curso por link, capas).
 */
function csp(): Plugin {
  return {
    name: 'csp',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
        const policy = [
          "default-src 'self'",
          `script-src 'self' ${hashes.join(' ')} https://accounts.google.com/gsi/`,
          "style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style",
          "img-src 'self' data: blob: https:",
          "font-src 'self' data: blob:",
          "media-src 'self' data: blob:",
          "connect-src 'self' data: blob: https:",
          'frame-src https://accounts.google.com',
          "worker-src 'self'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'none'",
        ].join('; ');
        const charset = '<meta charset="UTF-8" />';
        if (!html.includes(charset)) throw new Error('CSP: não achei o charset no index.html');
        return html.replace(charset, `${charset}\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`);
      },
    },
  };
}

/**
 * E93 parte 2: no tablet usado com o dedo (`html.tablet`, `src/toque.ts`), o estilo de "mouse por cima" (`:hover`) só vale
 * enquanto o dedo encosta; sem isto, ele ficava preso no botão depois do toque. Vale para todo `:hover` do app, também os novos.
 * O `:where` não muda a força da regra. No computador e no celular, nada muda.
 */
const hoverSoComDedo = {
  postcssPlugin: 'hover-so-com-dedo',
  Once(root: { walkRules: (f: (r: { selector: string }) => void) => void }) {
    root.walkRules((r) => {
      if (r.selector.includes(':hover')) r.selector = r.selector.replace(/:hover\b/g, ':hover:where(:root:not(.tablet) *, :active)');
    });
  },
};

// base relativa: o build funciona em qualquer subpasta (ex.: GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [react(), offlineList(), csp()],
  css: { postcss: { plugins: [hoverSoComDedo] } },
  // O Word é montado em segundo plano (`word.worker.ts`), com a biblioteca carregada só na hora.
  worker: { format: 'es' },
});
