<script setup lang="ts">
// Mark JS as available before first paint, so scroll-reveal styles only
// hide content when it will actually be revealed (see plugins/reveal.ts).
useHead({
  script: [
    {
      key: 'js-flag',
      innerHTML: 'document.documentElement.classList.add(\'js\')',
      tagPosition: 'head',
      tagPriority: 'critical',
    },
  ],
})
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtPage />
</template>
