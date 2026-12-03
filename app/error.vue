<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const notFound = computed(() => props.error.statusCode === 404)

useSeoMeta({
  title: notFound.value ? 'Page not found' : 'Oops!',
  robots: 'noindex',
})
</script>

<template>
  <main class="error dots">
    <div class="card sticker">
      <img
        src="/logo.svg"
        alt=""
        width="88"
        height="88"
      >
      <p class="code">
        {{ error.statusCode }}
      </p>
      <h1>{{ notFound ? 'Uh oh, this page got lost!' : 'Oops, something broke!' }}</h1>
      <p class="msg">
        {{ notFound ? 'It must have wandered off on an adventure.' : 'Try again in a moment.' }}
      </p>
      <button
        type="button"
        class="btn btn--ink"
        @click="clearError({ redirect: '/' })"
      >
        <IconLabel icon="fa6-solid:house">
          Back home
        </IconLabel>
      </button>
    </div>
  </main>
</template>

<style scoped>
.error {
  display: grid;
  place-items: center;
  min-height: 100dvh;
  padding: 1.5rem;
  background-color: var(--orange-500);
}

.card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  max-width: 30rem;
  padding: var(--space-7) var(--space-6);
  text-align: center;
  box-shadow: var(--pop-lg);
}

.code {
  font-family: var(--font-title);
  font-size: 4rem;
  line-height: 1;
  color: var(--orange-500);
  -webkit-text-stroke: 0.06em var(--ink);
  paint-order: stroke fill;
}

h1 {
  font-size: var(--step-2);
}

.msg {
  color: var(--ink-soft);
  font-weight: 600;
}
</style>
