<script setup lang="ts">
import type { Profile } from '~/composables/useProfile'

const props = defineProps<{ profile: Profile }>()

const age = useAge(props.profile.birthYear, props.profile.birthMonth)

const stats = computed(() => [
  { label: 'Age', value: String(age.value), icon: 'fa6-solid:cake-candles', tone: '' },
  { label: 'Grade', value: props.profile.grade.replace(/ grade$/i, ''), icon: 'fa6-solid:graduation-cap', tone: 'tile--sun' },
  { label: 'Home', value: props.profile.home, icon: 'fa6-solid:location-dot', tone: 'tile--peach' },
  { label: 'Birthday', value: monthName(props.profile.birthMonth), icon: 'fa6-solid:gift', tone: 'tile--ink' },
])
</script>

<template>
  <section
    id="about"
    class="section about-section"
    aria-labelledby="about-title"
  >
    <div class="container about">
      <div class="text">
        <SectionHeader
          eyebrow="About me"
          icon="fa6-solid:user-astronaut"
          title="Nice to meet you!"
          align="left"
          heading-id="about-title"
        />
        <p
          v-for="(p, i) in profile.about"
          :key="i"
          v-reveal="i * 80"
          class="para"
        >
          {{ p }}
        </p>

        <dl class="stats">
          <div
            v-for="(s, i) in stats"
            :key="s.label"
            v-reveal="i * 70"
            class="stat sticker sticker--hover"
          >
            <dt>
              <span
                class="tile"
                :class="s.tone"
                aria-hidden="true"
              ><Icon :name="s.icon" /></span>
              <span class="cap">{{ s.label }}</span>
            </dt>
            <dd><span class="cap">{{ s.value }}</span></dd>
          </div>
        </dl>
      </div>

      <figure
        v-reveal="120"
        class="photo polaroid"
      >
        <NuxtImg
          src="/images/photos/summit.jpg"
          alt="Tyson sitting on top of a big granite boulder"
          width="500"
          height="500"
          sizes="xs:90vw md:500px"
          format="webp"
          loading="lazy"
        />
        <figcaption>King of the rock!</figcaption>
      </figure>
    </div>
  </section>
</template>

<style scoped>
/* Extra room for the ribbons crossing the top edge */
.about-section {
  padding-top: calc(var(--section-y) + 3rem);
}

.about {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: clamp(2.5rem, 1rem + 5vw, 5.5rem);
  align-items: center;
}

.text {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.text :deep(.sh) {
  margin-bottom: var(--space-2);
}

.para {
  font-size: var(--step-1);
  line-height: 1.6;
}

.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-4);
  margin: var(--space-5) 0 0;
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.45rem;
  padding: var(--space-4) var(--space-3);
  text-align: center;
}

.stat .tile {
  width: 2.75rem;
  height: 2.75rem;
  font-size: 1.15rem;
  border-radius: 50%;
}

.stat dt {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  font-size: 0.75rem;
  font-weight: 900;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink-soft);
}

.stat dd {
  margin: 0;
  font-family: var(--font-title);
  font-size: var(--step-2);
  line-height: 1;
}

.photo {
  margin: 0;
  rotate: 3deg;
}

figcaption {
  padding: 0.8rem 0.2rem 0.2rem;
  font-family: var(--font-title);
  font-size: var(--step-1);
  text-align: center;
}

@media (max-width: 860px) {
  .about {
    grid-template-columns: 1fr;
  }

  .photo {
    width: min(420px, 90%);
    margin-inline: auto;
  }
}

@media (max-width: 560px) {
  .stats {
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-3);
  }

  .stat {
    display: grid;
    grid-template-columns: auto 1fr;
    grid-template-rows: auto auto;
    column-gap: var(--space-3);
    row-gap: 0.4rem;
    align-items: center;
    padding: var(--space-3);
    text-align: left;
  }

  .stat dt {
    display: contents;
  }

  .stat .tile {
    grid-row: span 2;
  }

  .stat dt .cap {
    align-self: end;
  }

  .stat dd {
    grid-column: 2;
    align-self: start;
  }
}
</style>
