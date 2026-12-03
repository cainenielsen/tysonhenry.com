<script setup lang="ts">
import type { Profile } from '~/composables/useProfile'

defineProps<{ profile: Profile }>()
</script>

<template>
  <section
    id="grow-up"
    class="section dreams"
    aria-labelledby="grow-up-title"
  >
    <WaveEdge
      fill="var(--paper-2)"
      position="top"
    />
    <div class="container">
      <SectionHeader
        eyebrow="Big dreams"
        icon="fa6-solid:rocket"
        title="When I grow up I want to be a…"
        heading-id="grow-up-title"
        tone="light"
      />
      <ol class="list">
        <li
          v-for="(d, i) in profile.growUp"
          :key="d.label"
          v-reveal="i * 100"
          class="dream sticker sticker--hover"
        >
          <span
            class="num"
            aria-hidden="true"
          >{{ i + 1 }}</span>
          <span
            class="tile tile--ink"
            aria-hidden="true"
          ><Icon :name="d.icon" /></span>
          <h3><span class="cap">{{ d.label }}</span></h3>
          <p>{{ d.note }}</p>
        </li>
      </ol>
    </div>
    <WaveEdge fill="var(--paper)" />
  </section>
</template>

<style scoped>
.dreams {
  padding-block: calc(var(--section-y) + 2rem);
  background-color: var(--orange-600);
  background-image:
    radial-gradient(circle at 85% 15%, rgb(255 255 255 / 0.2), transparent 35%),
    radial-gradient(circle, rgb(124 45 18 / 0.2) 1.6px, transparent 1.8px);
  background-size: auto, 24px 24px;
}

.dreams :deep(.eyebrow) {
  background: var(--paper);
}

.list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: clamp(1.25rem, 0.8rem + 1.5vw, 2rem);
  margin: 0;
  padding: 0;
  list-style: none;
}

.dream {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-7) var(--space-5) var(--space-6);
  text-align: center;
}

.dream:nth-child(2) {
  rotate: 1.5deg;
}

.dream:nth-child(odd) {
  rotate: -1.5deg;
}

.num {
  position: absolute;
  top: -1.1rem;
  left: 50%;
  display: grid;
  place-items: center;
  width: 2.6rem;
  height: 2.6rem;
  translate: -50% 0;
  border: var(--border);
  border-radius: 50%;
  background: var(--sun);
  font-family: var(--font-title);
  font-size: 1.3rem;
  line-height: 1;
}

.dream .tile {
  width: 4.5rem;
  height: 4.5rem;
  border-radius: 50%;
  font-size: 1.9rem;
}

h3 {
  font-size: var(--step-2);
}

p {
  color: var(--ink-soft);
  font-weight: 600;
}

@media (max-width: 860px) {
  .list {
    grid-template-columns: 1fr;
    max-width: 30rem;
    margin-inline: auto;
    gap: var(--space-7);
  }
}
</style>
