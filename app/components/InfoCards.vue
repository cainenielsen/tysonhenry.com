<script setup lang="ts">
withDefaults(defineProps<{
  items: { label: string, icon: string, note?: string, tag?: string }[]
  /** stack: icon on top, centered · row: icon left · bold: stack on an orange band */
  variant?: 'stack' | 'row' | 'bold'
  /** columns on wide screens; leftover cards are centered */
  cols?: number
}>(), {
  variant: 'stack',
  cols: 3,
})
</script>

<template>
  <ul
    class="info-grid"
    :class="variant"
    :style="{ '--cols': cols }"
  >
    <li
      v-for="item in items"
      :key="item.label"
      class="info card"
    >
      <span
        class="info-icon"
        aria-hidden="true"
      ><Icon :name="item.icon" /></span>
      <div class="info-body">
        <h3>
          {{ item.label }}
          <span
            v-if="item.tag"
            class="tag"
          >{{ item.tag }}</span>
        </h3>
        <p v-if="item.note">
          {{ item.note }}
        </p>
      </div>
    </li>
  </ul>
</template>

<style scoped>
.info-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  --gap: var(--space-5);
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--gap);
}

.info-grid > li {
  width: calc((100% - (var(--cols) - 1) * var(--gap)) / var(--cols));
}

@media (max-width: 900px) {
  .info-grid {
    --cols: 2 !important;
  }
}

@media (max-width: 560px) {
  .info-grid {
    --cols: 1 !important;
  }
}

.info {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: var(--space-4);
  padding: var(--space-6) var(--space-5);
  transition: transform 0.3s var(--ease), box-shadow 0.3s ease;
}

.info:hover {
  transform: translateY(-6px);
  box-shadow: var(--shadow-sm), var(--shadow-lg);
}

.info-icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 4rem;
  height: 4rem;
  border-radius: 50%;
  background: linear-gradient(145deg, var(--orange-400), var(--orange-600));
  color: #fff;
  font-size: 1.75rem;
  box-shadow: 0 0 0 6px var(--orange-100);
}

.info-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

h3 {
  font-size: var(--step-2);
  color: var(--ink);
}

p {
  color: var(--ink-soft);
  line-height: 1.5;
}

.tag {
  display: inline-block;
  vertical-align: middle;
  margin-left: 0.35rem;
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  background: var(--orange-100);
  color: var(--orange-700);
  font-family: var(--font-body);
  font-size: var(--step--1);
  font-weight: 800;
  letter-spacing: 0.02em;
  translate: 0 -0.15em;
}

/* Row: icon on the left, text aligned left */
.row .info {
  flex-direction: row;
  align-items: flex-start;
  text-align: left;
  padding: var(--space-5);
}

.row .info-icon {
  width: 3.25rem;
  height: 3.25rem;
  border-radius: 16px;
  font-size: 1.4rem;
  box-shadow: none;
}

.row h3 {
  font-size: var(--step-1);
  line-height: 1.2;
  padding-top: 0.15rem;
}

/* Bold: white cards on the orange band */
.bold .info {
  border: 0;
  box-shadow: 0 18px 36px -18px rgb(0 0 0 / 0.5);
}

.bold .info-icon {
  background: var(--ink);
  color: var(--orange-400);
  box-shadow: 0 0 0 6px var(--orange-100);
}
</style>
