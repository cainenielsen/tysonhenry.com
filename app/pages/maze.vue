<script setup lang="ts">
import { GameAudio } from '~/game/audio'
import { MazeGame } from '~/game/engine'
import type { DeathCause, Dir, Phase } from '~/game/engine'
import { TREASURES } from '~/game/treasures'

const config = useRuntimeConfig().public
const title = 'Treasure Maze: an endless dungeon game by Tyson'
const description = 'Explore a maze that never ends, built by wave function collapse, and grab as much treasure as you can.'

useSeoMeta({
  title,
  description,
  ogType: 'website',
  ogSiteName: config.siteName,
  ogUrl: `${config.siteUrl}/maze`,
  ogTitle: title,
  ogDescription: description,
  ogImage: `${config.siteUrl}/og-image.jpg`,
  twitterCard: 'summary_large_image',
})
useHead({ link: [{ rel: 'canonical', href: `${config.siteUrl}/maze` }] })

const canvas = ref<HTMLCanvasElement>()
const stage = ref<HTMLElement>()
const score = ref(0)
const counts = ref<number[]>(TREASURES.map(() => 0))
const found = computed(() => counts.value.reduce((a, b) => a + b, 0))
const phase = ref<Phase>('ready')
const cause = ref<DeathCause>('enemy')

/** Game-over title and line for each way a run can end */
const ENDINGS: Record<DeathCause, { title: string, line: string }> = {
  enemy: { title: 'Caught!', line: 'A red block got you.' },
  wolf: { title: 'The wolf got you!', line: 'Wolves are fast. Keep moving and it gives up!' },
  trapped: { title: 'Trapped!', line: 'The floor fell in behind you and there\'s no way out.' },
}
const ending = computed(() => ENDINGS[cause.value])
const showOverlay = computed(() => phase.value === 'ready' || phase.value === 'dead')
const best = ref(0)
const newBest = ref(false)
const overlayButton = ref<HTMLButtonElement>()

let game: MazeGame | undefined
let audio: GameAudio | undefined
let observer: ResizeObserver | undefined

// Sound is on by default; the choice is remembered on this device
const soundOn = ref(true)

function toggleSound() {
  soundOn.value = !soundOn.value
  audio?.unlock()
  audio?.setMuted(!soundOn.value)
}

// Browsers only allow sound after the player presses a key or taps
const unlockAudio = () => audio?.unlock()
const onVisibility = () => audio?.setVisible(!document.hidden)

const KEYS: Record<string, Dir> = {
  ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3,
  w: 0, d: 1, s: 2, a: 3, W: 0, D: 1, S: 2, A: 3,
}

const onKeyDown = (e: KeyboardEvent) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === 'm' || e.key === 'M') {
    toggleSound()
    return
  }
  const dir = KEYS[e.key]
  // Enter or Space starts / restarts (a focused button handles its own)
  if ((e.key === 'Enter' || e.key === ' ') && !(e.target instanceof HTMLButtonElement)) {
    e.preventDefault()
    if (phase.value === 'ready') startGame()
    else if (phase.value === 'dead') restartGame()
    return
  }
  if (dir === undefined) return
  e.preventDefault() // arrows walk instead of scrolling the page
  unlockAudio()
  if (phase.value === 'ready') startGame() // an arrow on the start screen starts too
  game?.press(dir)
}

const onKeyUp = (e: KeyboardEvent) => {
  const dir = KEYS[e.key]
  if (dir !== undefined) game?.release(dir)
}

const onBlur = () => game?.releaseAll()

function startGame() {
  audio?.unlock()
  game?.play()
  canvas.value?.focus()
}

function restartGame() {
  audio?.unlock()
  game?.restart()
  canvas.value?.focus()
}

function onPhase(p: Phase) {
  phase.value = p
  if (p === 'dying') {
    cause.value = game?.deathCause ?? 'enemy'
    audio?.caught()
  }
  if (p === 'dead') {
    newBest.value = score.value > best.value
    if (newBest.value) {
      best.value = score.value
      localStorage.setItem('maze-best', String(best.value))
    }
  }
  // Put keyboard focus on the overlay's button so Enter works straight away
  if (p === 'ready' || p === 'dead') nextTick(() => overlayButton.value?.focus({ preventScroll: true }))
}

