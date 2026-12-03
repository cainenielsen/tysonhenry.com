import { collapseChunk, DX, DY, HALL, mulberry32, OPPOSITE, ROOM, TILES, WALL } from './wfc'
import type { Rng, Socket, Sockets } from './wfc'
import { pickTreasure } from './treasures'

/** Cells per chunk side, and floor tiles per cell side */
export const CHUNK_CELLS = 10
export const CELL_TILES = 3
export const CHUNK_TILES = CHUNK_CELLS * CELL_TILES

/** What a single floor tile is */
export const ROCK = 0
export const HALL_FLOOR = 1
export const ROOM_FLOOR = 2
export type Ground = typeof ROCK | typeof HALL_FLOOR | typeof ROOM_FLOOR

/** Trap floor: looks like floor, cracks when stepped on, becomes a hole when left */
export const TRAP_HIDDEN = 0
export const TRAP_CRACKED = 1
export const TRAP_HOLE = 2
export type TrapState = typeof TRAP_HIDDEN | typeof TRAP_CRACKED | typeof TRAP_HOLE

export interface Chunk {
  cx: number
  cy: number
  /** Tile index (into TILES) for every cell */
  cells: Uint8Array
  /** Ground for every floor tile */
  ground: Uint8Array
  /** Treasure kind by tile index within the chunk */
  treasure: Map<number, number>
  /** Trap tiles by tile index within the chunk */
  traps: Map<number, TrapState>
}

const key = (cx: number, cy: number) => `${cx},${cy}`

/**
 * Turn one cell's sockets into its 3x3 block of floor tiles.
 * The middle is open whenever any side is; the middle of each side is open
 * when that side is; corners only open between two room sides, which makes
 * rooms wide open and halls one tile wide.
 */
export function cellGround(s: Sockets): Ground[] {
  const rooms = s.filter(x => x === ROOM).length
  const fill: Ground = rooms >= 2 ? ROOM_FLOOR : HALL_FLOOR
  const side = (d: number): Ground => (s[d] === WALL ? ROCK : s[d] === HALL ? HALL_FLOOR : fill)
  const corner = (a: number, b: number): Ground => (s[a] === ROOM && s[b] === ROOM ? ROOM_FLOOR : ROCK)
  const middle: Ground = s.some(x => x !== WALL) ? fill : ROCK
  return [
    corner(0, 3), side(0), corner(0, 1),
    side(3), middle, side(1),
    corner(2, 3), side(2), corner(2, 1),
  ]
}

/**
 * The endless maze. Two layers of memory:
 * - `layouts` keeps every cell layout ever solved (100 bytes a chunk), so the
 *   maze stays the same wherever you go, forever.
 * - `chunks` holds the full floor and treasure only for chunks near the
 *   player; far ones are dropped by `trim()` and rebuilt from their layout
 *   when you come back, so memory stays small however long you play.
 */
export class World {
  private chunks = new Map<string, Chunk>()
  private layouts = new Map<string, Uint8Array>()
  private last: Chunk | undefined
  readonly rng: Rng

  constructor(seed = Math.floor(Math.random() * 2 ** 31)) {
    this.rng = mulberry32(seed)
  }

  /** Chunks with full floor data in memory */
  get size() {
    return this.chunks.size
  }

  /** Chunk layouts solved so far */
  get explored() {
    return this.layouts.size
  }

  peek(cx: number, cy: number): Chunk | undefined {
    return this.chunks.get(key(cx, cy))
  }

  /** Drop the floor data of chunks more than `radius` chunks from a tile (layouts are kept) */
  trim(tx: number, ty: number, radius = 5) {
    const pcx = Math.floor(tx / CHUNK_TILES)
    const pcy = Math.floor(ty / CHUNK_TILES)
    for (const [k, c] of this.chunks) {
      if (Math.max(Math.abs(c.cx - pcx), Math.abs(c.cy - pcy)) > radius) {
        this.chunks.delete(k)
        if (this.last === c) this.last = undefined
      }
    }
  }

  /** The chunk at chunk coordinates, generating it the first time it is needed */
  chunk(cx: number, cy: number): Chunk {
    if (this.last && this.last.cx === cx && this.last.cy === cy) return this.last
    let c = this.chunks.get(key(cx, cy))
    if (!c) c = this.generate(cx, cy)
    this.last = c
    return c
  }

  /** The cell layout for a chunk: solved once with wave function collapse, then kept */
  private layout(cx: number, cy: number): Uint8Array {
    const k = key(cx, cy)
    const known = this.layouts.get(k)
    if (known) return known
    const N = CHUNK_CELLS
    // A side of this chunk must match whatever its neighbour already has there
    const neighbours = [0, 1, 2, 3].map(d => this.layouts.get(key(cx + DX[d]!, cy + DY[d]!)))
    const cells = collapseChunk(N, this.rng, (side, i): Socket | null => {
      const nb = neighbours[side]
      if (!nb) return null
      const x = side === 1 ? 0 : side === 3 ? N - 1 : i
      const y = side === 0 ? N - 1 : side === 2 ? 0 : i
      return TILES[nb[y * N + x]!]!.sockets[OPPOSITE[side]!]!
    })
    this.layouts.set(k, cells)
    return cells
  }

