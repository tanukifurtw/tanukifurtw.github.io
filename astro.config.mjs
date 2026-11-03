// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://tanukifurtw.github.io',
  integrations: [sitemap()],
  image: {
    // Generate resized srcsets so full-size phone photos never reach visitors.
    layout: 'constrained',
    responsiveStyles: true,
  },
});
