// Every version of the business card front: each photo in each theme.
// Plain JS so scripts/print-cards.mjs can import it as well as the print pages.
// The photos themselves, and how each is framed, are in
// src/components/print/portraits.ts.

export const photos = /** @type {const} */ (['smiling', 'laptop', 'laptop-plum', 'field', 'standing', 'standing2']);
export const themes = /** @type {const} */ (['dark', 'light']);

// card-front, card-front-light, card-front-laptop, card-front-laptop-light, ...
export const fronts = photos.flatMap((photo) =>
  themes.map((theme) => {
    const slug = ['card-front', photo !== 'smiling' && photo, theme === 'light' && 'light'].filter(Boolean).join('-');
    return { photo, theme, slug, file: `business-${slug}.pdf` };
  }),
);
