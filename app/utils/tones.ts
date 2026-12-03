/** Accent tile colors, cycled so neighbouring icons never match. See .tile in main.css. */
export const TILE_TONES = ['', 'tile--sun', 'tile--peach', 'tile--ink'] as const

export function toneAt(index: number): string {
  return TILE_TONES[index % TILE_TONES.length] ?? ''
}
