# wajeeh.dev

My portfolio, but it's Dragon Ball Z. Scroll and Goku flies from morning to night, picking up a Dragon Ball for each section. Click him to power up.

**Live:** [wajeeh.dev](https://wajeeh.dev)

React, TypeScript and Vite. The sky, clouds and aura are WebGL shaders, no animation libraries.

## Run it

Needs Node 24.

```bash
npm install
npm run dev
```

## Where things are

- `src/data/` has all the text: jobs, projects, stats, links
- `src/looks/Flight.tsx` handles the scroll and where Goku goes
- `src/stage/` draws the sky, Goku and the balls
- `assets/` has the artwork, fonts, logos and resume

## Likes

The like counter runs on Supabase. The site works without it, you just can't like anything.

To set it up, run `supabase/migrations/20261008_portfolio_likes.sql` in your project and add this to `.env.local`:

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Use the anon key, not the service role key. Vite puts it in the browser.
