<script setup lang="ts">
import type { Profile } from '~/composables/useProfile'

defineProps<{ profile: Profile }>()
</script>

<template>
  <section
    id="adventures"
    class="section section--paper2 dots"
    aria-labelledby="adventures-title"
  >
    <WaveEdge
      fill="var(--paper)"
      position="top"
    />
    <div class="container">
      <SectionHeader
        eyebrow="Adventures"
        icon="fa6-solid:map-location-dot"
        title="Places I've explored"
        heading-id="adventures-title"
        lede="Oceans, cities and road trips. There's always somewhere new to go!"
      />
      <InfoCards
        :items="profile.adventures"
        variant="postcard"
        :cols="4"
      />
    </div>
  </section>
</template>
