# LUMÈ — Beauty & Cosmetics (demo storefront)

A premium, motion-rich beauty site: homepage, shop, product pages, bag and a 4-step checkout.
All products, prices, people, studios and reviews are **placeholder content**.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the built site
```

## Stack

React 19 + TypeScript, Vite, Motion (`motion/react`) for all animation, Lenis for smooth scroll,
React Router for pages. Fonts: Instrument Serif (display) and Jost (text), self-hosted via Fontsource.
One shared ease curve everywhere: `[0.22, 1, 0.36, 1]` (`EASE` in `src/ui.tsx`, `--ease` in CSS).

## Where things live

| File | What |
|---|---|
| `src/data.ts` | All copy, products, rituals, studios, artists, reviews, plans, FAQ — edit content here |
| `src/ui.tsx` | Animation primitives: Split reveal, Reveal, ScrollText, Scramble, Magnetic, Btn (label roll + light sweep), spotlight, Tilt, RollNumber, Divider |
| `src/shell.tsx` | Preloader, scroll progress, section rail, navbar, cart drawer, quick view, search (⌘/Ctrl-K), footer, page transition |
| `src/home/*` | Homepage sections (hero, fan, categories, bestsellers, rituals, journey, studios, artists, why, word band, testimonials, pricing, FAQ, sign-up) |
| `src/pages/Store.tsx` | Shop, product page (hover zoom), checkout (sliding steps, confetti) |
| `src/store.tsx` | Bag / wishlist state (saved to localStorage) and the shared Lenis handle |
| `src/styles.css` | Design tokens (`:root`) and all styles |

## Images

`public/img/*.webp` come from two sources, prepared by `scripts/fetch-images.mjs`:

- The reference photos supplied in the parent folder (LUMÈ jar, cream ripple, rose, glass jar).
- Hero: `hero-2880.webp` / `hero-1600.webp`, an unbranded serum-and-gel texture shot from Unsplash
  (original 7616×4352), exported by `scripts/fetch-hero.mjs`.
- Free photos from Unsplash (Unsplash License — free for commercial use, no attribution required).
  The photo IDs are listed in the script. Swap in real brand photography before launch.

Note: a few Unsplash shots show third-party products (e.g. a lipstick, a perfume bottle). Replace
those with your own product photography before any public launch.
