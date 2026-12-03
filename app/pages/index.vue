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

const stats = computed(() => [
  { label: 'Age', value: String(age.value), icon: 'fa6-solid:cake-candles' },
  { label: 'Grade', value: tyson.value!.grade.replace(/ grade$/i, ''), icon: 'fa6-solid:graduation-cap' },
  { label: 'Home', value: tyson.value!.home, icon: 'fa6-solid:location-dot' },
  { label: 'Birthday', value: birthMonthName.value, icon: 'fa6-solid:gift' },
])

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
      <section class="hero">
        <div class="container hero-inner">
          <div class="avatar-wrap">
            <NuxtImg
              :src="tyson.avatar"
              alt="Tyson smiling with his backpack on"
              width="340"
              height="340"
              sizes="240px md:340px"
              format="webp"
              class="avatar"
              preload
            />
            <span
              class="avatar-badge"
              aria-hidden="true"
            >
              <Icon name="fa6-solid:star" />
            </span>
          </div>

          <div class="hero-text">
            <p class="hello">
              <Icon
                name="fa6-solid:hand"
                class="wave"
                aria-hidden="true"
              />
              Hi there, I'm
            </p>
            <h1 class="name">
              {{ tyson.name }}
            </h1>
            <p class="tagline">
              {{ tyson.tagline }}
            </p>
            <div class="hero-actions">
              <a
                href="#favorites"
                class="btn btn--primary"
              >
                <Icon
                  name="fa6-solid:heart"
                  aria-hidden="true"
                /> Things I love
              </a>
              <a
                href="#photos"
                class="btn btn--ghost"
              >
                <Icon
                  name="fa6-solid:camera"
                  aria-hidden="true"
                /> See my photos
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- About -->
      <section
        id="about"
        class="section"
      >
        <div class="container about">
          <div class="about-text">
            <SectionHeader
              eyebrow="About me"
              icon="fa6-solid:user-astronaut"
              title="Nice to meet you!"
              class="left"
            />
            <p
              v-for="(p, i) in tyson.about"
              :key="i"
            >
              {{ p }}
            </p>
            <dl class="stats">
              <div
                v-for="s in stats"
                :key="s.label"
                class="stat"
              >
                <dt>
                  <Icon
                    :name="s.icon"
                    aria-hidden="true"
                  /> {{ s.label }}
                </dt>
                <dd>{{ s.value }}</dd>
              </div>
            </dl>
          </div>
          <NuxtImg
            src="/images/photos/summit.jpg"
            alt="Tyson sitting on top of a big granite boulder"
            width="480"
            height="478"
            sizes="xs:100vw md:480px"
            format="webp"
            class="about-photo photo-frame"
            loading="lazy"
          />
        </div>
      </section>

      <!-- School -->
      <section
        id="school"
        class="section section--tinted"
      >
        <div class="container">
          <SectionHeader
            :eyebrow="tyson.grade"
            icon="fa6-solid:school"
            title="School days"
            :lede="tyson.school.intro"
          />
          <h3 class="sub-title">
            My favorite subjects
          </h3>
          <InfoCards
            :items="tyson.school.subjects"
            variant="row"
            :cols="3"
          />
          <ul class="school-facts">
            <li
              v-for="f in tyson.school.facts"
              :key="f.label"
            >
              <span
                class="sf-icon"
                aria-hidden="true"
              ><Icon :name="f.icon" /></span>
              <span class="sf-text">
                <span class="sf-label">{{ f.label }}</span>
                <span class="sf-note">{{ f.note }}</span>
              </span>
            </li>
          </ul>
        </div>
      </section>

      <!-- Favorites -->
      <section
        id="favorites"
        class="section"
      >
        <div class="container">
          <SectionHeader
            eyebrow="Favorites"
            icon="fa6-solid:heart"
            title="Things I love"
            lede="Building, exploring, imagining — and lots of orange!"
          />
          <ul class="fav-grid">
            <li
              v-for="f in tyson.favorites"
              :key="f.label"
              class="fav"
            >
              <span
                class="fav-icon"
                aria-hidden="true"
              ><Icon :name="f.icon" /></span>
              <span class="fav-label">{{ f.label }}</span>
            </li>
          </ul>
        </div>
      </section>

      <!-- Adventures -->
      <section
        id="adventures"
        class="section section--tinted"
      >
        <div class="container">
          <SectionHeader
            eyebrow="Adventures"
            icon="fa6-solid:map-location-dot"
            title="Places I've explored"
          />
          <InfoCards
            :items="tyson.adventures"
            :cols="4"
          />
        </div>
      </section>

      <!-- When I grow up -->
      <section
        id="grow-up"
        class="section grow"
      >
        <div class="container">
          <SectionHeader
            eyebrow="Big dreams"
            icon="fa6-solid:rocket"
            title="When I grow up I want to be a…"
            light
          />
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
        <div class="container">
          <SectionHeader
            eyebrow="Family"
            icon="fa6-solid:people-roof"
            title="My crew"
            lede="The people (and furry friends) I love most."
          />
          <div class="family">
            <NuxtImg
              :src="tyson.familyPhoto"
              alt="Tyson with his mom and dad, making a peace sign"
              width="460"
              height="460"
              sizes="xs:100vw md:460px"
              format="webp"
              class="family-photo photo-frame"
              loading="lazy"
            />
            <InfoCards
              :items="tyson.family"
              variant="row"
              :cols="1"
            />
          </div>
        </div>
      </section>

      <!-- Gallery -->
      <section
        id="photos"
        class="section section--tinted"
      >
        <div class="container">
          <SectionHeader
            eyebrow="Photos"
            icon="fa6-solid:camera"
            title="Snapshots"
            lede="Tap a photo to see it bigger."
          />
          <PhotoGallery :photos="tyson.gallery" />
        </div>
      </section>
    </main>

    <footer class="footer">
      <div class="container footer-inner">
        <a
          href="#top"
          class="footer-brand"
        >
          <img
            src="/logo.svg"
            alt=""
            width="40"
            height="40"
          >
          <span>Tyson Nielsen</span>
        </a>
        <p>
          <Icon
            name="fa6-solid:heart"
            class="beat"
            aria-hidden="true"
          />
          Made with love by Mom &amp; Dad · © {{ year }}
        </p>
        <a
          href="#top"
          class="to-top"
        ><Icon
          name="fa6-solid:arrow-up"
          aria-hidden="true"
        /> Back to top</a>
      </div>
    </footer>
  </div>
