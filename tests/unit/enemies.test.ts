import { describe, expect, it } from 'vitest'
import { ENEMY_STEP_MS, enemyTarget, moveEnemies, populate, touches } from '../../app/game/enemies'
import type { Enemy } from '../../app/game/enemies'
import { World } from '../../app/game/world'
import { mulberry32 } from '../../app/game/wfc'

describe('enemies', () => {
  it('spawn on floor, away from the player, up to the target number', () => {
    const w = new World(11)
    const { x, y } = w.spawn()
    const enemies = populate(w, [], x, y, 8, w.rng)
    expect(enemies.length).toBeGreaterThan(0)
    expect(enemies.length).toBeLessThanOrEqual(8)
    for (const e of enemies) {
      expect(w.walkable(e.x, e.y)).toBe(true)
      expect(Math.hypot(e.x - x, e.y - y)).toBeGreaterThanOrEqual(7)
    }
  })

  it('only ever walk on floor, one tile at a time, and keep going straight while they can', () => {
    const w = new World(3)
    const { x, y } = w.spawn()
    const rng = mulberry32(1)
    const enemies = populate(w, [], x, y, 10, w.rng)
    for (let i = 0; i < 200; i++) {
      const before = enemies.map(e => ({ ...e }))
      moveEnemies(w, enemies, ENEMY_STEP_MS, rng)
      enemies.forEach((e, k) => {
        const b = before[k]!
        expect(w.walkable(e.x, e.y)).toBe(true)
        expect(Math.abs(e.x - b.x) + Math.abs(e.y - b.y)).toBeLessThanOrEqual(1)
        // Changing direction only happens when the way ahead is blocked
        const dx = [0, 1, 0, -1][b.dir]!
        const dy = [-1, 0, 1, 0][b.dir]!
        if (w.walkable(b.x + dx, b.y + dy)) expect(e.dir).toBe(b.dir)
      })
    }
  })

  it('catch the player only when they overlap', () => {
    const e: Enemy = { x: 5, y: 5, fromX: 4, fromY: 5, dir: 1, progress: 0.5 } // at 4.5, 5
    expect(touches([e], 5, 5)).toBe(true)
    expect(touches([e], 5.5, 5)).toBe(false)
    expect(touches([e], 4.5, 6)).toBe(false)
  })

  it('get more numerous as the score climbs, up to a limit', () => {
    expect(enemyTarget(0)).toBe(8)
    expect(enemyTarget(600)).toBeGreaterThan(enemyTarget(0))
    expect(enemyTarget(1e6)).toBe(18)
  })
})
