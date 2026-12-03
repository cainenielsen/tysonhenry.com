import type { World } from './world'
import { DX, DY, OPPOSITE } from './wfc'
import type { Rng } from './wfc'

/** Time an enemy takes to cross one tile (the player takes 115ms, so you can outrun them) */
export const ENEMY_STEP_MS = 240

/** Enemies live in a box around the player; outside it they vanish and new ones appear */
const SPAWN_MIN = 8
const SPAWN_MAX = 20
const DESPAWN = 30

export interface Enemy {
  x: number
  y: number
  fromX: number
  fromY: number
  dir: number
  /** 0..1 through the current step */
  progress: number
}

/** Interpolated position, for drawing and for touching */
export function enemyPos(e: Enemy): [number, number] {
  return [e.fromX + (e.x - e.fromX) * e.progress, e.fromY + (e.y - e.fromY) * e.progress]
}

/** How many enemies roam at once: a few more as the score climbs */
export function enemyTarget(score: number): number {
  return Math.min(18, 8 + Math.floor(score / 150))
}

/**
 * Pick the next direction: straight on while the way is clear; at a wall, any
 * open side, and only turn back at a dead end.
 */
function nextDir(world: World, e: Enemy, rng: Rng): number | undefined {
  const open = (d: number) => world.walkable(e.x + DX[d]!, e.y + DY[d]!)
  if (open(e.dir)) return e.dir
  const sides = [0, 1, 2, 3].filter(d => d !== e.dir && d !== OPPOSITE[e.dir]! && open(d))
  if (sides.length) return sides[Math.floor(rng() * sides.length)]
  return open(OPPOSITE[e.dir]!) ? OPPOSITE[e.dir] : undefined
}

/** Move every enemy along; each one keeps going in a straight line until a wall turns it */
export function moveEnemies(world: World, enemies: Enemy[], dt: number, rng: Rng) {
  for (const e of enemies) {
    e.progress = Math.min(1, e.progress + dt / ENEMY_STEP_MS)
    if (e.progress < 1) continue
    const dir = nextDir(world, e, rng)
    e.fromX = e.x
    e.fromY = e.y
    if (dir === undefined) continue // boxed in: wait
    e.dir = dir
    e.x += DX[dir]!
    e.y += DY[dir]!
    e.progress = 0
  }
}

/**
 * Remove enemies that are far away and top the numbers back up with new ones
 * at a random spot out of reach (never right next to the player).
 */
export function populate(world: World, enemies: Enemy[], px: number, py: number, target: number, rng: Rng): Enemy[] {
  const near = enemies.filter(e => Math.max(Math.abs(e.x - px), Math.abs(e.y - py)) <= DESPAWN)
  for (let tries = 0; near.length < target && tries < 60; tries++) {
    const ring = SPAWN_MIN + rng() * (SPAWN_MAX - SPAWN_MIN)
    const angle = rng() * Math.PI * 2
    const x = Math.round(px + Math.cos(angle) * ring)
    const y = Math.round(py + Math.sin(angle) * ring)
    if (!world.walkable(x, y)) continue
    if (near.some(e => e.x === x && e.y === y)) continue
    const dirs = [0, 1, 2, 3].filter(d => world.walkable(x + DX[d]!, y + DY[d]!))
    const dir = dirs.length ? dirs[Math.floor(rng() * dirs.length)]! : 0
    near.push({ x, y, fromX: x, fromY: y, dir, progress: 1 })
  }
  return near
}

/** True when an enemy overlaps the player's square (positions in tiles) */
export function touches(enemies: Enemy[], px: number, py: number, reach = 0.72): boolean {
  return enemies.some((e) => {
    const [ex, ey] = enemyPos(e)
    return Math.abs(ex - px) < reach && Math.abs(ey - py) < reach
  })
}
