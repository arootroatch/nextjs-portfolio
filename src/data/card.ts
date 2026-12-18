// Copy for the printed business card (src/pages/print), kept in one place
// like the home page copy. Edit here, preview at /print with `npm run dev`,
// and export print PDFs with `npm run cards`.

export const card = {
  name: 'Alex Root-Roatch',
  trade: 'Software craftsman',
  place: 'Upper Cumberland, Tennessee',
  services: ['Websites', 'Booking systems', 'Integrations', 'Custom web apps'],
  contacts: [
    { label: 'Email', value: 'alex@arootroatch.dev' },
    { label: 'Web', value: 'arootroatch.dev' },
  ],
  // Printed small along the foot of the notes side.
  footer: 'arootroatch.dev',
  // Where the QR code on the notes side goes.
  qrUrl: 'https://arootroatch.dev',
};
