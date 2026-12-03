<script setup lang="ts">
import type { Profile } from '~/composables/useProfile'

defineProps<{ profile: Profile }>()
</script>

<template>
  <section
    id="family"
    class="section wave-top"
    aria-labelledby="family-title"
  >
    <div class="container">
      <SectionHeader
        eyebrow="Family"
        icon="fa6-solid:people-roof"
        title="My crew"
        heading-id="family-title"
        lede="The people (and furry friends) I love most."
      />
      <div class="family">
        <figure
          v-reveal
          class="photo polaroid"
        >
          <NuxtImg
            :src="profile.familyPhoto"
            alt="Tyson with his mom and dad, making a peace sign"
            width="480"
            height="480"
            sizes="xs:90vw md:480px"
            format="webp"
            loading="lazy"
          />
          <figcaption>Peace out!</figcaption>
        </figure>
        <InfoCards
          :items="profile.family"
          variant="row"
          :cols="1"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.family {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  gap: clamp(2.5rem, 1rem + 4vw, 4.5rem);
  align-items: center;
}

.photo {
  margin: 0;
  rotate: -3deg;
}

figcaption {
  padding: 0.8rem 0.2rem 0.2rem;
  font-family: var(--font-title);
  font-size: var(--step-1);
  text-align: center;
}

.family :deep(.cards) {
  --gap: var(--space-4);
}

@media (max-width: 900px) {
  .family {
    grid-template-columns: 1fr;
  }

  .photo {
    width: min(420px, 90%);
    margin-inline: auto;
  }
}
</style>
