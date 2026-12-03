<script setup lang="ts">
defineProps<{ icon: string }>()
</script>

<template>
  <span class="il">
    <Icon
      :name="icon"
      aria-hidden="true"
    />
    <span class="cap"><slot /></span>
  </span>
</template>

<style scoped>
.il {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  line-height: 1.1;
}
</style>
