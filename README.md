# tysonnielsen.com

Tyson's personal website. It is a fully static Nuxt site (`nuxt generate`) hosted on GitHub Pages, with Cloudflare DNS in front.

## Editing the site

Almost everything on the page comes from **[content/tyson.yml](content/tyson.yml)**: the intro, school, favorites, adventures, "when I grow up", family, and the photo gallery. Edit it, commit, and push to `main`. GitHub Actions lints, type-checks, tests, builds and deploys in about a minute.

- **Icons** are Font Awesome 6 (free), loaded through `@nuxt/icon`. Write them as `fa6-solid:paw`. Browse them at https://icones.js.org/collection/fa6-solid. A test fails if an icon name doesn't exist.
- **Text containing a comma** must be wrapped in `"double quotes"`. Otherwise YAML cuts it off at the comma.
- **Photos** go in `public/images/photos/`. Resize them to about 1600px and **strip EXIF/GPS data** before adding. Full-size originals stay in the git-ignored `.originals/` folder. In the gallery, `wide: true` and `tall: true` make a photo span two columns or rows, and `position: center 30%` chooses which part of a cropped photo shows.
- **Each school year**, update `grade:`. Age is worked out from `birthYear` and `birthMonth`. The exact birthday is never stored.

## Development

```bash
npm install
npm run dev          # http://localhost:3000 (Nuxt DevTools includes a11y + hints audits)
npm run check        # lint + typecheck + tests (the same checks CI runs)
npm run lint:fix     # auto-format with ESLint stylistic rules
npm run build        # static build -> .output/public
npm run preview      # serve the static build locally
npm run lighthouse   # Lighthouse report for the live site (desktop + mobile)
```

## How it's built

| Piece | Where |
|---|---|
| Page | [app/pages/index.vue](app/pages/index.vue): SEO tags, canonical URL, JSON-LD |
| Sections | [app/components/sections/](app/components/sections/) |
| Design system | [app/assets/css/main.css](app/assets/css/main.css): "sticker book" tokens, ink outlines, hard shadows |
| Scroll animations | [app/plugins/reveal.ts](app/plugins/reveal.ts) (`v-reveal`, respects reduced motion) |
| Content schema | [content.config.ts](content.config.ts) (typed, validated at build) |
| Tests | [tests/](tests/): unit tests (age math, content checks) and Nuxt component tests |

Nuxt modules: Content (data), Icon (Font Awesome, bundled), Image (WebP, prerendered), Fonts (self-hosted Lilita One + Nunito), Robots and Sitemap (SEO), Device (touch copy), ESLint (lint and format), Test Utils (Vitest), plus the dev-only A11y and Hints audits. Scripts is installed in case privacy-friendly analytics is ever wanted.

The social share image is [public/og-image.jpg](public/og-image.jpg) (1200×630).

## Hosting

- GitHub Pages is set to **Source: GitHub Actions**. The workflow is [.github/workflows/deploy.yml](.github/workflows/deploy.yml).
- The custom domain `tysonnielsen.com` is set in `public/CNAME` and in the repo's Pages settings.
- DNS is on Cloudflare (proxied). In Cloudflare, set **SSL/TLS → Full** and turn on **Always Use HTTPS**.

Original full-size photos live in `.originals/`. That folder is git-ignored, so they are never published.
