import type { Rng } from './wfc'

export type Shape = 'circle' | 'square' | 'triangle' | 'gem' | 'star' | 'heart' | 'plus' | 'hexagon' | 'ring' | 'crown'

export interface TreasureKind {
  name: string
  shape: Shape
  color: string
  value: number
  /** How often it turns up compared with the others */
  rarity: number
}

/** The treasure that turns the player golden */
export const GOLDEN_KIND = 9

/** Ten treasures, each with its own shape and colour. Bigger prizes are rarer. */
export const TREASURES: readonly TreasureKind[] = [
  { name: 'Silver coin', shape: 'circle', color: '#9ca3af', value: 5, rarity: 30 },
  { name: 'Blue block', shape: 'square', color: '#3b82f6', value: 10, rarity: 22 },
  { name: 'Green pyramid', shape: 'triangle', color: '#22c55e', value: 15, rarity: 16 },
  { name: 'Ice gem', shape: 'gem', color: '#06b6d4', value: 25, rarity: 11 },
  { name: 'Purple star', shape: 'star', color: '#a855f7', value: 50, rarity: 7 },
  { name: 'Red heart', shape: 'heart', color: '#ef4444', value: 75, rarity: 5 },
  { name: 'Pink cross', shape: 'plus', color: '#ec4899', value: 100, rarity: 3.5 },
  { name: 'Indigo hex', shape: 'hexagon', color: '#4f46e5', value: 150, rarity: 2.5 },
  { name: 'Shadow ring', shape: 'ring', color: '#1f2937', value: 250, rarity: 1.5 },
  { name: 'Gold crown', shape: 'crown', color: '#eab308', value: 500, rarity: 1.1 },
]

const totalRarity = TREASURES.reduce((a, t) => a + t.rarity, 0)

export function pickTreasure(rng: Rng): number {
  let r = rng() * totalRarity
  for (let i = 0; i < TREASURES.length; i++) {
    r -= TREASURES[i]!.rarity
    if (r <= 0) return i
  }
  return 0
}

/** Draw a treasure's shape, centred on (x, y), fitting a box of `size` */
export function drawTreasure(ctx: CanvasRenderingContext2D, kind: number, x: number, y: number, size: number) {
  const t = TREASURES[kind]!
  const r = size / 2
  ctx.fillStyle = t.color
  ctx.strokeStyle = t.color
  ctx.beginPath()

  const polygon = (points: number, radius: number, rotation: number) => {
    for (let i = 0; i < points; i++) {
      const a = rotation + (i / points) * Math.PI * 2
      const px = x + Math.cos(a) * radius
      const py = y + Math.sin(a) * radius
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
  }

  switch (t.shape) {
    case 'circle':
      ctx.arc(x, y, r * 0.8, 0, Math.PI * 2)
      break
    case 'square':
      ctx.rect(x - r * 0.72, y - r * 0.72, r * 1.44, r * 1.44)
      break
    case 'triangle':
      ctx.moveTo(x, y - r * 0.85)
      ctx.lineTo(x + r * 0.9, y + r * 0.75)
      ctx.lineTo(x - r * 0.9, y + r * 0.75)
      ctx.closePath()
      break
    case 'gem':
      ctx.moveTo(x, y - r)
      ctx.lineTo(x + r * 0.75, y)
      ctx.lineTo(x, y + r)
      ctx.lineTo(x - r * 0.75, y)
      ctx.closePath()
      break
    case 'star':
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i / 10) * Math.PI * 2
        const rad = i % 2 ? r * 0.42 : r
        if (i === 0) ctx.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad)
        else ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad)
      }
      ctx.closePath()
      break
    case 'heart':
      ctx.moveTo(x, y + r * 0.85)
      ctx.bezierCurveTo(x - r * 1.3, y - r * 0.1, x - r * 0.55, y - r * 1.1, x, y - r * 0.4)
      ctx.bezierCurveTo(x + r * 0.55, y - r * 1.1, x + r * 1.3, y - r * 0.1, x, y + r * 0.85)
      break
    case 'plus': {
      const a = r * 0.3
      const b = r * 0.85
      ctx.rect(x - a, y - b, a * 2, b * 2)
      ctx.rect(x - b, y - a, b * 2, a * 2)
      break
    }
    case 'hexagon':
      polygon(6, r * 0.9, 0)
      break
    case 'ring':
      ctx.arc(x, y, r * 0.85, 0, Math.PI * 2)
      ctx.arc(x, y, r * 0.45, 0, Math.PI * 2, true)
      break
    case 'crown':
      ctx.moveTo(x - r * 0.9, y + r * 0.6)
      ctx.lineTo(x - r * 0.9, y - r * 0.55)
      ctx.lineTo(x - r * 0.45, y - r * 0.05)
      ctx.lineTo(x, y - r * 0.8)
      ctx.lineTo(x + r * 0.45, y - r * 0.05)
      ctx.lineTo(x + r * 0.9, y - r * 0.55)
      ctx.lineTo(x + r * 0.9, y + r * 0.6)
      ctx.closePath()
      break
  }
  ctx.fill('nonzero')
}
