import { CHUNK_TILES, HALL_FLOOR, ROCK, TRAP_CRACKED, TRAP_HIDDEN, TRAP_HOLE, World } from './world'
import { drawTreasure, GOLDEN_KIND, TREASURES } from './treasures'
import { DX, DY } from './wfc'
import { enemyPos, enemyTarget, moveEnemies, occupied, populate, tileKey, touching } from './enemies'
import type { Enemy, View } from './enemies'
import { moveWolf, spawnWolf, WOLF_LIFETIME_MS } from './wolf'
import type { Wolf } from './wolf'

/** 0 north, 1 east, 2 south, 3 west (same order as the maze sides) */
export type Dir = 0 | 1 | 2 | 3

/** Start screen, playing, the moment of being caught (puff of smoke), game over */
export type Phase = 'ready' | 'playing' | 'dying' | 'dead'

/** What ended the run */
export type DeathCause = 'enemy' | 'wolf' | 'trapped'

export interface GameEvents {
  onChange?: (state: GameState) => void
  onCollect?: (kind: number) => void
  onPhase?: (phase: Phase) => void
  /** Golden mode squashed an enemy or the wolf */
  onKill?: () => void
  /** Stepped on a trap floor: it cracks */
  onCrack?: () => void
  /** A trap floor collapsed into a hole */
  onCollapse?: () => void
  /** The wolf has started hunting */
  onWolf?: () => void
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

/** One square of a smoke or dust puff */
interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  size: number
  color: string
}

const COLORS = {
  rock: '#3b2416',
  rockEdge: '#5a3a24',
  hall: '#f6dcc0',
  room: '#fff4e8',
  // Trap floor is a hair darker than normal floor: a sharp eye can spot it
  hallTrap: '#f0d4b4',
  roomTrap: '#f9ecdc',
  crack: '#f97316', // lava glowing through the cracks
  crackGlow: '#fde047',
  crackedFloor: '#4a2a17',
  hole: '#140c07',
  holeRim: '#2e1d12',
  player: '#ea580c',
  playerEdge: '#2a1a10',
  enemy: '#dc2626',
  enemyScared: '#fca5a5',
  wolf: '#374151',
  wolfScared: '#9ca3af',
  wolfEyes: '#fde047',
  golden: '#facc15',
  smoke: '#ffffff',
  dust: '#a07850',
  hud: 'rgb(42 26 16 / 0.82)',
  hudText: '#fff4e8',
  hudScore: '#fcd34d',
}

