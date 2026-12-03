<script setup lang="ts">
withDefaults(defineProps<{
  /** CSS color of the wave (the section it blends into) */
  fill: string
  position?: 'top' | 'bottom'
}>(), { position: 'bottom' })
</script>

<template>
  <svg
    class="wave"
    :class="position"
    viewBox="0 0 1440 80"
    preserveAspectRatio="none"
    aria-hidden="true"
    focusable="false"
  >
    <path
      :fill="fill"
      d="M0 48c120-26 240-38 360-24s240 40 360 40 240-36 360-44 240 10 360 24v36H0z"
    />
  </svg>
</template>

<style scoped>
.wave {
  position: absolute;
  left: 0;
  width: 100%;
  max-width: none;
  height: clamp(36px, 5vw, 72px);
  pointer-events: none;
}

.bottom {
  bottom: -1px;
}

.top {
  top: -1px;
  transform: rotate(180deg);
}
</style>
