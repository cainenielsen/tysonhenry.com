<script setup lang="ts">
defineProps<{
  items: { label: string, icon: string, note?: string }[]
  variant?: 'default' | 'bold'
}>()
</script>

<template>
  <ul
    class="info-grid"
    :class="variant"
  >
    <li
      v-for="item in items"
      :key="item.label"
      class="info card"
    >
      <span class="info-icon"><Icon :name="item.icon" /></span>
      <h3>{{ item.label }}</h3>
      <p v-if="item.note">
        {{ item.note }}
      </p>
    </li>
  </ul>
</template>

<style scoped>
.info-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 1.25rem;
}

.info {
  padding: 1.75rem 1.5rem;
  text-align: center;
  transition: transform 0.2s ease;
}

.info:hover {
  transform: translateY(-5px);
}

.info-icon {
  display: inline-grid;
  place-items: center;
  width: 4.25rem;
  height: 4.25rem;
  border-radius: 50%;
  background: var(--orange-500);
  color: #fff;
  font-size: 1.9rem;
  margin-bottom: 0.9rem;
  box-shadow: 0 0 0 6px var(--orange-100);
}

h3 {
  font-size: 1.6rem;
  color: var(--ink);
}

p {
  margin: 0.4rem 0 0;
  color: var(--ink-soft);
}

.bold .info {
  border-color: transparent;
  box-shadow: 0 14px 30px -14px rgb(0 0 0 / 0.45);
}

.bold .info-icon {
  background: var(--ink);
  color: var(--orange-400);
  box-shadow: 0 0 0 6px var(--orange-200);
}
</style>
