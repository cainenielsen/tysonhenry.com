<script setup lang="ts">
const props = defineProps<{ items: string[] }>()
// Repeat so each ribbon is always wider than the screen, then loop half-way
const loop = computed(() => [...props.items, ...props.items])
</script>

<template>
  <div
    class="ribbons"
    aria-hidden="true"
  >
    <!-- Back ribbon: sun yellow, tilted the other way, scrolls in reverse -->
    <div class="ribbon ribbon--back">
      <div class="track reverse">
        <span
          v-for="(item, i) in loop"
          :key="`b${i}`"
          class="item"
        >
          <span class="cap">{{ item }}</span>
          <Icon
            name="fa6-solid:heart"
            class="sep"
          />
        </span>
      </div>
    </div>

    <!-- Front ribbon: ink with cream lettering -->
    <div class="ribbon ribbon--front">
      <div class="track">
        <span
          v-for="(item, i) in loop"
          :key="`f${i}`"
          class="item"
        >
          <span class="cap">{{ item }}</span>
          <Icon
            name="fa6-solid:star"
            class="sep"
          />
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Two crossed ribbons that sit across the hero's bottom edge */
.ribbons {
  position: relative;
  z-index: 3;
  height: clamp(110px, 8vw + 70px, 150px);
  margin-block: calc(clamp(110px, 8vw + 70px, 150px) / -2);
  overflow-x: clip; /* the tilted ribbons are wider than the screen */
  pointer-events: none;
}

.ribbon {
  position: absolute;
  top: 50%;
  left: -5vw;
  width: 110vw;
  overflow: hidden;
  padding-block: 0.85rem;
  border-block: var(--border);
  translate: 0 -50%;
  pointer-events: auto;
}

.ribbon--front {
  rotate: -2.5deg;
  background: var(--ink);
  color: var(--paper);
  box-shadow: 0 6px 0 rgb(42 26 16 / 0.25);
}

.ribbon--back {
  rotate: 2deg;
  background: var(--sun);
  color: var(--ink);
}

.track {
  display: flex;
  width: max-content;
  animation: scroll 45s linear infinite;
}

.track.reverse {
  animation-direction: reverse;
  animation-duration: 60s;
}

.item {
  display: inline-flex;
  align-items: center;
  gap: 1.1rem;
  padding-right: 1.1rem;
  font-family: var(--font-title);
  font-size: clamp(1.2rem, 0.9rem + 1vw, 1.75rem);
  line-height: 1;
  white-space: nowrap;
}

.ribbon--back .item {
  font-size: clamp(1rem, 0.8rem + 0.7vw, 1.35rem);
  opacity: 0.85;
}

.sep {
  font-size: 0.7em;
}

.ribbon--front .sep {
  color: var(--sun);
}

.ribbon--back .sep {
  color: var(--orange-600);
}

.ribbon:hover .track {
  animation-play-state: paused;
}

@keyframes scroll {
  to { transform: translateX(-50%); }
}
</style>
