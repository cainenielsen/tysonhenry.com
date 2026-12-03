<script setup lang="ts">
const links = [
  { id: 'about', label: 'About', icon: 'fa6-solid:user' },
  { id: 'school', label: 'School', icon: 'fa6-solid:school' },
  { id: 'favorites', label: 'Favorites', icon: 'fa6-solid:heart' },
  { id: 'adventures', label: 'Adventures', icon: 'fa6-solid:map-location-dot' },
  { id: 'grow-up', label: 'Dreams', icon: 'fa6-solid:rocket' },
  { id: 'family', label: 'Family', icon: 'fa6-solid:people-roof' },
  { id: 'photos', label: 'Photos', icon: 'fa6-solid:camera' },
] as const

const active = ref<string>('')
const scrolled = ref(false)
const menuOpen = ref(false)

const onScroll = () => {
  scrolled.value = window.scrollY > 24
}

const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape') menuOpen.value = false
}

let spy: IntersectionObserver | undefined

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKey)

  // Scrollspy: highlight the section crossing the middle of the screen
  spy = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) active.value = entry.target.id
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  )
  for (const l of links) {
    const el = document.getElementById(l.id)
    if (el) spy.observe(el)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKey)
  spy?.disconnect()
})

// Lock page scroll while the mobile menu is open
watch(menuOpen, (open) => {
  document.documentElement.style.overflow = open ? 'hidden' : ''
})
</script>

<template>
  <nav
    class="nav"
    :class="{ scrolled, open: menuOpen }"
    aria-label="Main"
  >
    <div class="bar">
      <a
        href="#top"
        class="brand"
        @click="menuOpen = false"
      >
        <img
          src="/logo.svg"
          alt=""
          width="40"
          height="40"
        >
        <span class="cap">Tyson</span>
      </a>

      <ul class="links">
        <li
          v-for="l in links"
          :key="l.id"
        >
          <a
            :href="`#${l.id}`"
            :class="{ active: active === l.id }"
            :aria-current="active === l.id ? 'location' : undefined"
          >
            <IconLabel :icon="l.icon">{{ l.label }}</IconLabel>
          </a>
        </li>
      </ul>

      <NuxtLink
        to="/maze"
        class="play"
      >
        <IconLabel icon="fa6-solid:gamepad">
          Play
        </IconLabel>
      </NuxtLink>

      <button
        type="button"
        class="menu-btn"
        :aria-expanded="menuOpen"
        aria-controls="mobile-menu"
        @click="menuOpen = !menuOpen"
      >
        <IconLabel :icon="menuOpen ? 'fa6-solid:xmark' : 'fa6-solid:bars'">
          {{ menuOpen ? 'Close' : 'Menu' }}
        </IconLabel>
      </button>
    </div>

    <Transition name="sheet">
      <div
        v-show="menuOpen"
        id="mobile-menu"
        class="sheet"
      >
        <ul>
          <li
            v-for="(l, i) in links"
            :key="l.id"
          >
            <a
              :href="`#${l.id}`"
              :class="{ active: active === l.id }"
              @click="menuOpen = false"
            >
              <span
                class="tile"
                :class="toneAt(i)"
                aria-hidden="true"
              ><Icon :name="l.icon" /></span>
              <span class="cap">{{ l.label }}</span>
            </a>
          </li>
        </ul>
        <NuxtLink
          to="/maze"
          class="sheet-play"
          @click="menuOpen = false"
        >
          <IconLabel icon="fa6-solid:gamepad">
            Play my Treasure Maze
          </IconLabel>
        </NuxtLink>
      </div>
    </Transition>
  </nav>
  <div
    v-if="menuOpen"
    class="scrim"
    aria-hidden="true"
    @click="menuOpen = false"
  />
</template>

<style scoped>
.nav {
  position: fixed;
  z-index: 60;
  top: 0.85rem;
  left: 50%;
  width: min(1180px, 100% - 1.5rem);
  translate: -50% 0;
}

