import { CHUNK_TILES, HALL_FLOOR, ROCK, World } from './world'
import { drawTreasure, TREASURES } from './treasures'
import { DX, DY } from './wfc'

/** 0 north, 1 east, 2 south, 3 west (same order as the maze sides) */
export type Dir = 0 | 1 | 2 | 3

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
  hud: 'rgb(42 26 16 / 0.82)',
  hudText: '#fff4e8',
  hudScore: '#fcd34d',
}

const STEP_MS = 115 // time to walk one tile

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

  state: GameState = { score: 0, counts: TREASURES.map(() => 0) }

  constructor(
    private canvas: HTMLCanvasElement,
    private onChange: (state: GameState) => void = () => {},
    private onCollect: (kind: number) => void = () => {},
  ) {
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas is not supported')
    this.ctx = ctx
    this.reset()
  }

  /** Brand-new endless maze, new random spawn, score back to zero */
  reset() {
    this.world = new World()
    const { x, y } = this.world.spawn()
    this.px = this.fromX = x
    this.py = this.fromY = y
    this.progress = 1
    this.popups = []
    this.state = { score: 0, counts: TREASURES.map(() => 0) }
    this.onChange(this.state)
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

  /** Arrow held down: the most recent one wins */
  press(dir: Dir) {
    this.held = [dir, ...this.held.filter(d => d !== dir)]
  }

  release(dir: Dir) {
    this.held = this.held.filter(d => d !== dir)
  }

  releaseAll() {
    this.held = []
  }

  private update(dt: number) {
    if (this.progress < 1) {
      this.progress = Math.min(1, this.progress + dt / STEP_MS)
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

    for (const p of this.popups) p.age += dt
    this.popups = this.popups.filter(p => p.age < 900)
  }

  private arrive() {
    const kind = this.world.take(this.px, this.py)
    if (kind === undefined) return
    const t = TREASURES[kind]!
    this.state.score += t.value
    this.state.counts[kind]! += 1
    this.popups.push({ x: this.px, y: this.py, text: `+${t.value}`, color: t.color, age: 0 })
    this.onCollect(kind)
    this.onChange(this.state)
  }

  private draw(now: number) {
    const { ctx, tile, width, height } = this
    const ease = 1 - (1 - this.progress) ** 2
    const camX = this.fromX + (this.px - this.fromX) * ease
    const camY = this.fromY + (this.py - this.fromY) * ease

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

    // Player: one orange block
    const ps = tile * 0.78
    const pxs = width / 2 - ps / 2
    const pys = height / 2 - ps / 2 - Math.sin(this.progress * Math.PI) * tile * 0.12
    ctx.fillStyle = COLORS.playerEdge
    ctx.fillRect(pxs - 2, pys - 2, ps + 4, ps + 4)
    ctx.fillStyle = COLORS.player
    ctx.fillRect(pxs, pys, ps, ps)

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
  }
}
