<script setup lang="ts">
import { drawTreasure } from '~/game/treasures'

const props = withDefaults(defineProps<{ kind: number, size?: number }>(), { size: 32 })

const canvas = ref<HTMLCanvasElement>()

// Same drawing code as the game, so the legend always matches the maze
onMounted(() => {
  const el = canvas.value
  const ctx = el?.getContext('2d')
  if (!el || !ctx) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  el.width = props.size * dpr
  el.height = props.size * dpr
  ctx.scale(dpr, dpr)
  drawTreasure(ctx, props.kind, props.size / 2, props.size / 2, props.size * 0.8)
})
</script>

<template>
  <canvas
    ref="canvas"
    :width="size"
    :height="size"
    :style="{ width: `${size}px`, height: `${size}px` }"
    aria-hidden="true"
  />
</template>
