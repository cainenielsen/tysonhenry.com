// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    '@nuxt/eslint',
    '@nuxt/fonts',
    '@nuxt/hints',
    '@nuxt/icon/module',
    '@nuxt/image',
    '@nuxt/a11y',
    '@nuxt/scripts',
    '@nuxt/test-utils/module',
    '@nuxtjs/robots',
    '@nuxtjs/sitemap',
    '@nuxtjs/device',
  ],

  // Fully static: `nuxt generate` prerenders every page to .output/public
  ssr: true,

  devtools: { enabled: true },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Tyson Nielsen',
      meta: [
        { name: 'description', content: 'Hi, I\'m Tyson! Builder, explorer, game maker and animal saver.' },
        { name: 'theme-color', content: '#f97316' },
        { property: 'og:title', content: 'Tyson Nielsen' },
        { property: 'og:description', content: 'Builder, explorer, game maker and animal saver.' },
        { property: 'og:image', content: 'https://tysonnielsen.com/images/photos/avatar.jpg' },
        { property: 'og:type', content: 'website' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
    },
  },

  css: ['~/assets/css/main.css'],

  site: {
    url: 'https://tysonnielsen.com',
    name: 'Tyson Nielsen',
  },

  compatibilityDate: '2024-04-03',

  nitro: {
    preset: 'github_pages',
    prerender: {
      crawlLinks: true,
      routes: ['/'],
    },
  },

  // Custom display font for the title + a friendly body font.
  // @nuxt/fonts downloads these at build time and self-hosts them.
  fonts: {
    families: [
      { name: 'Lilita One', provider: 'google', weights: [400] },
      { name: 'Nunito', provider: 'google', weights: [400, 600, 700, 800] },
    ],
  },

  // Font Awesome icons (via Iconify) bundled into the site,
  // so nothing is fetched from an icon API at runtime.
  icon: {
    mode: 'svg',
    provider: 'none',
    clientBundle: {
      scan: true,
      sizeLimitKb: 256,
    },
    serverBundle: {
      collections: ['fa6-solid', 'fa6-regular', 'fa6-brands'],
    },
  },

  // In dev, load any icon not yet in the client bundle from the local server
  // (the static build bundles every icon, so it never needs this).
  $development: {
    icon: { provider: 'server' },
  },

  image: {
    quality: 80,
    format: ['webp'],
  },
})
