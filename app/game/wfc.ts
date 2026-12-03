/**
 * Wave function collapse over "socket" tiles.
 *
 * Every maze cell becomes one tile. A tile is described by what is on each of
 * its four sides (north, east, south, west): solid wall, a narrow hall, or the
 * open floor of a room. Two neighbouring cells must agree on the side they
 * share, which is the only adjacency rule. Weights decide what the dungeon
 * looks like: corridors mostly bend and run straight, and room tiles tend to
 * join up into rooms with walls and the odd doorway.
 *
 * The tile set contains every combination of sockets (3^4 = 81 tiles), with
 * odd ones weighted almost to zero. That means the solver can never hit a
 * contradiction, which is what lets the world grow forever, chunk by chunk:
 * each new chunk is solved with its edges pinned to the chunks already there.
 */

export const WALL = 0
export const HALL = 1
export const ROOM = 2
export type Socket = typeof WALL | typeof HALL | typeof ROOM

/** Side order used everywhere: north, east, south, west */
export const DX = [0, 1, 0, -1] as const
export const DY = [-1, 0, 1, 0] as const
export const OPPOSITE = [2, 3, 0, 1] as const

export type Sockets = readonly [Socket, Socket, Socket, Socket]

export interface Tile {
  sockets: Sockets
  weight: number
}

export type Rng = () => number

/** Small, fast, seedable random number generator */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6D2B79F5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** How likely a tile is: this is where the dungeon's personality lives */
function weightOf(s: Sockets): number {
  const halls = s.filter(x => x === HALL).length
  const rooms = s.filter(x => x === ROOM).length
  const opposite = (k: Socket) => (s[0] === k && s[2] === k) || (s[1] === k && s[3] === k)

  if (rooms === 0) {
    // Corridor network (or solid rock)
    if (halls === 0) return 3.2 // solid rock between corridors
    if (halls === 1) return 0.12 // dead ends: rare
    if (halls === 2) return opposite(HALL) ? 2.6 : 2.2 // straights and bends
    if (halls === 3) return 0.6 // T junctions
    return 0.25 // crossroads
  }

  if (rooms >= 2 && halls <= 1) {
    // Room pieces: inside, walls, corners, plus a doorway on a wall side
    let w: number
    if (rooms === 4) w = 0.9
    else if (rooms === 3) w = 0.35
    else w = opposite(ROOM) ? 0.002 : 0.3 // two sides: corner (or a thin strip)
    return halls === 1 ? w * 0.6 : w
  }

  // Leftover mixes only exist so the solver can always continue
  return 0.0005
}

export const TILES: readonly Tile[] = (() => {
  const tiles: Tile[] = []
  for (let i = 0; i < 81; i++) {
    const sockets = [i % 3, Math.floor(i / 3) % 3, Math.floor(i / 9) % 3, Math.floor(i / 27) % 3] as unknown as Sockets
    tiles.push({ sockets, weight: weightOf(sockets) })
  }
  return tiles
})()

const T = TILES.length
const W = TILES.map(t => t.weight)
const WLOGW = W.map(w => w * Math.log(w))

/**
 * Required socket for a border cell, or null when that side of the chunk has
 * no neighbour yet. `side` is the chunk side, `i` the position along it.
 */
export type EdgeRule = (side: number, i: number) => Socket | null

/**
 * Solve one square chunk of `size` x `size` cells.
 * Returns the chosen tile index for each cell (row-major).
 */
export function collapseChunk(size: number, rng: Rng, edge: EdgeRule): Uint8Array {
  const n = size * size
  const domain = new Uint8Array(n * T).fill(1)
  const count = new Int32Array(n).fill(T)
  const sumW = new Float64Array(n)
  const sumWLogW = new Float64Array(n)
  const result = new Uint8Array(n)
  const done = new Uint8Array(n)

  const totalW = W.reduce((a, b) => a + b, 0)
  const totalWLogW = WLOGW.reduce((a, b) => a + b, 0)
  sumW.fill(totalW)
  sumWLogW.fill(totalWLogW)

  const remove = (cell: number, t: number) => {
    domain[cell * T + t] = 0
    count[cell]! -= 1
    sumW[cell]! -= W[t]!
    sumWLogW[cell]! -= WLOGW[t]!
  }

  /** Keep only tiles whose `side` socket is in `allowed` (bit mask). Returns true if anything changed */
  const restrict = (cell: number, side: number, allowed: number): boolean => {
    let changed = false
    for (let t = 0; t < T; t++) {
      if (domain[cell * T + t] && !(allowed & (1 << TILES[t]!.sockets[side]!))) {
        remove(cell, t)
        changed = true
      }
    }
    return changed
  }

  const stack: number[] = []

  // Arc consistency: a cell's possible sockets limit what its neighbours may be
  const propagate = () => {
    while (stack.length) {
      const cell = stack.pop()!
      const x = cell % size
      const y = (cell - x) / size
      for (let d = 0; d < 4; d++) {
        const nx = x + DX[d]!
        const ny = y + DY[d]!
        if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue
        const nb = ny * size + nx
        if (done[nb]) continue
        let allowed = 0
        for (let t = 0; t < T; t++) {
          if (domain[cell * T + t]) allowed |= 1 << TILES[t]!.sockets[d]!
        }
        if (restrict(nb, OPPOSITE[d]!, allowed)) {
          if (count[nb] === 0) throw new Error('WFC contradiction') // impossible with a full tile set
          stack.push(nb)
        }
      }
    }
  }

  // Pin the edges to the chunks that already exist
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < size; i++) {
      const need = edge(side, i)
      if (need === null) continue
      const x = side === 1 ? size - 1 : side === 3 ? 0 : i
      const y = side === 0 ? 0 : side === 2 ? size - 1 : i
      const cell = y * size + x
      if (restrict(cell, side, 1 << need)) stack.push(cell)
    }
  }
  propagate()

  for (let step = 0; step < n; step++) {
    // Observe: the undecided cell with the lowest entropy (a little noise breaks ties)
    let best = -1
    let bestH = Infinity
    for (let c = 0; c < n; c++) {
      if (done[c]) continue
      const h = Math.log(sumW[c]!) - sumWLogW[c]! / sumW[c]! + rng() * 1e-3
      if (h < bestH) {
        bestH = h
        best = c
      }
    }

    // Collapse it to one tile, picked by weight
    let r = rng() * sumW[best]!
    let pick = -1
    for (let t = 0; t < T; t++) {
      if (!domain[best * T + t]) continue
      pick = t
      r -= W[t]!
      if (r <= 0) break
    }
    for (let t = 0; t < T; t++) {
      if (t !== pick && domain[best * T + t]) remove(best, t)
    }
    result[best] = pick
    done[best] = 1
    stack.push(best)
    propagate()
  }

  return result
}
