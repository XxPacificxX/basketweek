import preact from '@astrojs/preact';
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Set SITE_URL to the public address when the domain is chosen.
  site: process.env.SITE_URL,
  integrations: [preact()],
  build: { format: 'directory' },
});
