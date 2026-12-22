<script setup lang="ts">
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import ToastContainer from '~/components/organisms/ToastContainer.vue'
</script>

<template>
  <div class="layout-auth">
    <header class="layout-auth__header">
      <NuxtLink to="/" class="layout-auth__brand" aria-label="ASICS Türkiye Ana Sayfa">
        <span class="layout-auth__logo-mark" aria-hidden="true">a</span>
        <span class="layout-auth__logo-text">asics</span>
      </NuxtLink>
      <NuxtLink to="/" class="layout-auth__back">
        <BaseIcon name="arrow-left" :size="16" />
        Mağazaya Dön
      </NuxtLink>
    </header>

    <main class="layout-auth__main">
      <div class="layout-auth__slot">
        <slot />
      </div>
    </main>

    <footer class="layout-auth__footer">
      © {{ new Date().getFullYear() }} ASICS Clone · Sound Mind, Sound Body
    </footer>

    <ToastContainer />
  </div>
</template>

<style scoped>
.layout-auth {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, var(--color-surface) 0%, #e9edf5 100%);
}

.layout-auth__header {
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: var(--space-5) var(--space-4);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.layout-auth__brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--color-primary);
  text-decoration: none;
}

.layout-auth__logo-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50% 50% 50% 10%;
  background-color: var(--color-primary);
  color: var(--color-white);
  font-size: 1.35rem;
  font-weight: 900;
  font-style: italic;
  line-height: 1;
}

.layout-auth__logo-text {
  font-size: 1.45rem;
  font-weight: 900;
  letter-spacing: -0.04em;
}

.layout-auth__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-primary);
  text-decoration: none;
}

.layout-auth__back:hover {
  text-decoration: underline;
}

.layout-auth__main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-6) var(--space-4);
}

.layout-auth__slot {
  width: min(460px, 100%);
}

.layout-auth__footer {
  padding: var(--space-5) var(--space-4);
  text-align: center;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
</style>
