<script setup lang="ts">
const profile = await useProfile()
const config = useRuntimeConfig().public

const title = `${profile.name}: Builder, Explorer & Game Maker`
const ogImage = `${config.siteUrl}/og-image.jpg`

useSeoMeta({
  title,
  description: config.siteDescription,
  ogType: 'website',
  ogSiteName: config.siteName,
  ogUrl: config.siteUrl,
  ogTitle: title,
  ogDescription: config.siteDescription,
  ogImage,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: `${profile.name}'s website: a smiling boy with a backpack on an orange background`,
  ogLocale: 'en_US',
  twitterCard: 'summary_large_image',
  twitterTitle: title,
  twitterDescription: config.siteDescription,
  twitterImage: ogImage,
})

useHead({
  link: [{ rel: 'canonical', href: `${config.siteUrl}/` }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        'name': config.siteName,
        'url': `${config.siteUrl}/`,
        'description': config.siteDescription,
        'inLanguage': 'en',
      }),
    },
  ],
})

const marquee = computed(() => profile.favorites.map(f => f.label))
</script>

<template>
  <div>
    <a
      href="#about"
      class="skip-link"
    >Skip to content</a>
    <SiteNav />

    <main id="top">
      <HeroSection :profile="profile" />
      <MarqueeStrip :items="marquee" />
      <AboutSection :profile="profile" />
      <SchoolSection :profile="profile" />
      <FavoritesSection :profile="profile" />
      <AdventuresSection :profile="profile" />
      <DreamsSection :profile="profile" />
      <FamilySection :profile="profile" />
      <GallerySection :profile="profile" />
    </main>

    <SiteFooter />
  </div>
</template>
