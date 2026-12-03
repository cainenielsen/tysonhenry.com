<script setup lang="ts">
import type { Profile } from '~/composables/useProfile'

defineProps<{ profile: Profile }>()
</script>

<template>
  <section
    id="school"
    class="section section--paper2 dots"
    aria-labelledby="school-title"
  >
    <WaveEdge
      fill="var(--paper)"
      position="top"
    />
    <div class="container">
      <SectionHeader
        :eyebrow="profile.grade"
        icon="fa6-solid:school"
        title="School days"
        heading-id="school-title"
        :lede="profile.school.intro"
      />

      <h3
        v-reveal
        class="sub"
      >
        <IconLabel icon="fa6-solid:star">
          My favorite subjects
        </IconLabel>
      </h3>
      <InfoCards
        :items="profile.school.subjects"
        variant="row"
        :cols="3"
      />

      <ul class="facts">
        <li
          v-for="(f, i) in profile.school.facts"
          :key="f.label"
          v-reveal="i * 80"
          class="fact"
        >
          <span
            class="tile tile--sun"
            aria-hidden="true"
          ><Icon :name="f.icon" /></span>
          <span class="fact-text">
            <span class="label"><span class="cap">{{ f.label }}</span></span>
            <span class="note">{{ f.note }}</span>
          </span>
        </li>
      </ul>
    </div>
    <WaveEdge fill="var(--paper)" />
  </section>
</template>

<style scoped>
.sub {
  margin-bottom: var(--space-5);
  font-size: var(--step-2);
  text-align: center;
  color: var(--orange-700);
}

.facts {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: clamp(1rem, 0.6rem + 1.2vw, 1.75rem);
  margin-top: clamp(2.5rem, 2rem + 2vw, 3.5rem);
}

.fact {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-5);
  border: var(--border);
  border-radius: var(--radius);
  background: var(--ink);
  color: var(--paper);
  box-shadow: 6px 6px 0 var(--orange-500);
  transition: transform 0.25s var(--ease-bounce), box-shadow 0.25s var(--ease-bounce);
}

.fact:hover {
  transform: translate(-3px, -3px) rotate(0.8deg);
  box-shadow: 9px 9px 0 var(--orange-500);
}

.fact .tile {
  border-color: var(--paper);
  box-shadow: none;
}

.fact-text {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  min-width: 0;
}

.label {
  font-size: 0.75rem;
  font-weight: 900;
  letter-spacing: 0.12em;
  line-height: 1;
  text-transform: uppercase;
  color: var(--orange-300);
}

.note {
  font-size: var(--step-0);
  font-weight: 800;
  line-height: 1.3;
}

@media (max-width: 1000px) {
  .facts {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .facts {
    grid-template-columns: 1fr;
  }
}
</style>