</template>

<style scoped>
/* ---------- Hero ---------- */
.hero {
  position: relative;
  overflow: hidden;
  padding: clamp(7.5rem, 6rem + 6vw, 10rem) 0 clamp(4.5rem, 3rem + 5vw, 7rem);
  background:
    radial-gradient(circle at 94% 55%, var(--orange-200) 0 150px, transparent 151px),
    radial-gradient(circle at 10% 90%, var(--orange-100) 0 140px, transparent 141px),
    radial-gradient(circle, rgb(249 115 22 / 0.1) 1.5px, transparent 1.6px) 0 0 / 22px 22px,
    linear-gradient(170deg, var(--orange-100), var(--paper) 75%);
}

.hero-inner {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: clamp(2rem, 1rem + 5vw, 5rem);
}

.avatar-wrap {
  position: relative;
}

.avatar {
  width: clamp(220px, 18vw + 120px, 340px);
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 50%;
  border: 8px solid #fff;
  box-shadow: 0 0 0 8px var(--orange-500), var(--shadow-lg);
}

.avatar-badge {
  position: absolute;
  right: 4%;
  bottom: 6%;
  display: grid;
  place-items: center;
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 50%;
  background: var(--sun);
  color: var(--orange-800);
  font-size: 1.5rem;
  border: 4px solid #fff;
  box-shadow: var(--shadow);
  animation: wobble 4s ease-in-out infinite;
}

@keyframes wobble {
  0%, 100% { transform: rotate(-12deg); }
  50% { transform: rotate(12deg) scale(1.08); }
}

.hello {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 800;
  font-size: var(--step-1);
  color: var(--orange-700);
}

.wave {
  transform-origin: 70% 80%;
  animation: wave 2.4s ease-in-out infinite;
}

@keyframes wave {
  0%, 60%, 100% { transform: rotate(0); }
  10%, 30% { transform: rotate(16deg); }
  20%, 40% { transform: rotate(-8deg); }
}

.name {
  font-size: var(--step-hero);
  line-height: 0.95;
  color: var(--orange-500);
  text-shadow: 4px 4px 0 var(--orange-200), 8px 8px 0 rgb(194 65 12 / 0.14);
  margin: var(--space-3) 0 var(--space-4);
}

.tagline {
  font-size: clamp(1.2rem, 1rem + 0.8vw, 1.5rem);
  font-weight: 700;
  color: var(--ink-soft);
  max-width: 28ch;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
  margin-top: var(--space-6);
}

/* ---------- About ---------- */
.about {
  display: grid;
  grid-template-columns: 1.25fr 1fr;
  gap: clamp(2.5rem, 1rem + 5vw, 5rem);
  align-items: center;
}

.about-text {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  font-size: var(--step-1);
}

.about-text :deep(.sh.left) {
  align-items: flex-start;
  text-align: left;
  margin: 0 0 var(--space-2);
}

.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-3);
  margin: var(--space-4) 0 0;
}

