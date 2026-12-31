# DBZ Portfolio

An interactive Dragon Ball–inspired portfolio built with React, TypeScript, Vite, WebGL, and custom artwork.

## Features

- One flight from morning to night: the scroll flies Goku through every section
- Seven Dragon Balls as the menu, circling him on the first and last screen
- A pixel cloud sky drawn in WebGL and lit by the sun
- Click Goku to power him up
- Works on phones, with a keyboard and with reduced motion

## Run locally

```bash
npm install
npm run dev
```

## Likes service

The portfolio's radar likes use Supabase. Apply `supabase/migrations/20261008_portfolio_likes.sql` to the linked project, then add these values to `.env.local` and restart Vite:

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
```

`VITE_SUPABASE_PUBLISHABLE_KEY` is also supported for newer Supabase projects. Do not put a service-role key in a Vite environment file.

## Available scripts

```bash
npm run build
npm run lint
npm run typecheck
```

Artwork used by the site is stored in `assets/`.
