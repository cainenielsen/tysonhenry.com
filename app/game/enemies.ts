import type { World } from './world'
import { DX, DY, OPPOSITE } from './wfc'
import type { Rng } from './wfc'

/** Time an enemy takes to cross one tile (the player takes 115ms, so you can outrun them) */
export const ENEMY_STEP_MS = 240

/**
 * New enemies appear just outside the visible area (never on screen), up to
 * SPAWN_BAND tiles beyond its edge. Ones that drift further than DESPAWN_BAND
 * tiles past the edge are removed.
 */
const SPAWN_BAND = 8
const DESPAWN_BAND = 14

/** Half the visible area, in tiles, measured from the player */
export interface View {
  halfW: number
  halfH: number
}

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

export const tileKey = (x: number, y: number) => `${x},${y}`

/**
 * Tiles enemies are standing on or stepping into. An enemy mid-step holds
 * both tiles, so two can never squeeze through each other.
 */
export function occupied(enemies: Enemy[]): Set<string> {
  const taken = new Set<string>()
  for (const e of enemies) {
    taken.add(tileKey(e.x, e.y))
    if (e.progress < 1) taken.add(tileKey(e.fromX, e.fromY))
  }
  return taken
}

/**
 * Pick the next direction: straight on while the way is clear; at a wall (or
 * another enemy), any open side, and only turn back at a dead end.
 */
function nextDir(world: World, e: Enemy, taken: Set<string>, rng: Rng): number | undefined {
  const open = (d: number) => {
    const x = e.x + DX[d]!
    const y = e.y + DY[d]!
    return world.walkable(x, y) && !taken.has(tileKey(x, y))
  }
  if (open(e.dir)) return e.dir
  const sides = [0, 1, 2, 3].filter(d => d !== e.dir && d !== OPPOSITE[e.dir]! && open(d))
  if (sides.length) return sides[Math.floor(rng() * sides.length)]
  return open(OPPOSITE[e.dir]!) ? OPPOSITE[e.dir] : undefined
}

/**
 * Move every enemy along; each one keeps going in a straight line until a
 * wall or another enemy turns it. Enemies bump off each other, never overlap.
 */
export function moveEnemies(world: World, enemies: Enemy[], dt: number, rng: Rng, others: Enemy[] = []) {
  for (const e of enemies) e.progress = Math.min(1, e.progress + dt / ENEMY_STEP_MS)
  const taken = occupied([...enemies, ...others])
  for (const e of enemies) {
    if (e.progress < 1) continue
    // Arrived: the tile it came from is free again (occupied() already left it out)
    e.fromX = e.x
    e.fromY = e.y
    const dir = nextDir(world, e, taken, rng)
    if (dir === undefined) continue // boxed in: wait a moment
    e.dir = dir
    e.x += DX[dir]!
    e.y += DY[dir]!
    e.progress = 0
    taken.add(tileKey(e.x, e.y))
  }
}

/** True when a tile is inside the visible area (plus one tile, for enemies mid-step at the edge) */
export function onScreen(x: number, y: number, px: number, py: number, view: View): boolean {
  return Math.abs(x - px) <= view.halfW + 1 && Math.abs(y - py) <= view.halfH + 1
}

/**
 * Remove enemies that are far off screen and top the numbers back up with new
 * ones at random spots just outside the view, so nothing ever pops into sight.
 */
export function populate(world: World, enemies: Enemy[], px: number, py: number, target: number, rng: Rng, view: View): Enemy[] {
  const near = enemies.filter(e =>
    Math.abs(e.x - px) <= view.halfW + DESPAWN_BAND && Math.abs(e.y - py) <= view.halfH + DESPAWN_BAND)
  const taken = occupied(near)
  const reachX = Math.ceil(view.halfW) + 1 + SPAWN_BAND
  const reachY = Math.ceil(view.halfH) + 1 + SPAWN_BAND
  for (let tries = 0; near.length < target && tries < 80; tries++) {
    const x = px + Math.round((rng() * 2 - 1) * reachX)
    const y = py + Math.round((rng() * 2 - 1) * reachY)
    if (onScreen(x, y, px, py, view)) continue
    if (!world.walkable(x, y)) continue
    if (taken.has(tileKey(x, y))) continue
    taken.add(tileKey(x, y))
    const dirs = [0, 1, 2, 3].filter(d => world.walkable(x + DX[d]!, y + DY[d]!))
    const dir = dirs.length ? dirs[Math.floor(rng() * dirs.length)]! : 0
    near.push({ x, y, fromX: x, fromY: y, dir, progress: 1 })
  }
  return near
}

/** Enemies overlapping the player's square (positions in tiles) */
export function touching(enemies: Enemy[], px: number, py: number, reach = 0.72): Enemy[] {
  return enemies.filter((e) => {
    const [ex, ey] = enemyPos(e)
    return Math.abs(ex - px) < reach && Math.abs(ey - py) < reach
  })
}
