// https://nuxt.com/docs/api/configuration/nuxt-config
const SITE_URL = 'https://tysonnielsen.com'
const SITE_NAME = 'Tyson Nielsen'
const SITE_DESCRIPTION = 'Hi, I\'m Tyson! Builder, explorer, game maker and animal saver. Come see the things I love, my adventures and my big dreams.'

export default defineNuxtConfig({
  modules: [
    '@nuxt/content', // site data lives in content/tyson.yml
    '@nuxt/eslint', // linting + formatting (stylistic rules)
    '@nuxt/fonts', // self-hosted Google fonts with metric-matched fallbacks
    '@nuxt/hints', // dev-only performance & hydration hints
    '@nuxt/icon/module', // Font Awesome icons, bundled at build time
    '@nuxt/image', // optimized WebP images, prerendered into the static build
    '@nuxt/a11y', // dev-only accessibility audits (axe) in Nuxt DevTools
    '@nuxt/scripts', // ready for privacy-friendly analytics if ever wanted
    '@nuxt/test-utils/module', // Vitest + Nuxt environment
    '@nuxtjs/robots', // robots.txt
    '@nuxtjs/sitemap', // sitemap.xml (with image entries)
    '@nuxtjs/device', // tap vs click copy on touch devices
  ],

  // In dev, load any icon not yet in the client bundle from the local server
  // (the static build bundles every icon, so it never needs this).
  $development: {
    icon: { provider: 'server' },
  },

  // Flat component names: components/sections/HeroSection.vue -> <HeroSection>
  components: [{ path: '~/components', pathPrefix: false }],

  devtools: { enabled: true },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'theme-color', content: '#f97316' },
        { name: 'color-scheme', content: 'light' },
        { name: 'format-detection', content: 'telephone=no' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
      ],
    },
  },

  css: ['~/assets/css/main.css'],

  site: {
    url: SITE_URL,
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    defaultLocale: 'en',
  },

  // Exposed to the app for SEO tags
  runtimeConfig: {
    public: {
      siteUrl: SITE_URL,
      siteName: SITE_NAME,
      siteDescription: SITE_DESCRIPTION,
    },
  },

  compatibilityDate: '2024-04-03',

  // Fully static: `nuxt generate` prerenders everything into .output/public
  nitro: {
    preset: 'github_pages',
    prerender: {
      crawlLinks: true,
      routes: ['/', '/sitemap.xml', '/robots.txt'],
      failOnError: true,
    },
  },

  typescript: {
    strict: true,
    typeCheck: false, // run explicitly with `npm run typecheck`
  },

  eslint: {
    config: {
      stylistic: {
        indent: 2,
        quotes: 'single',
        semi: false,
        commaDangle: 'always-multiline',
      },
    },
  },

  // Custom display font for the title + a friendly body font.
  // @nuxt/fonts downloads these at build time and self-hosts them.
  fonts: {
    families: [
      { name: 'Lilita One', provider: 'google', weights: [400] },
      { name: 'Nunito', provider: 'google', weights: [400, 600, 700, 800, 900] },
    ],
    defaults: {
      subsets: ['latin'],
    },
  },

  // Font Awesome icons (via Iconify) bundled into the site,
  // so nothing is fetched from an icon API at runtime.
  icon: {
    mode: 'svg',
    provider: 'none',
    class: 'icon',
    clientBundle: {
      scan: true,
      sizeLimitKb: 256,
    },
    serverBundle: {
      collections: ['fa6-solid', 'fa6-regular', 'fa6-brands'],
    },
  },

  image: {
    quality: 78,
    format: ['webp'],
  },

  robots: {
    // Keep crawlers out of the content database dump
    disallow: ['/__nuxt_content/'],
  },

  sitemap: {
    discoverImages: true,
    zeroRuntime: true, // static site: build the sitemap once at generate time
  },
})