onMounted(() => {
  if (!canvas.value || !stage.value) return
  audio = new GameAudio('/audio/music.mp3', '/audio/coin.mp3?v=1')
  soundOn.value = !audio.muted
  best.value = Number(localStorage.getItem('maze-best')) || 0
  game = new MazeGame(canvas.value, {
    onChange: (s) => {
      score.value = s.score
      counts.value = [...s.counts]
    },
    onCollect: kind => audio?.pickup(kind),
    onPhase,
    onKill: () => audio?.squash(),
    onCrack: () => audio?.crack(),
    onCollapse: () => audio?.crumble(),
    onWolf: () => audio?.howl(),
  })
  // Dev server only: lets automated checks poke at the game
  if (import.meta.dev) (window as unknown as { __maze?: MazeGame }).__maze = game
  observer = new ResizeObserver(([entry]) => {
    if (entry) game?.resize(entry.contentRect.width, entry.contentRect.height)
  })
  observer.observe(stage.value)
  game.start()
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('blur', onBlur)
  window.addEventListener('pointerdown', unlockAudio)
  document.addEventListener('visibilitychange', onVisibility)
})

onBeforeUnmount(() => {
  game?.stop()
  observer?.disconnect()
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onKeyUp)
  window.removeEventListener('blur', onBlur)
  window.removeEventListener('pointerdown', unlockAudio)
  document.removeEventListener('visibilitychange', onVisibility)
  audio?.destroy()
})

// On-screen arrows for phones and tablets
const pad = [
  { dir: 0, icon: 'fa6-solid:arrow-up', label: 'Up', area: 'up' },
  { dir: 3, icon: 'fa6-solid:arrow-left', label: 'Left', area: 'left' },
  { dir: 1, icon: 'fa6-solid:arrow-right', label: 'Right', area: 'right' },
  { dir: 2, icon: 'fa6-solid:arrow-down', label: 'Down', area: 'down' },
] as const
</script>

<template>
  <div class="maze-page dots">
    <header class="top container">
      <NuxtLink
        to="/"
        class="btn btn--paper back"
      >
        <IconLabel icon="fa6-solid:arrow-left">
          Back home
        </IconLabel>
      </NuxtLink>
      <h1 class="title">
        Treasure Maze
      </h1>
    </header>

    <main class="container layout">
      <section
        class="game sticker"
        aria-label="Maze game"
      >
        <div
          ref="stage"
          class="stage"
        >
          <canvas
            ref="canvas"
            tabindex="0"
            role="img"
            :aria-label="`Treasure maze. Score ${score}. Use the arrow keys to walk.`"
          />
          <div
            v-show="phase === 'playing'"
            class="dpad"
            aria-label="Move"
          >
            <button
              v-for="b in pad"
              :key="b.dir"
              type="button"
              :class="`pad-${b.area}`"
              :aria-label="b.label"
              @pointerdown.prevent="game?.press(b.dir)"
              @pointerup="game?.release(b.dir)"
              @pointerleave="game?.release(b.dir)"
              @pointercancel="game?.release(b.dir)"
              @contextmenu.prevent
            >
              <Icon :name="b.icon" />
            </button>
          </div>

          <!-- Start screen and caught screen, over the maze -->
          <div
            v-if="showOverlay"
            class="overlay"
          >
            <div
              class="panel sticker"
              :class="{ 'panel--dead': phase === 'dead' }"
              role="dialog"
              aria-modal="false"
              :aria-labelledby="phase === 'dead' ? 'caught-title' : 'start-title'"
            >
              <template v-if="phase === 'ready'">
                <h2 id="start-title">
                  Treasure Maze
                </h2>
                <ul class="rules">
                  <li>
                    <span
                      class="swatch swatch--you"
                      aria-hidden="true"
                    />
                    <span>That's you! Walk with the arrow keys.</span>
                  </li>
                  <li>
                    <TreasureIcon
                      :kind="9"
                      :size="22"
                    />
                    <span>Grab treasure. A gold crown makes you golden: squash the red blocks!</span>
                  </li>
                  <li>
                    <span
                      class="swatch swatch--enemy"
                      aria-hidden="true"
                    />
                    <span>Don't touch the red blocks!</span>
                  </li>
                  <li>
                    <span
                      class="swatch swatch--wolf"
                      aria-hidden="true"
                    />
                    <span>A grey wolf may hunt you. Outrun it until it gives up!</span>
                  </li>
                  <li>
                    <span
                      class="swatch swatch--crack"
                      aria-hidden="true"
                    />
                    <span>Cracked floor falls in behind you. No going back!</span>
                  </li>
                </ul>
                <p
                  v-if="best"
                  class="best"
                >
                  Best score: <strong>{{ best }}</strong>
                </p>
                <button
                  ref="overlayButton"
                  type="button"
                  class="btn btn--ink big"
                  @click="startGame"
                >
                  <IconLabel icon="fa6-solid:play">
                    Start
                  </IconLabel>
                </button>
              </template>

              <template v-else>
                <h2 id="caught-title">
                  {{ ending.title }}
                </h2>
                <p class="ending">
                  {{ ending.line }}
                </p>
                <p class="final">
                  <span class="final-label">Score</span>
                  <span class="final-score">{{ score }}</span>
                </p>
                <p class="best">
                  <template v-if="newBest && score > 0">
                    <Icon name="fa6-solid:trophy" /> New best score!
                  </template>
                  <template v-else>
                    Best score: <strong>{{ best }}</strong>
                  </template>
                </p>
                <button
                  ref="overlayButton"
                  type="button"
                  class="btn btn--ink big"
                  @click="restartGame"
                >
                  <IconLabel icon="fa6-solid:rotate-right">
                    Play again
                  </IconLabel>
                </button>
              </template>
            </div>
          </div>
        </div>

        <div class="bar">
          <p class="hint">
            <IconLabel icon="fa6-solid:keyboard">
              Arrows or WASD to walk · M for sound
            </IconLabel>
          </p>
          <p
            class="live"
            aria-live="polite"
          >
            <span class="cap">Score <strong>{{ score }}</strong> · {{ found }} found</span>
          </p>
          <div class="buttons">
            <button
              type="button"
              class="btn btn--paper sound"
              :aria-pressed="soundOn"
              :aria-label="soundOn ? 'Sound on' : 'Sound off'"
              @click="toggleSound"
            >
              <!-- Both icons are rendered so switching never waits on a lookup -->
              <Icon
                v-show="soundOn"
                name="fa6-solid:volume-high"
              />
              <Icon
                v-show="!soundOn"
                name="fa6-solid:volume-xmark"
              />
            </button>
            <button
              type="button"
              class="btn btn--ink new"
              @click="restartGame"
            >
              <IconLabel icon="fa6-solid:shuffle">
                New maze
              </IconLabel>
            </button>
          </div>
        </div>
      </section>

      <aside
        class="legend sticker"
        aria-labelledby="legend-title"
      >
        <h2 id="legend-title">
          Treasure
        </h2>
        <p class="legend-note">
          The maze goes on forever. Rare treasure is worth more, and a gold crown turns you golden for 8 seconds: squash red blocks for 20 and the wolf for 100!
        </p>
        <ul>
          <li
            v-for="(t, i) in TREASURES"
            :key="t.name"
          >
            <TreasureIcon
              :kind="i"
              :size="28"
            />
            <span class="name">{{ t.name }}</span>
            <span class="value">{{ t.value }}</span>
            <span
              class="count"
              :class="{ got: counts[i] }"
            >×{{ counts[i] }}</span>
          </li>
        </ul>
        <p class="credits">
          Music: “Axel Video Game” by Axel Lundström.<br>
          Coin sound: freesound_community.
        </p>
      </aside>
    </main>
  </div>
