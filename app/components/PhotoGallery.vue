<script setup lang="ts">
interface Photo {
  src: string
  alt: string
  caption: string
  wide?: boolean
  tall?: boolean
  position?: string
}

const props = defineProps<{ photos: Photo[] }>()

const dialog = ref<HTMLDialogElement | null>(null)
const current = ref(0)
const active = computed(() => props.photos[current.value]!)

function open(i: number) {
  current.value = i
  dialog.value?.showModal()
}
function close() {
  dialog.value?.close()
}
function step(dir: number) {
  const n = props.photos.length
  current.value = (current.value + dir + n) % n
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') step(1)
  if (e.key === 'ArrowLeft') step(-1)
}
// Click on the backdrop (outside the figure) closes the lightbox
function onDialogClick(e: MouseEvent) {
  if (e.target === dialog.value) close()
}
</script>

<template>
  <div>
    <ul class="gallery">
      <li
        v-for="(p, i) in photos"
        :key="p.src"
        :class="{ wide: p.wide, tall: p.tall }"
      >
        <button
          type="button"
          class="thumb"
          :aria-label="`Open photo: ${p.caption}`"
          @click="open(i)"
        >
          <NuxtImg
            :src="p.src"
            :alt="p.alt"
            :style="p.position ? { objectPosition: p.position } : undefined"
            sizes="xs:50vw md:400px"
            format="webp"
            loading="lazy"
          />
          <span class="caption">{{ p.caption }}</span>
        </button>
      </li>
    </ul>

    <dialog
      ref="dialog"
      class="lightbox"
      aria-label="Photo viewer"
      @click="onDialogClick"
      @keydown="onKey"
    >
      <figure>
        <!-- plain img: only images rendered at build time get optimized copies -->
        <img
          :src="active.src"
          :alt="active.alt"
        >
        <figcaption>{{ active.caption }}</figcaption>
      </figure>
      <button
        type="button"
        class="lb-btn close"
        aria-label="Close"
        @click="close"
      >
        <Icon name="fa6-solid:xmark" />
      </button>
      <button
        type="button"
        class="lb-btn prev"
        aria-label="Previous photo"
        @click="step(-1)"
      >
        <Icon name="fa6-solid:chevron-left" />
      </button>
      <button
        type="button"
        class="lb-btn next"
        aria-label="Next photo"
        @click="step(1)"
      >
        <Icon name="fa6-solid:chevron-right" />
      </button>
    </dialog>
  </div>
</template>

<style scoped>
.gallery {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-auto-rows: 240px;
  grid-auto-flow: dense;
  gap: 1rem;
}

.gallery .wide {
  grid-column: span 2;
}

.gallery .tall {
  grid-row: span 2;
}

.thumb {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  border-radius: var(--radius);
  overflow: hidden;
  cursor: zoom-in;
  background: var(--orange-100);
  box-shadow: var(--shadow);
}

.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.thumb:hover img,
.thumb:focus-visible img {
  transform: scale(1.06);
}

.caption {
  position: absolute;
  inset: auto 0 0;
  padding: 2.5rem 1rem 0.85rem;
  text-align: left;
  color: #fff;
  font-family: var(--font-body);
  font-weight: 800;
  font-size: 1rem;
  background: linear-gradient(transparent, rgb(43 29 20 / 0.8));
}

@media (max-width: 860px) {
  .gallery {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .gallery {
    grid-template-columns: 1fr 1fr;
    grid-auto-rows: 170px;
  }
  .caption {
    font-size: 0.85rem;
    padding: 2rem 0.7rem 0.6rem;
  }
}

/* Lightbox */
.lightbox {
  width: 100vw;
  height: 100dvh;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 1rem;
  border: 0;
  background: transparent;
  overflow: hidden;
}

.lightbox[open] {
  display: grid;
  place-items: center;
}

.lightbox::backdrop {
  background: rgb(43 29 20 / 0.92);
}

figure {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  pointer-events: none;
}

figure img {
  max-width: min(92vw, 1200px);
  max-height: 80dvh;
  width: auto;
  height: auto;
  border-radius: 16px;
  border: 5px solid #fff;
  pointer-events: auto;
}

figcaption {
  color: #fff;
  font-family: var(--font-title);
  font-size: 1.6rem;
  text-align: center;
}

.lb-btn {
  position: fixed;
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  border: 0;
  background: var(--orange-500);
  color: #fff;
  font-size: 1.25rem;
  cursor: pointer;
  box-shadow: 0 6px 18px rgb(0 0 0 / 0.35);
}

.lb-btn:hover {
  background: var(--orange-600);
}

.close {
  top: 1rem;
  right: 1rem;
}

.prev {
  left: 1rem;
  top: 50%;
  translate: 0 -50%;
}

.next {
  right: 1rem;
  top: 50%;
  translate: 0 -50%;
}

@media (max-width: 560px) {
  .prev,
  .next {
    top: auto;
    bottom: 1rem;
    translate: none;
  }
}
</style>
