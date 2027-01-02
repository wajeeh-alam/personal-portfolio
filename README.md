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

## Life Story page and email updates

`/life-story/` is a separate page (`life-story/index.html`, `src/life-story/`). Edit the story in `src/data/lifeStory.ts`.

Subscriptions use Supabase for storage and Resend for email. The `api/` folder holds Vercel functions; `npm run dev` serves them locally too.

1. Apply `supabase/migrations/20261202_life_story_subscribers.sql` in Supabase.
2. In Resend, verify your domain (add its DNS records) and create an API key.
3. Copy the variables from `.env.example` into `.env.local` for local work, and into Vercel's project settings for production (with `SITE_URL=https://wajeeh.dev`).

Flow: visitor subscribes → gets a confirmation email → is counted once confirmed. Every update email has an unsubscribe link and one-click unsubscribe headers.

To email an update (preview to yourself first with `--test`):

```bash
npm run send-update -- --subject "New chapter" --file update.txt --test you@example.com --site https://wajeeh.dev
npm run send-update -- --subject "New chapter" --file update.txt --site https://wajeeh.dev
```

## Available scripts

```bash
npm run build
npm run lint
npm run typecheck
```

Artwork used by the site is stored in `assets/`.
