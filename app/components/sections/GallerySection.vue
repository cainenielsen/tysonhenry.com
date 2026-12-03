<script setup lang="ts">
import type { Profile } from '~/composables/useProfile'

defineProps<{ profile: Profile }>()

// @nuxtjs/device: "Tap" on touch devices, "Click" elsewhere. The static build
// is prerendered once, so decide after hydration to keep SSR + client in sync.
const device = useDevice()
const isTouch = ref(false)
onMounted(() => {
  isTouch.value = device.isMobileOrTablet || window.matchMedia('(pointer: coarse)').matches
})
</script>

<template>
  <section
    id="photos"
    class="section section--paper2 dots"
    aria-labelledby="photos-title"
  >
    <WaveEdge
      fill="var(--paper)"
      position="top"
    />
    <div class="container">
      <SectionHeader
        eyebrow="Photos"
        icon="fa6-solid:camera"
        title="Snapshots"
        heading-id="photos-title"
        :lede="`${isTouch ? 'Tap' : 'Click'} a photo to see it bigger.`"
      />
      <PhotoGallery :photos="profile.gallery" />
    </div>
  </section>
</template>
