<script setup lang="ts">
const links = [
  { href: '#about', label: 'About', icon: 'fa6-solid:user' },
  { href: '#school', label: 'School', icon: 'fa6-solid:school' },
  { href: '#favorites', label: 'Favorites', icon: 'fa6-solid:heart' },
  { href: '#adventures', label: 'Adventures', icon: 'fa6-solid:map-location-dot' },
  { href: '#grow-up', label: 'Dreams', icon: 'fa6-solid:rocket' },
  { href: '#family', label: 'Family', icon: 'fa6-solid:people-roof' },
  { href: '#photos', label: 'Photos', icon: 'fa6-solid:camera' },
]

const scrolled = ref(false)
const onScroll = () => {
  scrolled.value = window.scrollY > 20
}
onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <nav
    class="nav"
    :class="{ scrolled }"
    aria-label="Main"
  >
    <div class="container nav-inner">
      <a
        href="#top"
        class="brand"
      >
        <img
          src="/logo.svg"
          alt=""
          width="36"
          height="36"
        >
        <span>Tyson</span>
      </a>
      <ul>
        <li
          v-for="l in links"
          :key="l.href"
        >
          <a
            :href="l.href"
            :aria-label="l.label"
          >
            <Icon
              :name="l.icon"
              aria-hidden="true"
            />
            <span class="label">{{ l.label }}</span>
          </a>
        </li>
      </ul>
    </div>
  </nav>
</template>

<style scoped>
.nav {
  position: fixed;
  inset: 0 0 auto;
  z-index: 50;
  padding-block: 0.9rem;
  transition: background 0.25s ease, box-shadow 0.25s ease, padding 0.25s ease;
}

.nav.scrolled {
  background: rgb(255 250 245 / 0.9);
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 20px -10px rgb(194 65 12 / 0.35);
  padding-block: 0.55rem;
}

.nav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  font-family: var(--font-title);
  font-size: 1.75rem;
  color: var(--orange-500);
  text-decoration: none;
}

ul {
  list-style: none;
  display: flex;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
}

ul a {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.8rem;
  border-radius: 999px;
  color: var(--orange-800);
  font-weight: 800;
  text-decoration: none;
  font-size: 0.95rem;
  transition: background 0.2s ease, color 0.2s ease;
}

ul a:hover {
  background: var(--orange-500);
  color: #fff;
}

@media (max-width: 960px) {
  .label {
    display: none;
  }
  ul a {
    padding: 0.55rem;
    font-size: 1.1rem;
  }
}

@media (max-width: 480px) {
  .brand span {
    display: none;
  }
  ul a {
    padding: 0.45rem;
  }
}
</style>
