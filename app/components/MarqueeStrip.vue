<script setup lang="ts">
const props = defineProps<{ items: string[] }>()
// Repeat so the strip is always wider than the screen, then loop half-way
const loop = computed(() => [...props.items, ...props.items])
</script>

<template>
  <div
    class="marquee"
    aria-hidden="true"
  >
    <div class="track">
      <span
        v-for="(item, i) in loop"
        :key="i"
        class="item"
      >
        <span class="cap">{{ item }}</span>
        <Icon
          name="fa6-solid:star"
          class="star"
        />
      </span>
    </div>
  </div>
</template>

<style scoped>
.marquee {
  position: relative;
  z-index: 2;
  overflow: hidden;
  margin-top: -1px;
  padding-block: 0.9rem 1.1rem;
  background: var(--ink);
  color: var(--paper);
}

.track {
  display: flex;
  width: max-content;
  animation: scroll 40s linear infinite;
}

.item {
  display: inline-flex;
  align-items: center;
  gap: 1.25rem;
  padding-right: 1.25rem;
  font-family: var(--font-title);
  font-size: clamp(1.3rem, 1rem + 1vw, 1.9rem);
  line-height: 1;
  white-space: nowrap;
}

.star {
  color: var(--sun);
  font-size: 0.75em;
}

.marquee:hover .track {
  animation-play-state: paused;
}

@keyframes scroll {
  to { transform: translateX(-50%); }
}
</style>
