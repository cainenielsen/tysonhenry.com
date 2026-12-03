<script setup lang="ts">
import type { ProfileItem } from '~/composables/useProfile'

withDefaults(defineProps<{
  items: ProfileItem[]
  /** row: icon left · stack: icon on top · postcard: stamped travel card */
  variant?: 'row' | 'stack' | 'postcard'
  /** columns on wide screens; leftover cards are centered */
  cols?: number
}>(), {
  variant: 'stack',
  cols: 3,
})

const tones = ['', 'tile--sun', 'tile--peach', 'tile--ink'] as const
</script>

<template>
  <ul
    class="cards"
    :class="variant"
    :style="{ '--cols': cols }"
  >
    <li
      v-for="(item, i) in items"
      :key="item.label"
      v-reveal="(i % cols) * 80"
      class="card sticker sticker--hover"
    >
      <span
        class="tile"
        :class="tones[i % tones.length]"
        aria-hidden="true"
      ><Icon :name="item.icon" /></span>
      <div class="body">
        <h3 class="title">
          <span class="cap">{{ item.label }}</span>
          <span
            v-if="item.tag"
            class="tag"
          ><span class="cap">{{ item.tag }}</span></span>
        </h3>
        <p
          v-if="item.note"
          class="note"
        >
          {{ item.note }}
        </p>
      </div>
    </li>
  </ul>
</template>

<style scoped>
.cards {
  --gap: clamp(1rem, 0.6rem + 1.2vw, 1.75rem);
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--gap);
}

.cards > li {
  width: calc((100% - (var(--cols) - 1) * var(--gap)) / var(--cols));
}

.card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-6) var(--space-5);
  text-align: center;
}

.card .tile {
  width: 4.25rem;
  height: 4.25rem;
  border-radius: 50%;
  font-size: 1.8rem;
}

.body {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  font-size: var(--step-2);
  line-height: 1.1;
}

.tag {
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.6rem;
  border: 2px solid var(--ink);
  border-radius: 999px;
  background: var(--orange-100);
  color: var(--orange-800);
  font-family: var(--font-body);
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.note {
  color: var(--ink-soft);
  font-weight: 600;
  line-height: 1.5;
}

/* ----- Row: icon left, text left ----- */
.row .card {
  flex-direction: row;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-5);
  text-align: left;
}

.row .card .tile {
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 16px;
  font-size: 1.45rem;
}

.row .title {
  justify-content: flex-start;
  font-size: var(--step-1);
}

.row .body {
  gap: var(--space-2);
}

/* ----- Postcard: dashed stamp border inside ----- */
.postcard .card {
  position: relative;
  padding: var(--space-6) var(--space-5) var(--space-5);
  background:
    repeating-linear-gradient(-45deg, transparent 0 10px, rgb(249 115 22 / 0.06) 10px 20px),
    var(--white);
}

.postcard .card::after {
  content: '';
  position: absolute;
  inset: 8px;
  border: 2px dashed var(--orange-300);
  border-radius: calc(var(--radius) - 8px);
  pointer-events: none;
}

.postcard .card .tile {
  rotate: -8deg;
}

@media (max-width: 900px) {
  .cards {
    --cols: 2 !important;
  }
}

@media (max-width: 600px) {
  .cards {
    --cols: 1 !important;
  }

  .stack .card,
  .postcard .card {
    flex-direction: row;
    padding: var(--space-5);
    text-align: left;
  }

  .stack .card .tile,
  .postcard .card .tile {
    width: 3.5rem;
    height: 3.5rem;
    font-size: 1.45rem;
  }

  .stack .title,
  .postcard .title {
    justify-content: flex-start;
    font-size: var(--step-1);
  }

  .body {
    gap: var(--space-2);
  }
}
</style>
