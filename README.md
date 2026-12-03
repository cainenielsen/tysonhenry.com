# tysonnielsen.com

Tyson's personal website. A fully static Nuxt site (`nuxt generate`) hosted on GitHub Pages.

## Editing the site

Almost everything on the page comes from **[content/tyson.yml](content/tyson.yml)**: the intro text, favorites, adventures, "when I grow up", family, and the photo gallery. Edit it, commit, and push to `main`. GitHub Actions rebuilds and deploys the site in a minute or two.

- **Icons** are Font Awesome 6 (free), loaded through `@nuxt/icon`. Write them as `fa6-solid:paw`, `fa6-regular:star` or `fa6-brands:github`. Browse them at https://icones.js.org/collection/fa6-solid.
- **Photos** go in `public/images/photos/`. Before adding a phone photo, resize it (about 1600px on the long side) and **strip the EXIF data**. Pixel photos contain GPS coordinates.
- **Each school year**, update `grade:`. Age is worked out from `birthYear` and `birthMonth`.
- Fonts: **Lilita One** for the title and headings, **Nunito** for body text. `@nuxt/fonts` downloads and self-hosts both at build time.

## Development

```bash
npm install
npm run dev        # http://localhost:3000
npm run generate   # static build -> .output/public
npx serve .output/public   # preview the static build
```

## Hosting (GitHub Pages + custom domain)

1. Push to GitHub. In the repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**. The workflow is in [.github/workflows/deploy.yml](.github/workflows/deploy.yml).
2. Under **Settings → Pages → Custom domain**, enter `tysonnielsen.com`. `public/CNAME` already contains it. After DNS resolves, tick **Enforce HTTPS**.
3. At the domain registrar, add these DNS records:

   | Type  | Host | Value                  |
   |-------|------|------------------------|
   | A     | @    | 185.199.108.153        |
   | A     | @    | 185.199.109.153        |
   | A     | @    | 185.199.110.153        |
   | A     | @    | 185.199.111.153        |
   | AAAA  | @    | 2606:50c0:8000::153    |
   | AAAA  | @    | 2606:50c0:8001::153    |
   | AAAA  | @    | 2606:50c0:8002::153    |
   | AAAA  | @    | 2606:50c0:8003::153    |
   | CNAME | www  | cainenielsen.github.io |

4. Optional but recommended: verify the domain under **GitHub → your profile Settings → Pages**. This stops anyone else from claiming it.

Original full-size photos are kept locally in `.originals/`. That folder is git-ignored, so they are never published.
