// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import rehypeSanitize from 'rehype-sanitize';

export default defineConfig({
  site: 'https://tanukifurtw.github.io',
  // Traditional Chinese is the main language at / ; English lives under /en/. Keep in sync with src/lib/i18n.ts.
  i18n: {
    locales: ['zh-tw', 'en'],
    defaultLocale: 'zh-tw',
    routing: { prefixDefaultLocale: false },
  },
  markdown: {
    // Markdown bodies (bio, sake reviews) may contain HTML pasted into the editor. Strip scripts, event handlers
    // and unsafe link protocols, using GitHub's safe-HTML rules. Rich text in front matter is cleaned in lib/content.ts.
    // Uses the remark/rehype processor because Astro's default (Sätteri) can't run rehype plugins.
    processor: unified({ rehypePlugins: [rehypeSanitize] }),
  },
  integrations: [
    sitemap({
      // Lists each page's other-language version, so search engines pair /about/ with /en/about/.
      i18n: { defaultLocale: 'zh-tw', locales: { 'zh-tw': 'zh-Hant-TW', en: 'en' } },
    }),
  ],
  image: {
    // Generate resized srcsets so full-size phone photos never reach visitors.
    layout: 'constrained',
    responsiveStyles: true,
  },
});