.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: 0.45rem 0.5rem 0.45rem 0.6rem;
  border: var(--border);
  border-radius: 999px;
  background: rgb(255 251 245 / 0.94);
  box-shadow: var(--pop);
  backdrop-filter: blur(8px);
  transition: box-shadow 0.25s ease;
}

.scrolled .bar {
  box-shadow: var(--pop-sm);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding-right: 0.4rem;
  border-radius: 999px;
  font-family: var(--font-title);
  font-size: 1.7rem;
  line-height: 1;
  color: var(--orange-600);
  text-decoration: none;
}

.brand img {
  width: 40px;
  height: 40px;
  transition: rotate 0.3s var(--ease-bounce);
}

.brand:hover img {
  rotate: -10deg;
}

.links {
  display: flex;
  gap: 0.2rem;
}

.links a {
  display: inline-flex;
  align-items: center;
  min-height: 2.6rem;
  padding: 0 0.85rem;
  border: 2px solid transparent;
  border-radius: 999px;
  color: var(--orange-800);
  font-size: 0.95rem;
  font-weight: 800;
  text-decoration: none;
  transition: background 0.2s, border-color 0.2s, color 0.2s;
}

.links a:hover {
  background: var(--orange-100);
  color: var(--orange-900);
}

.links a.active {
  border-color: var(--ink);
  background: var(--sun);
  color: var(--ink);
}

.play {
  display: inline-flex;
  align-items: center;
  min-height: 2.6rem;
  padding: 0 1rem;
  border: var(--border);
  border-radius: 999px;
  background: var(--orange-500);
  color: var(--white);
  font-size: 0.95rem;
  font-weight: 900;
  text-decoration: none;
  box-shadow: var(--pop-sm);
  transition: translate 0.2s var(--ease-bounce), box-shadow 0.2s var(--ease-bounce);
}

.play:hover {
  translate: -1px -1px;
  box-shadow: 4px 4px 0 var(--ink);
}

.sheet-play {
  display: flex;
  justify-content: center;
  margin-top: var(--space-3);
  padding: 0.85rem;
  border: var(--border);
  border-radius: var(--radius);
  background: var(--orange-500);
  color: var(--white);
  font-weight: 900;
  text-decoration: none;
}

.menu-btn {
  display: none;
  align-items: center;
  min-height: 2.75rem;
  padding: 0 1.1rem;
  border: var(--border);
  border-radius: 999px;
  background: var(--ink);
  color: var(--white);
  font: 900 1rem var(--font-body);
  cursor: pointer;
}

/* ----- Mobile sheet ----- */
.sheet {
  margin-top: 0.6rem;
  padding: var(--space-3);
  border: var(--border);
  border-radius: var(--radius-lg);
  background: var(--paper);
  box-shadow: var(--pop);
}

.sheet ul {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-2);
}

.sheet a {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
  min-height: 3.75rem;
  padding: var(--space-2);
  border: 2px solid transparent;
  border-radius: var(--radius);
  color: var(--ink);
  font-size: 1rem;
  font-weight: 900;
  text-decoration: none;
}

.sheet a.active,
.sheet a:hover {
  border-color: var(--ink);
  background: var(--orange-100);
}

.sheet .tile {
  width: 2.5rem;
  height: 2.5rem;
  font-size: 1.05rem;
  border-radius: 14px;
  box-shadow: none;
}

.scrim {
  position: fixed;
  z-index: 55;
  inset: 0;
  background: rgb(42 26 16 / 0.45);
  backdrop-filter: blur(2px);
}

.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 0.2s ease, transform 0.25s var(--ease-bounce);
}

.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.97);
}

@media (max-width: 1080px) {
  .links {
    display: none;
  }

  .menu-btn {
    display: inline-flex;
  }

  .play {
    display: none;
  }
}

@media (min-width: 1081px) {
  .sheet {
    display: none !important;
  }
}
</style>