  private generate(cx: number, cy: number): Chunk {
    const N = CHUNK_CELLS
    const cells = this.layout(cx, cy)

    const ground = new Uint8Array(CHUNK_TILES * CHUNK_TILES)
    for (let cy2 = 0; cy2 < N; cy2++) {
      for (let cx2 = 0; cx2 < N; cx2++) {
        const g = cellGround(TILES[cells[cy2 * N + cx2]!]!.sockets)
        for (let i = 0; i < 9; i++) {
          const tx = cx2 * CELL_TILES + (i % 3)
          const ty = cy2 * CELL_TILES + Math.floor(i / 3)
          ground[ty * CHUNK_TILES + tx] = g[i]!
        }
      }
    }

    // Scatter treasure (rooms hold more than halls) and hidden trap floors
    // (mostly in halls, where they make one-way passages). Both are fresh each
    // time a chunk is rebuilt.
    const treasure = new Map<number, number>()
    const traps = new Map<number, TrapState>()
    for (let i = 0; i < ground.length; i++) {
      const g = ground[i]
      if (g === ROCK) continue
      const room = g === ROOM_FLOOR
      if (this.rng() < (room ? 0.03 : 0.012)) treasure.set(i, pickTreasure(this.rng))
      else if (this.rng() < (room ? 0.006 : 0.02)) traps.set(i, TRAP_HIDDEN)
    }

    const chunk: Chunk = { cx, cy, cells, ground, treasure, traps }
    this.chunks.set(key(cx, cy), chunk)
    return chunk
  }

  private locate(tx: number, ty: number) {
    const cx = Math.floor(tx / CHUNK_TILES)
    const cy = Math.floor(ty / CHUNK_TILES)
    const chunk = this.chunk(cx, cy)
    const i = (ty - cy * CHUNK_TILES) * CHUNK_TILES + (tx - cx * CHUNK_TILES)
    return { chunk, i }
  }

  ground(tx: number, ty: number): Ground {
    const { chunk, i } = this.locate(tx, ty)
    return chunk.ground[i] as Ground
  }

  /** Floor that can be entered: not rock, and not a collapsed trap */
  walkable(tx: number, ty: number): boolean {
    const { chunk, i } = this.locate(tx, ty)
    return chunk.ground[i] !== ROCK && chunk.traps.get(i) !== TRAP_HOLE
  }

  trapAt(tx: number, ty: number): TrapState | undefined {
    const { chunk, i } = this.locate(tx, ty)
    return chunk.traps.get(i)
  }

  /** Change a trap's state (only on tiles that are traps). Returns true if it changed */
  setTrap(tx: number, ty: number, state: TrapState): boolean {
    const { chunk, i } = this.locate(tx, ty)
    const now = chunk.traps.get(i)
    if (now === undefined || now === state) return false
    chunk.traps.set(i, state)
    return true
  }

  treasureAt(tx: number, ty: number): number | undefined {
    const { chunk, i } = this.locate(tx, ty)
    return chunk.treasure.get(i)
  }

  /** Remove and return the treasure on a tile, if any */
  take(tx: number, ty: number): number | undefined {
    const { chunk, i } = this.locate(tx, ty)
    const kind = chunk.treasure.get(i)
    if (kind !== undefined) chunk.treasure.delete(i)
    return kind
  }

  /** How many floor tiles can be reached from a tile (stops counting at `limit`) */
  reach(tx: number, ty: number, limit: number): number {
    const seen = new Set<string>([`${tx},${ty}`])
    const queue: [number, number][] = [[tx, ty]]
    while (queue.length && seen.size < limit) {
      const [x, y] = queue.shift()!
      for (let d = 0; d < 4; d++) {
        const nx = x + DX[d]!
        const ny = y + DY[d]!
        const k = `${nx},${ny}`
        if (!seen.has(k) && this.walkable(nx, ny)) {
          seen.add(k)
          queue.push([nx, ny])
        }
      }
    }
    return Math.min(seen.size, limit)
  }

  /**
   * A random floor tile somewhere in the endless maze, inside an area big
   * enough to explore (never a sealed-off pocket).
   */
  spawn(range = 2000): { x: number, y: number } {
    for (;;) {
      const cx = Math.floor((this.rng() * 2 - 1) * range)
      const cy = Math.floor((this.rng() * 2 - 1) * range)
      const chunk = this.chunk(cx, cy)
      const floors: number[] = []
      chunk.ground.forEach((g, i) => g !== ROCK && floors.push(i))
      if (!floors.length) continue
      const i = floors[Math.floor(this.rng() * floors.length)]!
      const x = cx * CHUNK_TILES + (i % CHUNK_TILES)
      const y = cy * CHUNK_TILES + Math.floor(i / CHUNK_TILES)
      if (this.reach(x, y, 1500) < 1500) continue
      chunk.treasure.delete(i)
      chunk.traps.delete(i)
      return { x, y }
    }
  }
}
