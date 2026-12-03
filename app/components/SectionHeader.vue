<script setup lang="ts">
defineProps<{
  eyebrow: string
  title: string
  icon: string
  lede?: string
  light?: boolean
}>()
</script>

<template>
  <header
    class="sh"
    :class="{ light }"
  >
    <p class="eyebrow">
      <Icon
        :name="icon"
        aria-hidden="true"
      />
      {{ eyebrow }}
    </p>
    <h2>{{ title }}</h2>
    <p
      v-if="lede"
      class="lede"
    >
      {{ lede }}
    </p>
  </header>
</template>

<style scoped>
.sh {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: var(--space-3);
  max-width: 40rem;
  margin: 0 auto var(--space-7);
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.35rem 0.9rem;
  border-radius: 999px;
  background: var(--orange-100);
  color: var(--orange-700);
  font-size: var(--step--1);
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

h2 {
  font-size: var(--step-3);
  color: var(--ink);
}

.lede {
  font-size: var(--step-1);
  color: var(--ink-soft);
}

.light .eyebrow {
  background: rgb(255 255 255 / 0.18);
  color: #fff;
}

.light h2 {
  color: #fff;
}

.light .lede {
  color: var(--orange-100);
}
</style>
