import { CHUNK_TILES, HALL_FLOOR, ROCK, World } from './world'
import { drawTreasure, GOLDEN_KIND, TREASURES } from './treasures'
import { DX, DY } from './wfc'
import { enemyPos, enemyTarget, moveEnemies, populate, touching } from './enemies'
import type { Enemy, View } from './enemies'

/** 0 north, 1 east, 2 south, 3 west (same order as the maze sides) */
export type Dir = 0 | 1 | 2 | 3

/** Start screen, playing, or caught by an enemy */
export type Phase = 'ready' | 'playing' | 'dead'

export interface GameEvents {
  onChange?: (state: GameState) => void
  onCollect?: (kind: number) => void
  onPhase?: (phase: Phase) => void
  /** Golden mode squashed an enemy */
  onKill?: () => void
}

export interface GameState {
  score: number
  /** How many of each treasure have been picked up */
  counts: number[]
}

interface Popup {
  x: number
  y: number
  text: string
  color: string
  age: number
}

const COLORS = {
  rock: '#3b2416',
  rockEdge: '#5a3a24',
  hall: '#f6dcc0',
  room: '#fff4e8',
  player: '#ea580c',
  playerEdge: '#2a1a10',
  enemy: '#dc2626',
  enemyScared: '#fca5a5',
  golden: '#facc15',
  hud: 'rgb(42 26 16 / 0.82)',
  hudText: '#fff4e8',
  hudScore: '#fcd34d',
}

const STEP_MS = 115 // time to walk one tile
const GOLDEN_STEP_MS = 92 // a little quicker while golden
const GOLDEN_MS = 8000 // how long the gold crown lasts
const GOLDEN_WARN_MS = 1800 // start blinking this long before it ends
const KILL_POINTS = 20
const SAFE_START = 7 // no enemies this close (in tiles) when a game starts

/**
 * The game loop: requestAnimationFrame drives movement, collection and drawing.
 * The world grows forever around the player as new chunks come into view.
 */
export class MazeGame {
  private ctx: CanvasRenderingContext2D
  private world!: World
  private frame = 0
  private lastTime = 0
  private held: Dir[] = []
  private popups: Popup[] = []
  private width = 0
  private height = 0
  private tile = 28

  // Player position in tiles, plus the step currently being walked
  private px = 0
  private py = 0
  private fromX = 0
  private fromY = 0
  private progress = 1

  private enemies: Enemy[] = []
  private populateIn = 0
  private deadFor = 0
  /** Time left in golden mode (0 = normal) */
  private goldenLeft = 0
  phase: Phase = 'ready'

  state: GameState = { score: 0, counts: TREASURES.map(() => 0) }

  constructor(
    private canvas: HTMLCanvasElement,
    private events: GameEvents = {},
  ) {
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas is not supported')
    this.ctx = ctx
    this.reset()
  }

  /** Brand-new endless maze, new random spawn, score back to zero, start screen */
  reset() {
    this.world = new World()
    const { x, y } = this.world.spawn()
    this.px = this.fromX = x
    this.py = this.fromY = y
    this.progress = 1
    this.popups = []
    this.held = []
    this.goldenLeft = 0
    this.enemies = populate(this.world, [], x, y, enemyTarget(0), this.world.rng, this.view())
    this.state = { score: 0, counts: TREASURES.map(() => 0) }
    this.events.onChange?.(this.state)
    this.setPhase('ready')
  }

  /** Start playing (from the start screen) */
  play() {
    if (this.phase !== 'ready') return
    // Enemies wander during the start screen: clear any that got close, for a fair start
    this.enemies = this.enemies.filter(e => Math.max(Math.abs(e.x - this.px), Math.abs(e.y - this.py)) > SAFE_START)
    this.setPhase('playing')
  }

  /** New maze and straight into play (after being caught, or "New maze") */
  restart() {
    this.reset()
    this.play()
  }

  private setPhase(phase: Phase) {
    this.phase = phase
    this.deadFor = 0
    this.events.onPhase?.(phase)
  }

  start() {
    const loop = (now: number) => {
      const dt = this.lastTime ? Math.min(now - this.lastTime, 100) : 16
      this.lastTime = now
      this.update(dt)
      this.draw(now)
      this.frame = requestAnimationFrame(loop)
    }
    this.frame = requestAnimationFrame(loop)
  }

  stop() {
    cancelAnimationFrame(this.frame)
    this.lastTime = 0
  }

  /** Match the canvas to its on-screen size (sharp on high-DPI screens) */
  resize(width: number, height: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.width = width
    this.height = height
    this.canvas.width = Math.round(width * dpr)
    this.canvas.height = Math.round(height * dpr)
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    // Show roughly the same amount of maze on phones and desktops
    this.tile = Math.max(16, Math.min(32, Math.floor(Math.min(width, height) / 17)))
  }

  /** Half the visible area in tiles (a typical size before the first resize) */
  private view(): View {
    if (!this.width) return { halfW: 14, halfH: 10 }
    return { halfW: this.width / 2 / this.tile, halfH: this.height / 2 / this.tile }
  }

