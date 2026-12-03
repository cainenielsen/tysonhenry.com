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
        :lede="profile.ledes.family"
      />
      <div class="family">
        <PolaroidPhoto
          :photo="profile.familyPhoto"
          :tilt="-3"
          class="photo"
        />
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
