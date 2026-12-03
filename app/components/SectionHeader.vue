<script setup lang="ts">
withDefaults(defineProps<{
  eyebrow: string
  title: string
  icon: string
  lede?: string
  align?: 'center' | 'left'
  tone?: 'default' | 'light'
  /** id for the <h2>, referenced by the section's aria-labelledby */
  headingId?: string
}>(), { align: 'center', tone: 'default' })
</script>

<template>
  <header
    v-reveal
    class="sh"
    :class="[align, tone]"
  >
    <p class="eyebrow">
      <IconLabel :icon="icon">
        {{ eyebrow }}
      </IconLabel>
    </p>
    <h2 :id="headingId">
      <span class="hl">{{ title }}</span>
    </h2>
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
  gap: var(--space-4);
  max-width: 44rem;
  margin: 0 auto clamp(2.5rem, 2rem + 2vw, 3.5rem);
  text-align: center;
}

.sh.left {
  align-items: flex-start;
  margin-inline: 0;
  text-align: left;
}

.eyebrow {
  padding: 0.55rem 1rem;
  border: var(--border);
  border-radius: 999px;
  background: var(--sun);
  box-shadow: var(--pop-sm);
  color: var(--ink);
  font-size: var(--step--1);
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  rotate: -2.5deg;
}

h2 {
  font-size: var(--step-3);
  color: var(--ink);
}

/* Marker highlight behind the title */
.hl {
  padding-inline: 0.12em;
  background: linear-gradient(transparent 58%, var(--orange-300) 58%, var(--orange-300) 90%, transparent 90%);
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}

.lede {
  max-width: 36rem;
  font-size: var(--step-1);
  font-weight: 600;
  color: var(--ink-soft);
}

.light h2 {
  color: var(--white);
  text-shadow: 3px 3px 0 var(--ink);
}

.light .hl {
  background: none;
}

.light .lede {
  color: var(--orange-50);
}
</style>