const STEP_MS = 115 // time to walk one tile
const GOLDEN_STEP_MS = 92 // a little quicker while golden
const GOLDEN_MS = 8000 // how long the gold crown lasts
const GOLDEN_WARN_MS = 1800 // start blinking this long before it ends
const KILL_POINTS = 20
const WOLF_POINTS = 100
const SAFE_START = 7 // no enemies this close (in tiles) when a game starts
const DYING_MS = 900 // how long the smoke shows before the game-over screen
const WOLF_FIRST_MS = 15000 // no wolf in the first seconds of a run
const WOLF_CHANCE = 0.012 // chance per check (every 400ms) that a wolf turns up
const TRAPPED_REACH = 60 // walled in with fewer floor tiles than this = trapped
const MAX_PARTICLES = 400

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
  private particles: Particle[] = []
  /** Holes opening up right now, for the collapse animation */
  private collapsing: { x: number, y: number, age: number }[] = []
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
  private wolf: Wolf | undefined
  private populateIn = 0
  private dyingFor = 0
  private playTime = 0
  /** Time left in golden mode (0 = normal) */
  private goldenLeft = 0
  phase: Phase = 'ready'
  deathCause: DeathCause = 'enemy'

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
    this.particles = []
    this.collapsing = []
    this.held = []
    this.goldenLeft = 0
    this.playTime = 0
    this.wolf = undefined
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
    this.dyingFor = 0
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

  /** A burst of little squares flying out from a spot (in tiles) */
  private puff(x: number, y: number, color = COLORS.smoke, count = 14) {
    for (let i = 0; i < count && this.particles.length < MAX_PARTICLES; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = 1.2 + Math.random() * 2.6 // tiles per second
      const max = 450 + Math.random() * 450
      this.particles.push({
        x: x + 0.5 + (Math.random() - 0.5) * 0.4,
        y: y + 0.5 + (Math.random() - 0.5) * 0.4,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8, // smoke drifts up
        life: max,
        max,
        size: 0.14 + Math.random() * 0.2,
        color,
      })
    }
  }

  private update(dt: number) {
    for (const p of this.popups) p.age += dt
    this.popups = this.popups.filter(p => p.age < 900)
    for (const p of this.particles) {
      p.life -= dt
      p.x += p.vx * dt / 1000
      p.y += p.vy * dt / 1000
      p.vx *= 0.94
      p.vy *= 0.94
    }
    this.particles = this.particles.filter(p => p.life > 0)
    for (const c of this.collapsing) c.age += dt
    this.collapsing = this.collapsing.filter(c => c.age < 300)

    if (this.phase === 'dead') return // everything freezes where it was

    // Enemies roam on the start screen too, so the maze feels alive
    moveEnemies(this.world, this.enemies, dt, this.world.rng, this.wolf ? [this.wolf] : [])
    this.populateIn -= dt
    if (this.populateIn <= 0) {
      this.populateIn = 400
      this.enemies = populate(this.world, this.enemies, this.px, this.py, enemyTarget(this.state.score), this.world.rng, this.view())
      // Forget the floor of far-away chunks so long games never run out of memory
      this.world.trim(this.px, this.py)
      this.maybeSpawnWolf()
    }

    if (this.phase === 'dying') {
      this.dyingFor += dt
      if (this.dyingFor >= DYING_MS) this.setPhase('dead')
      return
    }
    if (this.phase !== 'playing') return

    this.playTime += dt
    this.goldenLeft = Math.max(0, this.goldenLeft - dt)
    this.updateWolf(dt)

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
          this.leave(this.fromX, this.fromY)
          if (this.phase !== 'playing') return // walled in by a hole
          break
        }
      }
    }

    this.checkHits()
  }

  /** Stepping off a cracked trap floor: it falls in behind you */
  private leave(x: number, y: number) {
    if (this.world.trapAt(x, y) !== TRAP_CRACKED) return
    this.world.setTrap(x, y, TRAP_HOLE)
    this.collapsing.push({ x, y, age: 0 })
    this.puff(x, y, COLORS.dust, 10)
    this.events.onCollapse?.()
    // One-way passages can wall you in: if there's hardly anywhere left to go, it's over
    if (this.world.reach(this.px, this.py, TRAPPED_REACH) < TRAPPED_REACH) this.die('trapped')
  }

  private maybeSpawnWolf() {
    if (this.phase !== 'playing' || this.wolf || this.playTime < WOLF_FIRST_MS) return
    if (this.world.rng() > WOLF_CHANCE) return
    const taken = occupied(this.enemies)
    this.wolf = spawnWolf(this.world, this.px, this.py, this.view(), (x, y) => !taken.has(tileKey(x, y)), this.world.rng)
    if (this.wolf) this.events.onWolf?.()
  }

  private updateWolf(dt: number) {
    const wolf = this.wolf
    if (!wolf) return
    const taken = occupied(this.enemies)
    const alive = moveWolf(this.world, wolf, dt, this.px, this.py, (x, y) => taken.has(tileKey(x, y)))
    if (!alive) {
      // Gave up the hunt: vanishes in a puff of smoke
      const [wx, wy] = enemyPos(wolf)
      this.puff(wx, wy)
      this.wolf = undefined
    }
  }

  private checkHits() {
    const [x, y] = this.playerPos()
    const hits = touching(this.enemies, x, y)
    const wolfHit = this.wolf !== undefined && touching([this.wolf], x, y).length > 0
    if (!hits.length && !wolfHit) return

    if (this.goldenLeft) {
      // Golden: touching an enemy (or the wolf) squashes it instead
      this.enemies = this.enemies.filter(e => !hits.includes(e))
      for (const e of hits) this.squash(e, KILL_POINTS)
      if (wolfHit && this.wolf) {
        this.squash(this.wolf, WOLF_POINTS)
        this.wolf = undefined
      }
      this.events.onChange?.(this.state)
      return
    }
    this.die(wolfHit ? 'wolf' : 'enemy')
  }

  private squash(e: Enemy, points: number) {
    const [ex, ey] = enemyPos(e)
    this.puff(ex, ey)
    this.state.score += points
    this.popups.push({ x: ex, y: ey, text: `+${points}`, color: COLORS.golden, age: 0 })
    this.events.onKill?.()
  }

  private die(cause: DeathCause) {
    this.held = []
    this.deathCause = cause
    const [x, y] = this.playerPos()
    this.puff(x, y, COLORS.smoke, 22)
    this.setPhase('dying')
  }

  /** Where the player is right now, part-way through a step */
  private playerPos(): [number, number] {
    const ease = 1 - (1 - this.progress) ** 2
    return [this.fromX + (this.px - this.fromX) * ease, this.fromY + (this.py - this.fromY) * ease]
  }

  private arrive() {
    // A hidden trap floor cracks under your feet: a warning that it won't hold twice
    if (this.world.setTrap(this.px, this.py, TRAP_CRACKED)) {
      this.puff(this.px, this.py, COLORS.dust, 8)
      this.events.onCrack?.()
    }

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
        const trap = this.world.trapAt(tx, ty)
        const hall = g === HALL_FLOOR
        if (trap === TRAP_HIDDEN) ctx.fillStyle = hall ? COLORS.hallTrap : COLORS.roomTrap
        else ctx.fillStyle = hall ? COLORS.hall : COLORS.room
        ctx.fillRect(sx + gap / 2, sy + gap / 2, tile - gap, tile - gap)
        if (trap === TRAP_CRACKED) this.drawCracks(sx, sy)
        else if (trap === TRAP_HOLE) this.drawHole(tx, ty, sx, sy)
      }
    }

    // Cracked floor glows: a pulsing lava halo that spills onto the tiles around it,
    // so it shows even while the player is standing on top of it
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        if (this.world.trapAt(tx, ty) !== TRAP_CRACKED) continue
        const ring = tile * 0.2
        ctx.globalAlpha = 0.55 + Math.sin(now / 110) * 0.2
        ctx.strokeStyle = COLORS.crack
        ctx.lineWidth = ring
        ctx.strokeRect(ox + tx * tile - ring / 2, oy + ty * tile - ring / 2, tile + ring, tile + ring)
        ctx.globalAlpha = 1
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
    const visible = (sx: number, sy: number) => sx > -tile && sy > -tile && sx < width + tile && sy < height + tile
    // While golden they go pale (safe to squash), blinking back as it runs out
    const golden = this.goldenLeft > 0
    const blink = golden && this.goldenLeft < GOLDEN_WARN_MS && Math.floor(now / 150) % 2 === 0
    const scared = golden && !blink
    for (const e of this.enemies) {
      const [ex, ey] = enemyPos(e)
      const sx = ox + (ex + 0.5) * tile
      const sy = oy + (ey + 0.5) * tile
      if (visible(sx, sy)) block(sx, sy, scared ? COLORS.enemyScared : COLORS.enemy)
    }

    // The wolf: a dark grey block with two yellow eyes looking where it's going
    if (this.wolf) {
      const [wx, wy] = enemyPos(this.wolf)
      const sx = ox + (wx + 0.5) * tile
      const sy = oy + (wy + 0.5) * tile
      if (visible(sx, sy)) {
        block(sx, sy, scared ? COLORS.wolfScared : COLORS.wolf)
        const look = tile * 0.12
        const ex = sx + DX[this.wolf.dir as Dir] * look
        const ey = sy + DY[this.wolf.dir as Dir] * look
        const eye = Math.max(2, tile * 0.12)
        ctx.fillStyle = COLORS.wolfEyes
        ctx.fillRect(ex - tile * 0.18 - eye / 2, ey - tile * 0.1 - eye / 2, eye, eye)
        ctx.fillRect(ex + tile * 0.18 - eye / 2, ey - tile * 0.1 - eye / 2, eye, eye)
      }
      else {
        this.drawWolfPointer(sx, sy)
      }
    }

    // Player: one orange block; gold with a glow in golden mode; gone in a puff when caught
    const hop = Math.sin(this.progress * Math.PI) * tile * 0.12
    if (this.phase !== 'dying' && this.phase !== 'dead') {
      if (golden) {
        const glow = ps * (0.75 + Math.sin(now / 120) * 0.08)
        ctx.fillStyle = 'rgb(250 204 21 / 0.35)'
        ctx.fillRect(width / 2 - glow, height / 2 - hop - glow, glow * 2, glow * 2)
      }
      // Wobble while standing on cracked floor: it won't hold!
      const onCrack = this.progress === 1 && this.world.trapAt(this.px, this.py) === TRAP_CRACKED
      const wobble = onCrack ? Math.sin(now / 35) * tile * 0.05 : 0
      block(width / 2 + wobble, height / 2 - hop, scared ? COLORS.golden : COLORS.player)
    }

    // Smoke and dust
    for (const p of this.particles) {
      const s = p.size * tile * (0.6 + 0.4 * (p.life / p.max))
      ctx.globalAlpha = Math.min(1, (p.life / p.max) * 1.4)
      ctx.fillStyle = p.color
      ctx.fillRect(ox + p.x * tile - s / 2, oy + p.y * tile - s / 2, s, s)
    }
    ctx.globalAlpha = 1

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

  /**
   * Cracked floor: darker, sunken-looking, with thick jagged cracks running
   * edge to edge, so it's obvious this tile won't hold once you step off.
   */
  private drawCracks(sx: number, sy: number) {
    const { ctx, tile } = this
    const gap = Math.max(1, tile * 0.04)
    ctx.fillStyle = COLORS.crackedFloor
    ctx.fillRect(sx + gap / 2, sy + gap / 2, tile - gap, tile - gap)
    // Jagged cracks drawn on a 10x10 grid inside the tile
    const u = tile / 10
    const cracks: [number, number][][] = [
      [[0.5, 2], [3, 3.5], [4.5, 2.5], [6, 4.5], [9.5, 3.5]],
      [[4.5, 2.5], [4, 0.5]],
      [[6, 4.5], [5, 7], [7.5, 8], [7, 9.5]],
      [[5, 7], [2, 6.5], [0.5, 8.5]],
    ]
    ctx.lineJoin = 'miter'
    ctx.lineCap = 'square'
    // Wide orange cracks with a hot yellow core, flickering a little
    const flicker = 0.85 + Math.sin(performance.now() / 90) * 0.15
    for (const [color, width] of [[COLORS.crack, 0.13], [COLORS.crackGlow, 0.05]] as const) {
      ctx.strokeStyle = color
      ctx.globalAlpha = color === COLORS.crackGlow ? flicker : 1
      ctx.lineWidth = Math.max(1.5, tile * width)
      for (const line of cracks) {
        ctx.beginPath()
        line.forEach(([x, y], i) => i ? ctx.lineTo(sx + x * u, sy + y * u) : ctx.moveTo(sx + x * u, sy + y * u))
        ctx.stroke()
      }
    }
    ctx.globalAlpha = 1
    // A glowing lava frame, so it shows even around the player standing on it
    const edge = Math.max(2, tile * 0.09)
    ctx.strokeStyle = COLORS.crackGlow
    ctx.lineWidth = edge
    ctx.strokeRect(sx + gap / 2 + edge / 2, sy + gap / 2 + edge / 2, tile - gap - edge, tile - gap - edge)
  }

  /** A dark pit; it opens up from the middle when it has just collapsed */
  private drawHole(tx: number, ty: number, sx: number, sy: number) {
    const { ctx, tile } = this
    const anim = this.collapsing.find(c => c.x === tx && c.y === ty)
    const k = anim ? Math.min(1, anim.age / 250) : 1
    const s = tile * (0.3 + 0.7 * k)
    const cx = sx + tile / 2
    const cy = sy + tile / 2
    const lip = Math.max(2, s * 0.18)
    ctx.fillStyle = COLORS.holeRim
    ctx.fillRect(cx - s / 2, cy - s / 2, s, s)
    ctx.fillStyle = COLORS.hole
    ctx.fillRect(cx - s / 2 + 2, cy - s / 2 + lip, s - 4, s - lip - 2)
  }

  /** A small arrow at the screen edge pointing to a wolf that is out of sight */
  private drawWolfPointer(sx: number, sy: number) {
    const { ctx, width, height } = this
    const cx = width / 2
    const cy = height / 2
    const angle = Math.atan2(sy - cy, sx - cx)
    const margin = 22
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const t = Math.min(
      cos ? Math.abs((width / 2 - margin) / cos) : Infinity,
      sin ? Math.abs((height / 2 - margin) / sin) : Infinity,
    )
    ctx.save()
    ctx.translate(cx + cos * t, cy + sin * t)
    ctx.rotate(angle)
    ctx.fillStyle = COLORS.wolf
    ctx.strokeStyle = COLORS.wolfEyes
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(12, 0)
    ctx.lineTo(-8, -9)
    ctx.lineTo(-8, 9)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }

  /** Score, live, in the corner of the canvas, with golden and wolf timers under it */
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

    let by = pad + h + 8
    const bar = (fill: string, part: number, text: string, textColor: string) => {
      ctx.fillStyle = COLORS.hud
      ctx.beginPath()
      ctx.roundRect(pad, by, w, 26, 13)
      ctx.fill()
      ctx.fillStyle = fill
      ctx.beginPath()
      ctx.roundRect(pad + 4, by + 4, Math.max(18, (w - 8) * part), 18, 9)
      ctx.fill()
      ctx.fillStyle = textColor
      ctx.textAlign = 'center'
      ctx.font = '900 11px Nunito, system-ui, sans-serif'
      ctx.fillText(text, pad + w / 2, by + 17)
      by += 34
    }
    if (this.goldenLeft > 0) {
      bar(COLORS.golden, this.goldenLeft / GOLDEN_MS, `GOLDEN ${Math.ceil(this.goldenLeft / 1000)}s`, COLORS.playerEdge)
    }
    if (this.wolf) {
      bar(COLORS.wolf, this.wolf.life / WOLF_LIFETIME_MS, `WOLF HUNTING ${Math.ceil(this.wolf.life / 1000)}s`, COLORS.hudText)
    }
  }
}
