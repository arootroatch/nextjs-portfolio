# Alex Root-Roatch — portfolio & blog

Astro site deployed on Vercel (`@astrojs/vercel`). Static by default; only
`src/pages/api/contact.ts` runs on the server.

```bash
npm run dev      # dev server
npm run build    # production build
npm run check    # astro check (types)
npm run cards    # business card → print-output/*.pdf
```

The business card lives in `src/components/print/` (copy in `src/data/card.ts`).
With `npm run dev` running, design it at `/print`: both sides at 2.4×, with the
trim line (solid) and safe area (dashed) drawn. These pages exist in dev only;
the production build skips them.

Environment variables: `RESEND_API_KEY`, `HCAPTCHA_SECRET`, `PUBLIC_HCAPTCHA_SITE_KEY`.
