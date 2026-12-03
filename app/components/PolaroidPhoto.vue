<script setup lang="ts">
import type { Photo } from '~/composables/useProfile'

withDefaults(defineProps<{
  photo: Photo
  /** degrees of playful tilt */
  tilt?: number
}>(), { tilt: 3 })
</script>

<template>
  <figure
    v-reveal
    class="polaroid"
    :style="{ rotate: `${tilt}deg` }"
  >
    <NuxtImg
      :src="photo.src"
      :alt="photo.alt"
      width="500"
      height="500"
      sizes="xs:90vw md:500px"
      format="webp"
      loading="lazy"
    />
    <figcaption v-if="photo.caption">
      {{ photo.caption }}
    </figcaption>
  </figure>
</template>

<style scoped>
.polaroid {
  margin: 0;
}

figcaption {
  padding: 0.8rem 0.2rem 0.2rem;
  font-family: var(--font-title);
  font-size: var(--step-1);
  line-height: 1.1;
  text-align: center;
}
</style>
