import { defineConfig } from 'astro/config';

// Where the site lives. On this computer it's simply "/".
// Online, the publishing step (.github/workflows/publish.yml) fills these in.
export default defineConfig({
  site: process.env.SITE_URL || 'https://www.dadsanddunks.com',
  base: process.env.SITE_BASE || '/',
});
