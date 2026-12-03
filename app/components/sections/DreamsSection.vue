<script setup lang="ts">
import type { Profile } from '~/composables/useProfile'

defineProps<{ profile: Profile }>()
</script>

<template>
  <section
    id="grow-up"
    class="section dreams wave-top wave-top--flip"
    aria-labelledby="grow-up-title"
  >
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

      <NuxtLink
        v-reveal
        to="/maze"
        class="play sticker sticker--hover"
      >
        <span
          class="tile tile--sun"
          aria-hidden="true"
        ><Icon name="fa6-solid:gamepad" /></span>
        <span class="play-text">
          <span class="play-kicker cap">Already making games!</span>
          <span class="play-title cap">Play my Treasure Maze</span>
          <span class="play-note">An endless dungeon full of treasure. How high can you score?</span>
        </span>
        <span
          class="play-go"
          aria-hidden="true"
        ><Icon name="fa6-solid:play" /></span>
      </NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.dreams {
  padding-bottom: calc(var(--section-y) + 1rem);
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

/* Link to the maze game */
.play {
  display: flex;
  align-items: center;
  gap: var(--space-5);
  max-width: 44rem;
  margin: clamp(2.5rem, 2rem + 2vw, 3.5rem) auto 0;
  padding: var(--space-5);
  background: var(--ink);
  color: var(--paper);
  text-decoration: none;
  rotate: -1deg;
}

.play .tile {
  width: 4rem;
  height: 4rem;
  font-size: 1.8rem;
}

.play-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.35rem;
}

.play-kicker {
  color: var(--sun);
  font-size: var(--step--1);
  font-weight: 900;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.play-title {
  font-family: var(--font-title);
  font-size: var(--step-2);
  line-height: 1.1;
}

.play-note {
  color: var(--orange-200);
  font-weight: 700;
  line-height: 1.4;
}

.play-go {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 3.25rem;
  height: 3.25rem;
  border: var(--border);
  border-color: var(--paper);
  border-radius: 50%;
  background: var(--orange-500);
  color: var(--white);
  font-size: 1.1rem;
}

@media (max-width: 860px) {
  .list {
    grid-template-columns: 1fr;
    max-width: 30rem;
    margin-inline: auto;
    gap: var(--space-7);
  }

  .play-go {
    display: none;
  }
}
</style>
