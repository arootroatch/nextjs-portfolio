import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';

// Static by default; routes that need a server (the contact API) opt out
// with `export const prerender = false`.
export default defineConfig({
  output: 'static',
  site: 'https://arootroatch-dev.vercel.app',
  adapter: vercel(),
  integrations: [sitemap()],
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret' }),
      HCAPTCHA_SECRET: envField.string({ context: 'server', access: 'secret' }),
      PUBLIC_HCAPTCHA_SITE_KEY: envField.string({ context: 'client', access: 'public', optional: true }),
    },
  },
  markdown: {
    shikiConfig: { theme: 'github-dark' },
  },
});
