import { describe, expect, it } from 'vitest'
import { collapseChunk, DX, DY, mulberry32, OPPOSITE, TILES } from '../../app/game/wfc'
import { CHUNK_CELLS, ROCK, World } from '../../app/game/world'
import { pickTreasure, TREASURES } from '../../app/game/treasures'

const sockets = (w: World, cx: number, cy: number, x: number, y: number) =>
  TILES[w.chunk(cx, cy).cells[y * CHUNK_CELLS + x]!]!.sockets

describe('wave function collapse', () => {
  it('has every socket combination, so it can never get stuck', () => {
    expect(TILES).toHaveLength(81)
    expect(TILES.every(t => t.weight > 0)).toBe(true)
  })

  it('makes neighbouring cells agree inside a chunk', () => {
    const N = 12
    const cells = collapseChunk(N, mulberry32(42), () => null)
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        for (let d = 0; d < 4; d++) {
          const nx = x + DX[d]!
          const ny = y + DY[d]!
          if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue
          expect(TILES[cells[y * N + x]!]!.sockets[d]).toBe(TILES[cells[ny * N + nx]!]!.sockets[OPPOSITE[d]!])
        }
      }
    }
  })

  it('stitches chunks together seamlessly, in any order', () => {
    const w = new World(7)
    // Generate out of order so edges get pinned from different sides
    for (const [cx, cy] of [[0, 0], [2, 0], [1, 0], [1, 1], [0, 1], [2, 1], [1, -1]] as const) w.chunk(cx, cy)
    const last = CHUNK_CELLS - 1
    for (let i = 0; i < CHUNK_CELLS; i++) {
      expect(sockets(w, 0, 0, last, i)[1]).toBe(sockets(w, 1, 0, 0, i)[3]) // east/west
      expect(sockets(w, 1, 0, last, i)[1]).toBe(sockets(w, 2, 0, 0, i)[3])
      expect(sockets(w, 1, 0, i, last)[2]).toBe(sockets(w, 1, 1, i, 0)[0]) // south/north
      expect(sockets(w, 1, -1, i, last)[2]).toBe(sockets(w, 1, 0, i, 0)[0])
    }
  })
})

describe('world', () => {
  it('spawns the player on open floor with plenty of room to explore', () => {
    for (const seed of [1, 2, 3]) {
      const w = new World(seed)
      const { x, y } = w.spawn()
      expect(w.ground(x, y)).not.toBe(ROCK)
      expect(w.treasureAt(x, y)).toBeUndefined()
      expect(w.reach(x, y, 3000)).toBe(3000)
    }
  })

  it('lets treasure be picked up once', () => {
    const w = new World(5)
    const chunk = w.chunk(0, 0)
    const [i, kind] = [...chunk.treasure][0]!
    const x = i % 30
    const y = Math.floor(i / 30)
    expect(w.take(x, y)).toBe(kind)
    expect(w.take(x, y)).toBeUndefined()
  })
})

describe('treasure', () => {
  it('has 10 kinds, each with its own shape and colour', () => {
    expect(TREASURES).toHaveLength(10)
    expect(new Set(TREASURES.map(t => t.shape)).size).toBe(10)
    expect(new Set(TREASURES.map(t => t.color)).size).toBe(10)
  })

  it('makes rarer treasure worth more', () => {
    for (let i = 1; i < TREASURES.length; i++) {
      expect(TREASURES[i]!.value).toBeGreaterThan(TREASURES[i - 1]!.value)
      expect(TREASURES[i]!.rarity).toBeLessThan(TREASURES[i - 1]!.rarity)
    }
    const rng = mulberry32(9)
    const seen = new Set(Array.from({ length: 5000 }, () => pickTreasure(rng)))
    expect(seen.size).toBe(10)
  })
})
