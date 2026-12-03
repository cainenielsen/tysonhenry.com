import { describe, expect, it } from 'vitest'
import { MazeGame } from '../../app/game/engine'
import type { Dir } from '../../app/game/engine'
import { World, CHUNK_TILES } from '../../app/game/world'

/** A canvas whose 2D context quietly accepts every drawing call */
function fakeCanvas(): HTMLCanvasElement {
  const ctx = new Proxy({}, {
    get: (target: Record<string, unknown>, prop: string) => prop in target ? target[prop] : () => {},
    set: (target: Record<string, unknown>, prop: string, value) => {
      target[prop] = value
      return true
    },
  })
  return { width: 0, height: 0, getContext: () => ctx } as unknown as HTMLCanvasElement
}

describe('long games', () => {
  it('rebuilds forgotten chunks with exactly the same maze', () => {
    const w = new World(21)
    const before = Array.from(w.chunk(0, 0).ground)
    w.chunk(1, 0)
    w.trim(50 * CHUNK_TILES, 0) // far away: everything near the origin is dropped
    expect(w.peek(0, 0)).toBeUndefined()
    expect(Array.from(w.chunk(0, 0).ground)).toEqual(before)
    expect(w.explored).toBe(2)
  })

  it('keeps memory and enemy numbers bounded over a long golden run', () => {
    ;(globalThis as { window?: unknown }).window = { devicePixelRatio: 1 }
    let kills = 0
    const game = new MazeGame(fakeCanvas(), { onKill: () => kills++ })
    const g = game as unknown as {
      update: (dt: number) => void
      draw: (now: number) => void
      world: World
      enemies: unknown[]
      popups: unknown[]
      goldenLeft: number
      px: number
      py: number
      fromX: number
      fromY: number
    }
    game.resize(800, 600)
    game.play()
    const startX = g.px
    const startY = g.py
    let dir: Dir = 1
    let maxLoaded = 0
    // 15 simulated minutes at 60fps, always golden so the run never ends
    for (let frame = 0; frame < 15 * 60 * 60; frame++) {
      g.goldenLeft = 5000
      if (frame % 90 === 0) {
        game.release(dir)
        dir = (Math.random() < 0.6 ? 1 : Math.floor(Math.random() * 4)) as Dir // drift east
        game.press(dir)
      }
      // Every 20 seconds hop a few chunks east, like a player who keeps exploring
      if (frame % 1200 === 1199) {
        let tx = g.px + 3 * CHUNK_TILES
        let ty = g.py
        while (!g.world.walkable(tx, ty)) {
          tx++
          ty++
        }
        Object.assign(g, { px: tx, py: ty, fromX: tx, fromY: ty, progress: 1 })
      }
      g.update(1000 / 60)
      if (frame % 600 === 0) g.draw(frame * 16)
      maxLoaded = Math.max(maxLoaded, g.world.size)
      expect(g.enemies.length).toBeLessThanOrEqual(18)
      expect(g.popups.length).toBeLessThan(60)
    }
    expect(game.phase).toBe('playing')
    expect(kills).toBeGreaterThan(0) // golden mode squashes enemies instead of dying
    expect(Math.hypot(g.px - startX, g.py - startY)).toBeGreaterThan(100 * CHUNK_TILES) // really travelled
    expect(maxLoaded).toBeLessThanOrEqual(11 * 11 + 20) // only chunks near the player stay loaded
    expect(g.world.explored).toBeGreaterThan(300) // ...while the maze itself kept growing
  }, 120_000)
})