.stat {
  padding: var(--space-4) var(--space-3);
  border-radius: var(--radius);
  background: var(--paper-warm);
  border: 1px solid var(--line);
  text-align: center;
}

.stat dt {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  font-size: var(--step--1);
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--orange-700);
}

.stat dd {
  margin: 0.2rem 0 0;
  font-family: var(--font-title);
  font-size: var(--step-2);
  color: var(--ink);
}

.about-photo {
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
  transform: rotate(2.5deg);
}

/* ---------- School ---------- */
.sub-title {
  text-align: center;
  font-size: var(--step-2);
  margin-bottom: var(--space-5);
  color: var(--orange-700);
}

.school-facts {
  list-style: none;
  margin: var(--space-7) 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(230px, 100%), 1fr));
  gap: var(--space-4);
}

.school-facts li {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-5);
  border-radius: var(--radius);
  background: var(--ink);
  color: var(--orange-50);
  box-shadow: var(--shadow);
}

.sf-icon {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: 14px;
  background: var(--orange-500);
  color: #fff;
  font-size: 1.3rem;
}

.sf-text {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.2rem;
}

.sf-label {
  line-height: 1.2;
  font-size: var(--step--1);
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--orange-300);
}

.sf-note {
  font-weight: 700;
  line-height: 1.35;
}

/* ---------- Favorites ---------- */
.fav-grid {
  --cols: 4;
  --gap: var(--space-4);
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--gap);
}

.fav-grid > li {
  width: calc((100% - (var(--cols) - 1) * var(--gap)) / var(--cols));
}

.fav {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  min-height: 4.75rem;
  padding: var(--space-3) var(--space-5) var(--space-3) var(--space-3);
  background: var(--card);
  border: 2px solid var(--line);
  border-radius: 999px;
  font-weight: 800;
  font-size: var(--step-0);
  line-height: 1.2;
  box-shadow: var(--shadow-sm);
  transition: transform 0.3s var(--ease), border-color 0.2s ease, box-shadow 0.2s ease;
}

.fav:hover {
  transform: translateY(-3px) rotate(-1deg);
  border-color: var(--orange-400);
  box-shadow: var(--shadow);
}

.fav-icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 3.25rem;
  height: 3.25rem;
  border-radius: 50%;
  background: var(--orange-100);
  color: var(--orange-600);
  font-size: 1.4rem;
  transition: background 0.2s ease, color 0.2s ease;
}

.fav:hover .fav-icon {
  background: var(--orange-500);
  color: #fff;
}

/* ---------- Grow up ---------- */
.grow {
  background:
    radial-gradient(circle at 90% 10%, rgb(255 255 255 / 0.16) 0 160px, transparent 161px),
    radial-gradient(circle at 5% 95%, rgb(0 0 0 / 0.08) 0 200px, transparent 201px),
    linear-gradient(135deg, var(--orange-500), var(--orange-700));
}

/* ---------- Family ---------- */
.family {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(2rem, 1rem + 4vw, 4rem);
  align-items: center;
}

.family-photo {
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
  transform: rotate(-2.5deg);
}

/* ---------- Footer ---------- */
.footer {
  background: var(--ink);
  color: var(--orange-100);
  padding: var(--space-6) 0;
  font-weight: 600;
}

.footer-inner {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4) var(--space-6);
  justify-content: space-between;
  align-items: center;
}

.footer-brand {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  font-family: var(--font-title);
  font-size: var(--step-1);
  color: #fff;
  text-decoration: none;
}

.footer p {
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
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--orange-300);
  text-decoration: none;
  font-weight: 800;
}

.to-top:hover {
  color: #fff;
}

/* ---------- Responsive ---------- */
@media (max-width: 900px) {
  .fav-grid {
    --cols: 3;
  }
  .family {
    grid-template-columns: 1fr;
  }
  .family-photo {
    max-width: 420px;
    margin-inline: auto;
  }
}

@media (max-width: 800px) {
  .hero-inner {
    grid-template-columns: 1fr;
    justify-items: center;
    text-align: center;
  }
  .tagline {
    margin-inline: auto;
  }
  .hero-actions {
    justify-content: center;
  }
  .about {
    grid-template-columns: 1fr;
  }
  .about-photo {
    max-width: 420px;
    margin-inline: auto;
  }
}

@media (max-width: 560px) {
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }
  .fav-grid {
    --cols: 2;
    --gap: var(--space-3);
  }
  .fav {
    flex-direction: column;
    justify-content: center;
    text-align: center;
    gap: var(--space-2);
    min-height: 7.5rem;
    padding: var(--space-4) var(--space-3);
    border-radius: var(--radius);
    font-size: 0.95rem;
  }
  .footer-inner {
    flex-direction: column;
    text-align: center;
  }
}
</style>
