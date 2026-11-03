/**
 * Checks a link typed in the CMS (cards, menu, social links) and returns a safe address, or undefined to skip it.
 *
 * Allowed: addresses on this site ("/about/", "#top", "?q=1"), http(s) and mailto. A bare domain such as
 * "example.com/shop" gets https:// added, since that is what the owner almost certainly meant.
 * Anything else, notably javascript: and data: links, is dropped so it can never run on the site.
 */
export function safeHref(input: string | undefined): string | undefined {
  const href = input?.trim();
  if (!href) return undefined;
  if (/^[/#?]/.test(href) && !href.startsWith('//')) return href;
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) {
    try {
      const url = new URL(href);
      return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? url.href : undefined;
    } catch {
      return undefined;
    }
  }
  // No scheme: treat a domain-looking value ("example.com/shop") as https; reject anything else.
  return /^[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(href) ? safeHref(`https://${href}`) : undefined;
}
