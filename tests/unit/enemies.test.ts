import { describe, expect, it } from 'vitest'
import { ENEMY_STEP_MS, enemyTarget, moveEnemies, populate, touching } from '../../app/game/enemies'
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

  it('walk on floor one tile at a time, go straight until blocked, and never overlap', () => {
    const w = new World(3)
    const { x, y } = w.spawn()
    const rng = mulberry32(1)
    const enemies = populate(w, [], x, y, 18, w.rng)
    const held = (list: Enemy[], skip: Enemy) => new Set(list.filter(o => o !== skip)
      .flatMap(o => [`${o.x},${o.y}`, `${o.fromX},${o.fromY}`]))
    for (let i = 0; i < 2000; i++) {
      const before = enemies.map(e => ({ ...e }))
      moveEnemies(w, enemies, ENEMY_STEP_MS / 3, rng)
      const tiles = enemies.map(e => `${e.x},${e.y}`)
      expect(new Set(tiles).size).toBe(enemies.length) // no two on the same tile
      enemies.forEach((e, k) => {
        const b = before[k]!
        expect(w.walkable(e.x, e.y)).toBe(true)
        expect(Math.abs(e.x - b.x) + Math.abs(e.y - b.y)).toBeLessThanOrEqual(1)
        // Mid-step, nobody else may be on either tile this enemy is between
        const others = held(enemies, e)
        expect(others.has(`${e.x},${e.y}`)).toBe(false)
        // A turn only happens when a wall or another enemy is in the way
        if (e.dir !== b.dir) {
          const ax = b.x + [0, 1, 0, -1][b.dir]!
          const ay = b.y + [-1, 0, 1, 0][b.dir]!
          expect(!w.walkable(ax, ay) || others.has(`${ax},${ay}`)).toBe(true)
        }
      })
    }
  })

  it('catch the player only when they overlap', () => {
    const e: Enemy = { x: 5, y: 5, fromX: 4, fromY: 5, dir: 1, progress: 0.5 } // at 4.5, 5
    expect(touching([e], 5, 5)).toEqual([e])
    expect(touching([e], 5.5, 5)).toEqual([])
    expect(touching([e], 4.5, 6)).toEqual([])
  })

  it('get more numerous as the score climbs, up to a limit', () => {
    expect(enemyTarget(0)).toBe(8)
    expect(enemyTarget(600)).toBeGreaterThan(enemyTarget(0))
    expect(enemyTarget(1e6)).toBe(18)
  })
})
