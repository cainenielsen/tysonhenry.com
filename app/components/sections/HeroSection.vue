<script setup lang="ts">
import type { Profile } from '~/composables/useProfile'

defineProps<{ profile: Profile }>()

// Decorative floating stickers in the background
const floaters = [
  { icon: 'fa6-solid:cubes', x: '6%', y: '22%', size: '2.4rem', delay: '0s', rot: '-12deg' },
  { icon: 'fa6-solid:gamepad', x: '88%', y: '18%', size: '2.8rem', delay: '-2s', rot: '10deg' },
  { icon: 'fa6-solid:paw', x: '80%', y: '78%', size: '2.2rem', delay: '-4s', rot: '-8deg' },
  { icon: 'fa6-solid:dragon', x: '46%', y: '10%', size: '2.4rem', delay: '-1s', rot: '6deg' },
  { icon: 'fa6-solid:mountain', x: '12%', y: '80%', size: '2.6rem', delay: '-3s', rot: '4deg' },
  { icon: 'fa6-solid:star', x: '58%', y: '86%', size: '1.8rem', delay: '-5s', rot: '-14deg' },
]
</script>

<template>
  <section
    class="hero dots"
    aria-labelledby="hero-title"
  >
    <div
      class="floaters"
      aria-hidden="true"
    >
      <span
        v-for="f in floaters"
        :key="f.icon"
        class="floater"
        :style="{ left: f.x, top: f.y, fontSize: f.size, animationDelay: f.delay, rotate: f.rot }"
      ><Icon :name="f.icon" /></span>
    </div>

    <div class="container inner">
      <div class="avatar-wrap">
        <NuxtImg
          :src="profile.avatar"
          alt="Tyson smiling with his backpack on"
          width="360"
          height="360"
          sizes="240px sm:300px md:360px"
          densities="x1 x2"
          format="webp"
          class="avatar"
          :preload="{ fetchPriority: 'high' }"
          loading="eager"
        />
        <span
          class="badge"
          aria-hidden="true"
        ><Icon name="fa6-solid:star" /></span>
      </div>

      <div class="text">
        <p class="hello">
          <IconLabel icon="fa6-solid:hand">
            Hi there, I'm
          </IconLabel>
        </p>
        <h1
          id="hero-title"
          class="name"
        >
          <span>Tyson</span>
          <span>Nielsen</span>
        </h1>
        <p class="tagline">
          {{ profile.tagline }}
        </p>
        <div class="actions">
          <a
            href="#favorites"
            class="btn btn--ink"
          >
            <IconLabel icon="fa6-solid:heart">Things I love</IconLabel>
          </a>
          <a
            href="#photos"
            class="btn btn--paper"
          >
            <IconLabel icon="fa6-solid:camera">See my photos</IconLabel>
          </a>
        </div>
      </div>
    </div>

    <WaveEdge fill="var(--ink)" />
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  padding: clamp(8rem, 6rem + 6vw, 11rem) 0 clamp(6rem, 4rem + 6vw, 9rem);
  background-color: var(--orange-500);
  background-image:
    radial-gradient(circle at 15% 20%, rgb(255 255 255 / 0.22), transparent 40%),
    radial-gradient(circle, rgb(124 45 18 / 0.16) 1.6px, transparent 1.8px);
  background-size: auto, 24px 24px;
}

.floater {
  position: absolute;
  color: rgb(255 255 255 / 0.32);
  animation: float 9s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-18px); }
}

.inner {
  position: relative;
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: clamp(2rem, 1rem + 5vw, 5rem);
}

.avatar-wrap {
  position: relative;
  rotate: -4deg;
}

.avatar {
  width: clamp(220px, 16vw + 140px, 360px);
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
  border: 6px solid var(--ink);
  border-radius: 50%;
  outline: 10px solid var(--white);
  outline-offset: -16px;
  box-shadow: var(--pop-lg);
  background: var(--orange-200);
}

.badge {
  position: absolute;
  right: 2%;
  bottom: 4%;
  display: grid;
  place-items: center;
  width: 4rem;
  height: 4rem;
  border: var(--border);
  border-radius: 50%;
  background: var(--sun);
  color: var(--ink);
  font-size: 1.7rem;
  box-shadow: var(--pop-sm);
  animation: wobble 4s ease-in-out infinite;
}

@keyframes wobble {
  0%, 100% { transform: rotate(-14deg); }
  50% { transform: rotate(14deg) scale(1.1); }
}

.hello {
  display: inline-block;
  padding: 0.55rem 1rem;
  border: var(--border);
  border-radius: 999px;
  background: var(--paper);
  box-shadow: var(--pop-sm);
  font-size: var(--step-1);
  font-weight: 900;
  color: var(--ink);
  rotate: -3deg;
}

.hello :deep(.icon) {
  color: var(--orange-600);
  transform-origin: 70% 80%;
  animation: wave 2.6s ease-in-out infinite;
}

@keyframes wave {
  0%, 60%, 100% { transform: rotate(0); }
  10%, 30% { transform: rotate(18deg); }
  20%, 40% { transform: rotate(-8deg); }
}

/* Sticker lettering: white fill, ink outline, hard ink shadow */
.name {
  display: flex;
  flex-wrap: wrap;
  column-gap: 0.25em;
  margin: var(--space-5) 0 var(--space-4);
  font-size: var(--step-hero);
  line-height: 0.92;
  color: var(--white);
  -webkit-text-stroke: 0.09em var(--ink);
  paint-order: stroke fill;
  text-shadow: 0.07em 0.07em 0 var(--ink);
}

.name span:last-child {
  color: var(--sun);
}

.tagline {
  max-width: 30ch;
  font-size: clamp(1.25rem, 1.05rem + 0.8vw, 1.6rem);
  font-weight: 800;
  line-height: 1.35;
  color: var(--ink);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
  margin-top: var(--space-6);
}

@media (max-width: 820px) {
  .inner {
    grid-template-columns: 1fr;
    justify-items: center;
    text-align: center;
  }

  .name {
    justify-content: center;
  }

  .tagline {
    margin-inline: auto;
  }

  .actions {
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .hero {
    padding-top: 6.5rem;
  }

  .actions {
    flex-direction: column;
    align-items: stretch;
    width: 100%;
  }

  .actions .btn {
    justify-content: center;
  }

  .floater:nth-child(n + 4) {
    display: none;
  }
}
</style>
