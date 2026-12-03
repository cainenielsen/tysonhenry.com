<script setup lang="ts">
const year = new Date().getFullYear()
</script>

<template>
  <footer class="footer wave-top">
    <div class="container inner">
      <a
        href="#top"
        class="brand"
      >
        <img
          src="/logo.svg"
          alt=""
          width="52"
          height="52"
        >
        <span class="cap">Tyson Nielsen</span>
      </a>
      <p class="love">
        <IconLabel icon="fa6-solid:heart">
          Made with love by Mom &amp; Dad · © {{ year }}
        </IconLabel>
      </p>
      <a
        href="#top"
        class="btn btn--paper to-top"
      >
        <IconLabel icon="fa6-solid:arrow-up">Back to top</IconLabel>
      </a>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  position: relative;
  padding: calc(var(--wave-h) + clamp(3rem, 2rem + 3vw, 4.5rem)) 0 var(--space-7);
  background: var(--ink);
  color: var(--orange-100);
}

.inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5) var(--space-6);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  padding-right: 0.6rem;
  border-radius: 999px;
  color: var(--white);
  font-family: var(--font-title);
  font-size: var(--step-2);
  text-decoration: none;
}

.love {
  font-weight: 700;
}

.love :deep(.icon) {
  color: var(--orange-400);
  animation: beat 1.6s ease-in-out infinite;
}

@keyframes beat {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.25); }
}

.to-top {
  font-size: var(--step-0);
  padding: 0.8rem 1.2rem;
  box-shadow: 4px 4px 0 var(--orange-500);
}

@media (max-width: 700px) {
  .inner {
    flex-direction: column;
    text-align: center;
  }
}
</style>
