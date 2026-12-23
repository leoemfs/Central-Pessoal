/**
 * C9: endereço digitado, colado ou importado só abre se for página da internet (http ou https).
 * Sem "https://" na frente, completa sozinho. Qualquer outro tipo (javascript:, data:, file:…) devolve null e não vira link.
 */
export function webUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const t = raw.trim();
  if (!t || /\s/.test(t)) return null;
  const web = /^https?:\/\//i.test(t);
  // "site.com:8080/x" é endereço com porta; "outra-coisa:" é outro tipo de link.
  if (!web && (/^https?:/i.test(t) || (/^[a-z][a-z0-9+.-]*:/i.test(t) && !/^[a-z0-9.-]+:\d+([/?#]|$)/i.test(t)))) return null;
  // E-mail solto não é site.
  if (!web && /^[^/?#]*@/.test(t)) return null;
  const url = web ? t : `https://${t}`;
  try {
    return new URL(url).hostname ? url : null;
  } catch {
    return null;
  }
}
