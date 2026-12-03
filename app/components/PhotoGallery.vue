<script setup lang="ts">
import type { GalleryPhoto } from '~/composables/useProfile'

const props = defineProps<{ photos: GalleryPhoto[] }>()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const current = ref(0)
// Only render the big photo while the viewer is open, so it isn't downloaded on page load
const isOpen = ref(false)
const active = computed(() => props.photos[current.value])

function open(i: number) {
  current.value = i
  isOpen.value = true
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

// Click on the backdrop (outside the photo) closes the viewer
function onDialogClick(e: MouseEvent) {
  if (e.target === dialog.value) close()
}

// Swipe left/right on touch screens
let touchX: number | null = null
function onTouchStart(e: TouchEvent) {
  touchX = e.touches[0]?.clientX ?? null
}
function onTouchEnd(e: TouchEvent) {
  const endX = e.changedTouches[0]?.clientX
  if (touchX === null || endX === undefined) return
  const dx = endX - touchX
  if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1)
  touchX = null
}
</script>

<template>
  <div>
    <ul class="gallery">
      <li
        v-for="(p, i) in photos"
        :key="p.src"
        v-reveal="(i % 4) * 70"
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
            sizes="xs:50vw md:560px"
            format="webp"
            loading="lazy"
          />
          <span class="caption"><span class="cap">{{ p.caption }}</span></span>
        </button>
      </li>
    </ul>

    <dialog
      ref="dialog"
      class="lightbox"
      aria-label="Photo viewer"
      @click="onDialogClick"
      @keydown="onKey"
      @touchstart.passive="onTouchStart"
      @touchend="onTouchEnd"
      @close="isOpen = false"
    >
      <figure v-if="isOpen && active">
        <!-- Plain <img>: only images rendered at build time get optimized copies -->
        <img
          :key="active.src"
          :src="active.src"
          :alt="active.alt"
        >
        <figcaption>
          <span class="cap">{{ active.caption }}</span>
          <span class="count">{{ current + 1 }} / {{ photos.length }}</span>
        </figcaption>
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
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-auto-rows: clamp(170px, 12vw + 80px, 250px);
  grid-auto-flow: dense;
  gap: clamp(0.85rem, 0.5rem + 1vw, 1.5rem);
}

.gallery .wide {
  grid-column: span 2;
}

.gallery .tall {
  grid-row: span 2;
}

.thumb {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  padding: 0;
  overflow: hidden;
  border: var(--border);
  border-radius: var(--radius);
  background: var(--orange-100);
  box-shadow: var(--pop);
  cursor: zoom-in;
  transition: transform 0.25s var(--ease-bounce), box-shadow 0.25s var(--ease-bounce);
}

.gallery li:nth-child(odd) .thumb:hover {
  transform: translate(-3px, -3px) rotate(-1deg);
}

.gallery li:nth-child(even) .thumb:hover {
  transform: translate(-3px, -3px) rotate(1deg);
}

.thumb:hover {
  box-shadow: var(--pop-lg);
}

.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s var(--ease-out);
}

.thumb:hover img {
  transform: scale(1.05);
}

.caption {
  position: absolute;
  left: 0.75rem;
  bottom: 0.75rem;
  max-width: calc(100% - 1.5rem);
  padding: 0.5rem 0.75rem;
  border: 2px solid var(--ink);
  border-radius: 999px;
  background: var(--sun);
  color: var(--ink);
  font: 900 0.9rem/1.1 var(--font-body);
  text-align: left;
  rotate: -2deg;
}

@media (max-width: 860px) {
  .gallery {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .caption {
    left: 0.5rem;
    bottom: 0.5rem;
    max-width: calc(100% - 1rem);
    padding: 0.35rem 0.55rem;
    font-size: 0.75rem;
  }
}

/* ----- Lightbox ----- */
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
  animation: pop-in 0.25s var(--ease-bounce);
}

@keyframes pop-in {
  from { opacity: 0; transform: scale(0.94); }
}

.lightbox::backdrop {
  background: rgb(42 26 16 / 0.92);
}

figure {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  margin: 0;
  pointer-events: none;
}

figure img {
  max-width: min(92vw, 1100px);
  max-height: 76dvh;
  width: auto;
  height: auto;
  border: 6px solid var(--white);
  border-radius: var(--radius);
  box-shadow: 10px 10px 0 var(--orange-500);
  pointer-events: auto;
}

figcaption {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  color: var(--white);
  font-family: var(--font-title);
  font-size: clamp(1.3rem, 1rem + 1vw, 1.8rem);
}

.count {
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  background: var(--orange-500);
  color: var(--ink);
  font: 900 0.85rem/1 var(--font-body);
}

.lb-btn {
  position: fixed;
  display: grid;
  place-items: center;
  width: 3.25rem;
  height: 3.25rem;
  border: var(--border);
  border-radius: 50%;
  background: var(--sun);
  color: var(--ink);
  font-size: 1.3rem;
  box-shadow: 4px 4px 0 var(--orange-500);
  cursor: pointer;
  transition: transform 0.2s var(--ease-bounce);
}

.lb-btn:hover {
  transform: scale(1.08);
}

.close {
  top: 1rem;
  right: 1rem;
}

.prev,
.next {
  top: 50%;
  translate: 0 -50%;
}

.prev {
  left: 1rem;
}

.next {
  right: 1rem;
}

@media (max-width: 600px) {
  .prev,
  .next {
    top: auto;
    bottom: 1.25rem;
    translate: none;
  }

  .prev {
    left: calc(50% - 4rem);
  }

  .next {
    right: calc(50% - 4rem);
  }

  figure {
    margin-bottom: 4rem;
  }
}
</style>
