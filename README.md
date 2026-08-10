# Hasset Mesfin Portfolio

Production-ready, static-exported personal portfolio for Ethiopian actress and model Hasset Mesfin. The portfolio is organized as editable photo-shoot collections rather than a flat image feed.

## Local development

Requirements: Node.js 22.13 or later.

```bash
npm install
npm run dev
```

## Quality checks and static export

```bash
npm run lint
npm run build
```

The deployable static site is generated in `out/`. Upload the contents of that folder to a standard static web root. No permanent Node.js server is required.

## Content management handoff

Editable portfolio content currently lives in `app/data/site.ts`. A future PHP/MySQL dashboard can control:

- profile name, monogram, role, location, biography, and creative focus;
- navigation, calls to action, social links, and booking endpoint;
- portfolio image uploads, ordering, titles, captions, collaborators, categories, alt text, and visibility;
- shoot collection covers, descriptions, collaborator links, image sequences, and featured-home visibility;
- acting copy, verified credits, reel URL, and availability;
- Instagram, TikTok, WhatsApp, and email contact URLs;
- contact form choices, consent text, and inquiry routing;
- SEO title, description, canonical domain, and social preview metadata.

Original supplied images are preserved in `source-assets/`. Web-ready versions are in `public/images/`.
