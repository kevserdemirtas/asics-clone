<script setup lang="ts">
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import ToastContainer from '~/components/organisms/ToastContainer.vue'
</script>

<template>
  <div class="layout-checkout">
    <header class="layout-checkout__header">
      <div class="layout-checkout__header-inner">
        <NuxtLink to="/" class="layout-checkout__brand" aria-label="ASICS Türkiye Ana Sayfa">
          <span class="layout-checkout__logo-mark" aria-hidden="true">a</span>
          <span class="layout-checkout__logo-text">asics</span>
        </NuxtLink>

        <div class="layout-checkout__secure">
          <BaseIcon name="shield" :size="18" color="var(--color-success)" />
          <span>Güvenli Ödeme</span>
        </div>

        <NuxtLink to="/sepet" class="layout-checkout__back">
          <BaseIcon name="chevron-left" :size="16" />
          Sepete Dön
        </NuxtLink>
      </div>
    </header>

    <main class="layout-checkout__main">
      <slot />
    </main>

    <footer class="layout-checkout__footer">
      <div class="layout-checkout__footer-inner">
        <span>256-bit SSL Şifreli Ödeme Altyapısı</span>
        <span>© {{ new Date().getFullYear() }} ASICS Clone</span>
      </div>
    </footer>

    <ToastContainer />
  </div>
</template>

<style scoped>
.layout-checkout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--color-surface);
}

.layout-checkout__header {
  background-color: var(--color-white);
  border-bottom: 1px solid var(--color-border);
}

.layout-checkout__header-inner {
  max-width: 1200px;
  margin: 0 auto;
  height: 68px;
  padding: 0 var(--space-4);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.layout-checkout__brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--color-primary);
  text-decoration: none;
}

.layout-checkout__logo-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50% 50% 50% 10%;
  background-color: var(--color-primary);
  color: var(--color-white);
  font-size: 1.25rem;
  font-weight: 900;
  font-style: italic;
  line-height: 1;
}

.layout-checkout__logo-text {
  font-size: 1.35rem;
  font-weight: 900;
  letter-spacing: -0.04em;
}

.layout-checkout__secure {
  display: none;
  align-items: center;
  gap: 6px;
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--color-success);
}

.layout-checkout__back {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-primary);
  text-decoration: none;
}

.layout-checkout__back:hover {
  text-decoration: underline;
}

.layout-checkout__main {
  flex: 1;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4);
}

.layout-checkout__footer {
  background-color: var(--color-white);
  border-top: 1px solid var(--color-border);
}

.layout-checkout__footer-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

@media (min-width: 640px) {
  .layout-checkout__secure {
    display: inline-flex;
  }
  .layout-checkout__footer-inner {
    flex-direction: row;
    justify-content: space-between;
  }
}

@media (min-width: 1024px) {
  .layout-checkout__header-inner,
  .layout-checkout__main,
  .layout-checkout__footer-inner {
    padding-left: var(--space-6);
    padding-right: var(--space-6);
  }
}
</style>
