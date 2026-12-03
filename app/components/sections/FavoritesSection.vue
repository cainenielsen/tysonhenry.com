<script setup lang="ts">
import type { Profile } from '~/composables/useProfile'

defineProps<{ profile: Profile }>()

const tones = ['', 'tile--sun', 'tile--peach', 'tile--ink'] as const
</script>

<template>
  <section
    id="favorites"
    class="section wave-top wave-top--flip"
    aria-labelledby="favorites-title"
  >
    <div class="container">
      <SectionHeader
        eyebrow="Favorites"
        icon="fa6-solid:heart"
        title="Things I love"
        heading-id="favorites-title"
        lede="Building, exploring, imagining, and lots of orange!"
      />
      <ul class="grid">
        <li
          v-for="(f, i) in profile.favorites"
          :key="f.label"
          v-reveal="(i % 4) * 60"
          class="fav sticker sticker--hover"
        >
          <span
            class="tile"
            :class="tones[i % tones.length]"
            aria-hidden="true"
          ><Icon :name="f.icon" /></span>
          <span class="label cap">{{ f.label }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.grid {
  --cols: 4;
  --gap: clamp(0.85rem, 0.5rem + 1vw, 1.25rem);
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--gap);
}

.grid > li {
  width: calc((100% - (var(--cols) - 1) * var(--gap)) / var(--cols));
}

.fav {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  min-height: 5rem;
  padding: var(--space-3) var(--space-5) var(--space-3) var(--space-3);
  border-radius: 999px;
}

.fav:nth-child(odd):hover {
  transform: translate(-3px, -3px) rotate(1deg);
}

.label {
  font-size: var(--step-1);
  font-weight: 900;
  line-height: 1.15;
}

.fav .tile {
  border-radius: 50%;
}

@media (max-width: 1000px) {
  .grid {
    --cols: 3;
  }
}

@media (max-width: 700px) {
  .grid {
    --cols: 2;
  }

  .fav {
    flex-direction: column;
    justify-content: center;
    gap: var(--space-3);
    min-height: 8.5rem;
    padding: var(--space-4) var(--space-3);
    border-radius: var(--radius);
    text-align: center;
  }

  .label {
    font-size: var(--step-0);
  }
}
</style>
