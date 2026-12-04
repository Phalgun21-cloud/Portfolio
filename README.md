# Developer portfolio

A compact, responsive developer portfolio built with Next.js, React, and TypeScript. Includes light and dark themes, a project index, grouped mobile technology labels, and a keyboard-accessible achievements gallery.

## Run locally

```sh
npm install
npm run dev -- --port 3001
```

Open [localhost:3001](http://localhost:3001). This port keeps the portfolio separate from other applications using port 3000.

## Structure

- `src/app/page.tsx`: section order and page landmarks.
- `src/app/layout.tsx`: fonts, theme initialization, metadata, and stylesheet imports.
- `src/app/globals.css`: theme tokens, page container, typography, buttons, focus states, and reduced motion.
- `src/styles/portfolio.css`: section layouts and their responsive breakpoints. Keep layout changes here instead of adding override stylesheets.
- `src/components/portfolio/`: one component for each portfolio section. Only interactive sections use client-side state.
- `src/data/portfolio.ts`: profile, projects, technologies, career, education, and achievements.
- `src/types/portfolio.ts`: content types.

Sections use content-driven heights. Wide screens use aligned columns; smaller screens switch to stacked layouts. Horizontal overflow is intentional only inside the achievements gallery.

## Checks

```sh
npm run lint
npx tsc --noEmit
npm run build
```

## Personalize before publishing

The current Phalgun Bhirud profile and credentials are fictional demo content. Replace them with real information in the content data. Configure real project, social, resume, and credential links; missing destinations are shown as unavailable rather than broken links.

The contact form opens an email draft in the visitor's mail application. It does not send messages or store submissions. Update the email address and set `NEXT_PUBLIC_SITE_URL` to the final site origin before publishing. Update the identity and existing sharing metadata in `src/app/layout.tsx` to match.