</template>

<style scoped>
.maze-page {
  min-height: 100dvh;
  padding-block: var(--space-5) var(--space-7);
  background-color: var(--orange-500);
  background-image: radial-gradient(circle, rgb(124 45 18 / 0.16) 1.6px, transparent 1.8px);
  background-size: 24px 24px;
}

.top {
  display: flex;
  align-items: center;
  gap: var(--space-5);
  margin-bottom: var(--space-5);
}

.back {
  flex-shrink: 0;
  padding: 0.7rem 1.1rem;
  white-space: nowrap;
}

.title {
  font-size: clamp(2rem, 1.4rem + 2.5vw, 3.2rem);
  line-height: 1;
  color: var(--white);
  -webkit-text-stroke: 0.08em var(--ink);
  paint-order: stroke fill;
  text-shadow: 0.06em 0.06em 0 var(--ink);
}

.layout {
  display: grid;
  grid-template-columns: 1fr 17rem;
  gap: var(--space-5);
  align-items: start;
}

.game {
  overflow: hidden;
  padding: 0;
}

.stage {
  position: relative;
  height: min(68dvh, 640px);
  min-height: 320px;
  background: #3b2416;
}

canvas {
  display: block;
  width: 100%;
  height: 100%;
  outline: none;
}

/* Start / caught screens */
.overlay {
  position: absolute;
  z-index: 2;
  inset: 0;
  display: grid;
  place-items: center;
  padding: var(--space-4);
  background: rgb(42 26 16 / 0.55);
  backdrop-filter: blur(2px);
}

.panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  width: min(100%, 24rem);
  padding: var(--space-6) var(--space-5);
  text-align: center;
  rotate: -1deg;
}

