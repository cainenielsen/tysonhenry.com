import { describe, expect, it } from 'vitest'
import { firstStep, moveWolf, spawnWolf, WOLF_LIFETIME_MS, WOLF_STEP_MS } from '../../app/game/wolf'
import { onScreen } from '../../app/game/enemies'
import { World, TRAP_CRACKED, TRAP_HOLE } from '../../app/game/world'
import { DX, DY } from '../../app/game/wfc'

const view = { halfW: 12, halfH: 9 }

describe('wolf', () => {
  it('spawns off screen with a real path to the player', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const w = new World(seed)
      const { x, y } = w.spawn()
      let wolf
      for (let i = 0; i < 10 && !wolf; i++) wolf = spawnWolf(w, x, y, view, () => true, w.rng)
      expect(wolf).toBeDefined()
      expect(onScreen(wolf!.x, wolf!.y, x, y, view)).toBe(false)
      expect(w.walkable(wolf!.x, wolf!.y)).toBe(true)
    }
  })

  it('chases the player down along the maze and catches a player who stands still', () => {
    const w = new World(8)
    const { x, y } = w.spawn()
    let wolf
    for (let i = 0; i < 10 && !wolf; i++) wolf = spawnWolf(w, x, y, view, () => true, w.rng)
    let steps = 0
    while ((wolf!.x !== x || wolf!.y !== y) && steps < 500) {
      const bx = wolf!.x
      const by = wolf!.y
      expect(moveWolf(w, wolf!, WOLF_STEP_MS, x, y, () => false)).toBe(true)
      expect(Math.abs(wolf!.x - bx) + Math.abs(wolf!.y - by)).toBeLessThanOrEqual(1)
      expect(w.walkable(wolf!.x, wolf!.y)).toBe(true)
      steps++
    }
    expect(wolf!.x).toBe(x)
    expect(wolf!.y).toBe(y)
  })

  it('gives up after its time runs out', () => {
    const w = new World(9)
    const { x, y } = w.spawn()
    let wolf
    for (let i = 0; i < 10 && !wolf; i++) wolf = spawnWolf(w, x, y, view, () => true, w.rng)
    expect(moveWolf(w, wolf!, WOLF_LIFETIME_MS - 1, x + 9999, y, () => false)).toBe(true)
    expect(moveWolf(w, wolf!, 2, x, y, () => false)).toBe(false)
  })

  it('cannot get through when every way in is blocked', () => {
    const w = new World(10)
    const { x, y } = w.spawn()
    const ring = new Set([0, 1, 2, 3].map(d => `${x + DX[d]!},${y + DY[d]!}`))
    const from = { x: x + 20, y }
    expect(firstStep(w, from.x, from.y, x, y, (bx, by) => ring.has(`${bx},${by}`))).toBeUndefined()
  })
})

describe('trap floors', () => {
  it('crack, then become holes nothing can walk on', () => {
    const w = new World(4)
    const chunk = w.chunk(0, 0)
    expect(chunk.traps.size).toBeGreaterThan(0)
    const [i] = [...chunk.traps.keys()]
    const tx = i! % 30
    const ty = Math.floor(i! / 30)
    expect(w.walkable(tx, ty)).toBe(true) // looks and works like floor at first
    expect(w.setTrap(tx, ty, TRAP_CRACKED)).toBe(true)
    expect(w.walkable(tx, ty)).toBe(true) // cracked: you can still step off
    expect(w.setTrap(tx, ty, TRAP_HOLE)).toBe(true)
    expect(w.walkable(tx, ty)).toBe(false)
    // Plain floor can't be turned into a hole
    const plain = chunk.ground.findIndex((g, k) => g !== 0 && !chunk.traps.has(k))
    expect(w.setTrap(plain % 30, Math.floor(plain / 30), TRAP_HOLE)).toBe(false)
  })
})
