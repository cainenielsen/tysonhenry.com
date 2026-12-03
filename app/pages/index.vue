<script setup lang="ts">
const { data: tyson } = await useAsyncData('profile', () =>
  queryCollection('profile').first(),
)

if (!tyson.value) {
  throw createError({ statusCode: 500, statusMessage: 'Profile data missing (content/tyson.yml)', fatal: true })
}

// Age from birth year + month only. Computed at build time, then refreshed in
// the browser so it stays right between rebuilds.
function ageNow(year: number, month: number, now = new Date()) {
  const age = now.getFullYear() - year
  return now.getMonth() + 1 >= month ? age : age - 1
}
const age = ref(ageNow(tyson.value.birthYear, tyson.value.birthMonth))
onMounted(() => {
  age.value = ageNow(tyson.value!.birthYear, tyson.value!.birthMonth)
})

const birthMonthName = computed(() =>
  new Date(2000, tyson.value!.birthMonth - 1, 1).toLocaleString('en-US', { month: 'long' }),
)

const year = new Date().getFullYear()

useSeoMeta({
  title: 'Tyson Nielsen',
  description: tyson.value.tagline,
})
</script>

<template>
  <div v-if="tyson">
    <SiteNav />

    <main id="top">
      <!-- Hero -->
      <header class="hero">
        <div class="blob blob-1" aria-hidden="true" />
        <div class="container hero-inner">
          <div class="avatar-wrap">
            <NuxtImg
              :src="tyson.avatar"
              alt="Tyson smiling with his backpack on"
              width="320"
              height="320"
              sizes="220px md:320px"
              format="webp"
              class="avatar"
              preload
            />
            <span class="avatar-badge" aria-hidden="true">
              <Icon name="fa6-solid:star" />
            </span>
          </div>
          <div class="hero-text">
            <p class="hello">
              <Icon name="fa6-solid:hand" /> Hi, I'm
            </p>
            <h1 class="name">
              {{ tyson.name }}
            </h1>
            <p class="tagline">
              {{ tyson.tagline }}
            </p>
            <ul class="chips">
              <li><Icon name="fa6-solid:cake-candles" /> {{ age }} years old</li>
              <li><Icon name="fa6-solid:school" /> {{ tyson.grade }}</li>
              <li><Icon name="fa6-solid:location-dot" /> {{ tyson.home }}</li>
              <li><Icon name="fa6-solid:gift" /> Birthday in {{ birthMonthName }}</li>
            </ul>
          </div>
        </div>
      </header>

      <!-- About -->
      <section
        id="about"
        class="section"
      >
        <div class="container about">
          <div>
            <h2 class="section-title">
              <Icon name="fa6-solid:user-astronaut" /> About me
            </h2>
            <p
              v-for="(p, i) in tyson.about"
              :key="i"
              class="about-text"
            >
              {{ p }}
            </p>
          </div>
          <NuxtImg
            src="/images/photos/summit.jpg"
            alt="Tyson sitting on top of a big granite boulder"
            width="480"
            height="478"
            sizes="xs:100vw md:480px"
            format="webp"
            class="about-photo card"
            loading="lazy"
          />
        </div>
      </section>

      <!-- Favorites -->
      <section
        id="favorites"
        class="section tinted"
      >
        <div class="container">
          <h2 class="section-title">
            <Icon name="fa6-solid:heart" /> Things I love
          </h2>
          <ul class="fav-grid">
            <li
              v-for="f in tyson.favorites"
              :key="f.label"
              class="fav card"
            >
              <span class="fav-icon"><Icon :name="f.icon" /></span>
              <span>{{ f.label }}</span>
            </li>
          </ul>
        </div>
      </section>

      <!-- Adventures -->
      <section
        id="adventures"
        class="section"
      >
        <div class="container">
          <h2 class="section-title">
            <Icon name="fa6-solid:map-location-dot" /> My adventures
          </h2>
          <InfoCards :items="tyson.adventures" />
        </div>
      </section>

      <!-- When I grow up -->
      <section
        id="grow-up"
        class="section grow"
      >
        <div class="container">
          <h2 class="section-title light">
            <Icon name="fa6-solid:rocket" /> When I grow up I want to be a…
          </h2>
          <InfoCards
            :items="tyson.growUp"
            variant="bold"
          />
        </div>
      </section>

      <!-- Family -->
      <section
        id="family"
        class="section"
      >
        <div class="container family">
          <NuxtImg
            :src="tyson.familyPhoto"
            alt="Tyson with his mom and dad, making a peace sign"
            width="480"
            height="480"
            sizes="xs:100vw md:480px"
            format="webp"
            class="family-photo card"
            loading="lazy"
          />
          <div>
            <h2 class="section-title">
              <Icon name="fa6-solid:people-roof" /> My family
            </h2>
            <ul class="family-list">
              <li
                v-for="m in tyson.family"
                :key="m.label"
              >
                <span class="fam-icon"><Icon :name="m.icon" /></span>
                <span>
                  <strong>{{ m.label }}</strong>
                  <span
                    v-if="m.note"
                    class="fam-note"
                  >{{ m.note }}</span>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- Gallery -->
      <section
        id="photos"
        class="section tinted"
      >
        <div class="container">
          <h2 class="section-title">
            <Icon name="fa6-solid:camera" /> Photos
          </h2>
          <PhotoGallery :photos="tyson.gallery" />
        </div>
      </section>
    </main>

    <footer class="footer">
      <div class="container">
        <p>
          <Icon name="fa6-solid:heart" class="beat" /> Made with love by Mom &amp; Dad · © {{ year }} Tyson Nielsen
        </p>
        <a
          href="#top"
          class="to-top"
        ><Icon name="fa6-solid:arrow-up" /> Back to top</a>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  padding: clamp(7rem, 14vw, 9rem) 0 clamp(4rem, 9vw, 6rem);
  background:
    radial-gradient(circle at 15% 20%, var(--orange-200), transparent 45%),
    linear-gradient(160deg, var(--orange-100), var(--paper) 70%);
}

.blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(2px);
  opacity: 0.55;
}
.blob-1 {
  width: 340px;
  height: 340px;
  background: var(--orange-300);
  right: -90px;
  top: -80px;
}

.hero-inner {
  position: relative;
  display: flex;
  align-items: center;
  gap: clamp(2rem, 5vw, 4rem);
  flex-wrap: wrap;
  justify-content: center;
}

.avatar-wrap {
  position: relative;
  flex-shrink: 0;
}

.avatar {
  width: clamp(200px, 30vw, 300px);
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 50%;
  border: 8px solid #fff;
  box-shadow: 0 0 0 6px var(--orange-500), var(--shadow);
}

.avatar-badge {
  position: absolute;
  right: 6%;
  bottom: 6%;
  display: grid;
  place-items: center;
  width: 3.25rem;
  height: 3.25rem;
  border-radius: 50%;
  background: var(--orange-500);
  color: #fff;
  font-size: 1.4rem;
  border: 4px solid #fff;
  animation: wobble 4s ease-in-out infinite;
}

@keyframes wobble {
  0%, 100% { transform: rotate(-12deg); }
  50% { transform: rotate(12deg) scale(1.08); }
}

.hero-text {
  max-width: 34rem;
}

.hello {
  margin: 0;
  font-weight: 800;
  font-size: 1.25rem;
  color: var(--orange-700);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.name {
  font-size: clamp(3.25rem, 11vw, 6rem);
  color: var(--orange-500);
  text-shadow: 4px 4px 0 var(--orange-200), 8px 8px 0 rgb(194 65 12 / 0.15);
  margin-block: 0.15em 0.2em;
}

.tagline {
  margin: 0 0 1.5rem;
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--ink-soft);
}

.chips {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.chips li {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 0.95rem;
  background: #fff;
  border: 2px solid var(--orange-200);
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.95rem;
}

.chips li svg {
  color: var(--orange-500);
}

/* About */
.about {
  display: grid;
  grid-template-columns: 1.3fr 1fr;
  gap: clamp(2rem, 5vw, 4rem);
  align-items: center;
}

.about-text {
  font-size: 1.2rem;
  margin: 0 0 1rem;
}

.about-photo {
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
  transform: rotate(2deg);
}

/* Favorites */
.tinted {
  background: var(--orange-50);
}

.fav-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 1rem;
}

.fav {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.6rem;
  padding: 1.35rem 0.75rem;
  font-weight: 800;
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.fav:hover {
  transform: translateY(-4px) rotate(-1.5deg);
  border-color: var(--orange-400);
}

.fav-icon {
  display: grid;
  place-items: center;
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 16px;
  background: var(--orange-100);
  color: var(--orange-600);
  font-size: 1.6rem;
}

/* Grow up */
.grow {
  background:
    radial-gradient(circle at 85% 15%, rgb(255 255 255 / 0.18), transparent 40%),
    linear-gradient(135deg, var(--orange-500), var(--orange-700));
}

.section-title.light,
.section-title.light svg {
  color: #fff;
}

/* Family */
.family {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: clamp(2rem, 5vw, 4rem);
  align-items: center;
}

.family-photo {
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
  transform: rotate(-2deg);
}

.family-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 0.9rem;
}

.family-list li {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.85rem 1rem;
  background: var(--orange-50);
  border: 2px solid var(--orange-100);
  border-radius: 18px;
}

.family-list strong {
  display: block;
  font-size: 1.1rem;
}

.fam-icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  background: var(--orange-500);
  color: #fff;
  font-size: 1.2rem;
}

.fam-note {
  color: var(--ink-soft);
  font-size: 0.95rem;
}

/* Footer */
.footer {
  background: var(--ink);
  color: var(--orange-100);
  padding: 2rem 0;
  font-weight: 600;
}

.footer .container {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: space-between;
  align-items: center;
}

.footer p {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.footer .beat {
  color: var(--orange-400);
  animation: beat 1.6s ease-in-out infinite;
}

@keyframes beat {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.25); }
}

.to-top {
  color: var(--orange-300);
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}

.to-top:hover {
  color: #fff;
}

@media (max-width: 760px) {
  .hero-text {
    text-align: center;
  }
  .hello,
  .chips {
    justify-content: center;
  }
  .about,
  .family {
    grid-template-columns: 1fr;
  }
  .family-photo {
    order: 2;
  }
}
</style>