  /** Arrow held down: the most recent one wins */
  press(dir: Dir) {
    if (this.phase !== 'playing') return
    this.held = [dir, ...this.held.filter(d => d !== dir)]
  }

  release(dir: Dir) {
    this.held = this.held.filter(d => d !== dir)
  }

  releaseAll() {
    this.held = []
  }

  private update(dt: number) {
    for (const p of this.popups) p.age += dt
    this.popups = this.popups.filter(p => p.age < 900)

    if (this.phase === 'dead') {
      this.deadFor += dt
      return // everything freezes where it was
    }

    // Enemies roam on the start screen too, so the maze feels alive
    moveEnemies(this.world, this.enemies, dt, this.world.rng)
    this.populateIn -= dt
    if (this.populateIn <= 0) {
      this.populateIn = 400
      this.enemies = populate(this.world, this.enemies, this.px, this.py, enemyTarget(this.state.score), this.world.rng, this.view())
      // Forget the floor of far-away chunks so long games never run out of memory
      this.world.trim(this.px, this.py)
    }
    if (this.phase !== 'playing') return

    this.goldenLeft = Math.max(0, this.goldenLeft - dt)
    if (this.progress < 1) {
      this.progress = Math.min(1, this.progress + dt / (this.goldenLeft ? GOLDEN_STEP_MS : STEP_MS))
      if (this.progress === 1) this.arrive()
    }

    // Start the next step straight away while a key is held, for smooth walking
    if (this.progress === 1) {
      for (const dir of this.held) {
        const nx = this.px + DX[dir]
        const ny = this.py + DY[dir]
        if (this.world.walkable(nx, ny)) {
          this.fromX = this.px
          this.fromY = this.py
          this.px = nx
          this.py = ny
          this.progress = 0
          break
        }
      }
    }

    const [x, y] = this.playerPos()
    const hits = touching(this.enemies, x, y)
    if (!hits.length) return
    if (this.goldenLeft) {
      // Golden: touching an enemy squashes it instead
      this.enemies = this.enemies.filter(e => !hits.includes(e))
      for (const e of hits) {
        const [ex, ey] = enemyPos(e)
        this.state.score += KILL_POINTS
        this.popups.push({ x: ex, y: ey, text: `+${KILL_POINTS}`, color: COLORS.golden, age: 0 })
        this.events.onKill?.()
      }
      this.events.onChange?.(this.state)
      return
    }
    this.held = []
    this.setPhase('dead')
  }

  /** Where the player is right now, part-way through a step */
  private playerPos(): [number, number] {
    const ease = 1 - (1 - this.progress) ** 2
    return [this.fromX + (this.px - this.fromX) * ease, this.fromY + (this.py - this.fromY) * ease]
  }

  private arrive() {
    const kind = this.world.take(this.px, this.py)
    if (kind === undefined) return
    const t = TREASURES[kind]!
    this.state.score += t.value
    this.state.counts[kind]! += 1
    if (kind === GOLDEN_KIND) this.goldenLeft = GOLDEN_MS
    this.popups.push({ x: this.px, y: this.py, text: `+${t.value}`, color: t.color, age: 0 })
    this.events.onCollect?.(kind)
    this.events.onChange?.(this.state)
  }