.panel h2 {
  font-size: clamp(2rem, 1.6rem + 2vw, 2.8rem);
  line-height: 1;
  color: var(--orange-600);
}

.panel--dead h2 {
  color: #dc2626;
}

.rules {
  display: grid;
  gap: var(--space-3);
  text-align: left;
  font-weight: 800;
  line-height: 1.3;
}

.rules li {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.swatch {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border: 2px solid var(--ink);
}

.swatch--you {
  background: #ea580c;
}

.swatch--enemy {
  background: #dc2626;
}

.swatch--wolf {
  background: #374151;
  background-image:
    linear-gradient(#fde047, #fde047),
    linear-gradient(#fde047, #fde047);
  background-size: 4px 4px;
  background-position: 4px 5px, 11px 5px;
  background-repeat: no-repeat;
}

.swatch--crack {
  background: #4a2a17;
  background-image:
    linear-gradient(135deg, transparent 40%, #f97316 40%, #f97316 58%, transparent 58%);
}

.ending {
  margin-top: -0.5rem;
  color: var(--ink-soft);
  font-weight: 800;
  line-height: 1.35;
}

.final {
  display: flex;
  flex-direction: column;
  line-height: 1;
}

.final-label {
  color: var(--ink-soft);
  font-size: var(--step--1);
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.final-score {
  font-family: var(--font-title);
  font-size: 3.5rem;
  color: var(--ink);
}

.best {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--ink-soft);
  font-weight: 800;
}

.best .icon {
  color: var(--sun);
  filter: drop-shadow(1px 1px 0 var(--ink));
}

.big {
  padding: 0.9rem 2rem;
  font-size: 1.15rem;
}

.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-top: var(--border);
}

.hint {
  color: var(--ink-soft);
  font-weight: 800;
}

.live strong {
  font-family: var(--font-title);
  font-weight: 400;
  color: var(--orange-600);
}

.buttons {
  display: flex;
  gap: var(--space-3);
}

.new,
.sound {
  padding: 0.65rem 1.1rem;
}

.sound {
  font-size: 1.1rem;
}

.credits {
  margin-top: var(--space-4);
  color: var(--ink-soft);
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.5;
}

/* Arrow pad over the maze's corner: only on touch screens */
.dpad {
  position: absolute;
  right: 0.75rem;
  bottom: 0.75rem;
  display: none;
  grid-template-areas: '. up .' 'left . right' '. down .';
  grid-template-columns: repeat(3, 3.4rem);
  grid-template-rows: repeat(3, 3.4rem);
  gap: 0.25rem;
  opacity: 0.92;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}

.dpad button {
  display: grid;
  place-items: center;
  border: var(--border);
  border-radius: 16px;
  background: var(--sun);
  color: var(--ink);
  font-size: 1.4rem;
  box-shadow: var(--pop-sm);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.dpad button:active {
  translate: 2px 2px;
  box-shadow: none;
}

.pad-up { grid-area: up; }
.pad-left { grid-area: left; }
.pad-right { grid-area: right; }
.pad-down { grid-area: down; }

@media (pointer: coarse) {
  .dpad {
    display: grid;
  }

  .hint {
    display: none;
  }
}

.legend {
  padding: var(--space-5);
}

.legend h2 {
  font-size: var(--step-2);
}

.legend-note {
  margin: 0.25rem 0 var(--space-3);
  color: var(--ink-soft);
  font-size: var(--step--1);
  font-weight: 700;
  line-height: 1.4;
}

.legend li {
  display: grid;
  grid-template-columns: 28px 1fr auto 2.5rem;
  align-items: center;
  gap: 0.6rem;
  padding: 0.35rem 0;
  font-weight: 800;
  font-size: 0.95rem;
}

.legend li + li {
  border-top: 2px dashed var(--orange-200);
}

.value {
  color: var(--orange-700);
  font-family: var(--font-title);
  font-weight: 400;
}

.count {
  color: var(--ink-soft);
  text-align: right;
  opacity: 0.5;
}

.count.got {
  color: var(--ink);
  opacity: 1;
}

@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .legend ul {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
    column-gap: var(--space-5);
  }

  .legend li + li {
    border-top: 0;
  }
}

@media (max-width: 480px) {
  .maze-page {
    padding-top: var(--space-4);
  }

  .top {
    gap: var(--space-3);
    margin-bottom: var(--space-4);
  }

  .back {
    padding: 0.55rem 0.9rem;
    font-size: 0.95rem;
  }

  .stage {
    height: 64dvh;
  }
}
</style>
