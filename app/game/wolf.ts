import type { Enemy, View } from './enemies'
import { onScreen } from './enemies'
import { DX, DY } from './wfc'
import type { Rng } from './wfc'
import type { World } from './world'

/** A little slower than the player (115ms a tile), so it can be outrun */
export const WOLF_STEP_MS = 140
/** If it hasn't caught the player by then, it gives up */
export const WOLF_LIFETIME_MS = 20000
/** Pathfinding gives up past this many tiles searched (keeps every step cheap) */
const SEARCH_LIMIT = 2500

export interface Wolf extends Enemy {
  /** Time left before it gives up and vanishes */
  life: number
}

/** Numeric key for a tile; coordinates stay far below a million in practice */
const k = (x: number, y: number) => x * 4_000_000 + y

/**
 * Breadth-first search from (sx, sy) to (tx, ty). Returns the direction of the
 * first step along a shortest path, or undefined if there is none nearby.
 * `blocked` tiles (other enemies) are walked around.
 */
export function firstStep(
  world: World, sx: number, sy: number, tx: number, ty: number,
  blocked: (x: number, y: number) => boolean = () => false,
): number | undefined {
  if (sx === tx && sy === ty) return undefined
  const first = new Map<number, number>([[k(sx, sy), -1]])
  let frontier: [number, number][] = [[sx, sy]]
  while (frontier.length && first.size < SEARCH_LIMIT) {
    const next: [number, number][] = []
    for (const [x, y] of frontier) {
      const via = first.get(k(x, y))!
      for (let d = 0; d < 4; d++) {
        const nx = x + DX[d]!
        const ny = y + DY[d]!
        const key = k(nx, ny)
        if (first.has(key)) continue
        const dir = via === -1 ? d : via
        if (nx === tx && ny === ty) return dir
        if (!world.walkable(nx, ny) || blocked(nx, ny)) continue
        first.set(key, dir)
        next.push([nx, ny])
      }
    }
    frontier = next
  }
  return undefined
}

/**
 * Put a wolf somewhere just off screen that has a real path to the player.
 * Returns undefined if no good spot turned up this time.
 */
export function spawnWolf(world: World, px: number, py: number, view: View, isFree: (x: number, y: number) => boolean, rng: Rng): Wolf | undefined {
  for (let tries = 0; tries < 40; tries++) {
    const x = px + Math.round((rng() * 2 - 1) * (view.halfW + 6))
    const y = py + Math.round((rng() * 2 - 1) * (view.halfH + 6))
    if (onScreen(x, y, px, py, view) || !world.walkable(x, y) || !isFree(x, y)) continue
    const dir = firstStep(world, x, y, px, py)
    if (dir === undefined) continue
    return { x, y, fromX: x, fromY: y, dir, progress: 1, life: WOLF_LIFETIME_MS }
  }
  return undefined
}

/**
 * Advance the wolf: each time it reaches a tile it re-plans the shortest way
 * to the player (so it follows every turn), stepping around other enemies.
 * With no path it waits. Returns false once it has given up.
 */
export function moveWolf(world: World, wolf: Wolf, dt: number, px: number, py: number, blocked: (x: number, y: number) => boolean): boolean {
  wolf.life -= dt
  if (wolf.life <= 0) return false
  wolf.progress = Math.min(1, wolf.progress + dt / WOLF_STEP_MS)
  if (wolf.progress < 1) return true
  wolf.fromX = wolf.x
  wolf.fromY = wolf.y
  const dir = firstStep(world, wolf.x, wolf.y, px, py, blocked)
  if (dir === undefined) return true
  const nx = wolf.x + DX[dir]!
  const ny = wolf.y + DY[dir]!
  if (blocked(nx, ny) || !world.walkable(nx, ny)) return true
  wolf.dir = dir
  wolf.x = nx
  wolf.y = ny
  wolf.progress = 0
  return true
}