  private draw(now: number) {
    const { ctx, tile, width, height } = this
    const [camX, camY] = this.playerPos()

    // Screen position of tile (tx, ty)
    const ox = width / 2 - (camX + 0.5) * tile
    const oy = height / 2 - (camY + 0.5) * tile

    ctx.fillStyle = COLORS.rock
    ctx.fillRect(0, 0, width, height)

    const x0 = Math.floor(-ox / tile) - 1
    const y0 = Math.floor(-oy / tile) - 1
    const x1 = x0 + Math.ceil(width / tile) + 2
    const y1 = y0 + Math.ceil(height / tile) + 2

    // Generate a ring of chunks just outside the view so walking never stalls
    const pad = CHUNK_TILES / 2
    for (let cy = Math.floor((y0 - pad) / CHUNK_TILES); cy <= Math.floor((y1 + pad) / CHUNK_TILES); cy++) {
      for (let cx = Math.floor((x0 - pad) / CHUNK_TILES); cx <= Math.floor((x1 + pad) / CHUNK_TILES); cx++) {
        this.world.chunk(cx, cy)
      }
    }

    // Floor: plain coloured blocks with a hairline gap so the grid shows
    const gap = Math.max(1, tile * 0.04)
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const g = this.world.ground(tx, ty)
        const sx = ox + tx * tile
        const sy = oy + ty * tile
        if (g === ROCK) {
          // A lighter lip where rock meets floor gives the walls some depth
          if (this.world.ground(tx, ty + 1) !== ROCK) {
            ctx.fillStyle = COLORS.rockEdge
            ctx.fillRect(sx, sy + tile * 0.6, tile, tile * 0.4)
          }
          continue
        }
        ctx.fillStyle = g === HALL_FLOOR ? COLORS.hall : COLORS.room
        ctx.fillRect(sx + gap / 2, sy + gap / 2, tile - gap, tile - gap)
      }
    }

    // Treasure, gently bobbing
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const kind = this.world.treasureAt(tx, ty)
        if (kind === undefined) continue
        const bob = Math.sin(now / 300 + tx * 1.7 + ty) * tile * 0.06
        drawTreasure(ctx, kind, ox + (tx + 0.5) * tile, oy + (ty + 0.5) * tile + bob, tile * 0.62)
      }
    }

    // Enemies: red blocks, the same size as the player
    const ps = tile * 0.78
    const block = (sx: number, sy: number, color: string) => {
      ctx.fillStyle = COLORS.playerEdge
      ctx.fillRect(sx - ps / 2 - 2, sy - ps / 2 - 2, ps + 4, ps + 4)
      ctx.fillStyle = color
      ctx.fillRect(sx - ps / 2, sy - ps / 2, ps, ps)
    }
    // While golden they go pale (safe to squash), blinking red again as it runs out
    const golden = this.goldenLeft > 0
    const blink = golden && this.goldenLeft < GOLDEN_WARN_MS && Math.floor(now / 150) % 2 === 0
    const enemyColor = golden && !blink ? COLORS.enemyScared : COLORS.enemy
    for (const e of this.enemies) {
      const [ex, ey] = enemyPos(e)
      const sx = ox + (ex + 0.5) * tile
      const sy = oy + (ey + 0.5) * tile
      if (sx < -tile || sy < -tile || sx > width + tile || sy > height + tile) continue
      block(sx, sy, enemyColor)
    }

    // Player: one orange block; gold with a glow in golden mode; flashes when caught
    const hop = Math.sin(this.progress * Math.PI) * tile * 0.12
    const caught = this.phase === 'dead' && Math.floor(this.deadFor / 120) % 2 === 0
    if (golden) {
      const glow = ps * (0.75 + Math.sin(now / 120) * 0.08)
      ctx.fillStyle = 'rgb(250 204 21 / 0.35)'
      ctx.fillRect(width / 2 - glow, height / 2 - hop - glow, glow * 2, glow * 2)
    }
    block(width / 2, height / 2 - hop, caught ? '#fff' : golden && !blink ? COLORS.golden : COLORS.player)

    // "+25" pop-ups float up from collected treasure
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `900 ${Math.round(tile * 0.6)}px Nunito, system-ui, sans-serif`
    for (const p of this.popups) {
      const k = p.age / 900
      ctx.globalAlpha = 1 - k
      ctx.lineWidth = 4
      ctx.strokeStyle = COLORS.playerEdge
      const sx = ox + (p.x + 0.5) * tile
      const sy = oy + (p.y + 0.5) * tile - k * tile * 1.6
      ctx.strokeText(p.text, sx, sy)
      ctx.fillStyle = '#fff'
      ctx.fillText(p.text, sx, sy)
    }
    ctx.globalAlpha = 1

    this.drawHud()
  }

  /** Score, live, in the corner of the canvas */
  private drawHud() {
    const { ctx } = this
    const found = this.state.counts.reduce((a, b) => a + b, 0)
    const pad = 12
    const w = 170
    const h = 64
    ctx.fillStyle = COLORS.hud
    ctx.beginPath()
    ctx.roundRect(pad, pad, w, h, 14)
    ctx.fill()

    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = COLORS.hudText
    ctx.font = '800 12px Nunito, system-ui, sans-serif'
    ctx.fillText('SCORE', pad + 14, pad + 22)
    ctx.fillStyle = COLORS.hudScore
    ctx.font = '28px "Lilita One", system-ui, sans-serif'
    ctx.fillText(String(this.state.score), pad + 14, pad + 52)

    ctx.textAlign = 'right'
    ctx.fillStyle = COLORS.hudText
    ctx.font = '800 12px Nunito, system-ui, sans-serif'
    ctx.fillText('FOUND', pad + w - 14, pad + 22)
    ctx.font = '22px "Lilita One", system-ui, sans-serif'
    ctx.fillText(String(found), pad + w - 14, pad + 50)

    // Golden mode timer bar under the score
    if (this.goldenLeft > 0) {
      const by = pad + h + 8
      ctx.fillStyle = COLORS.hud
      ctx.beginPath()
      ctx.roundRect(pad, by, w, 26, 13)
      ctx.fill()
      ctx.fillStyle = COLORS.golden
      ctx.beginPath()
      ctx.roundRect(pad + 4, by + 4, (w - 8) * (this.goldenLeft / GOLDEN_MS), 18, 9)
      ctx.fill()
      ctx.fillStyle = COLORS.playerEdge
      ctx.textAlign = 'center'
      ctx.font = '900 11px Nunito, system-ui, sans-serif'
      ctx.fillText(`GOLDEN ${Math.ceil(this.goldenLeft / 1000)}s`, pad + w / 2, by + 17)
    }
  }
}
