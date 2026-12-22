<script setup lang="ts">
import AppFooter from '~/components/organisms/AppFooter.vue'
import AppHeader from '~/components/organisms/AppHeader.vue'
import MiniCartDrawer from '~/components/organisms/MiniCartDrawer.vue'
import MobileMenuDrawer from '~/components/organisms/MobileMenuDrawer.vue'
import ToastContainer from '~/components/organisms/ToastContainer.vue'
</script>

<template>
  <div class="layout-default">
    <AppHeader />
    <main class="layout-default__main">
      <slot />
    </main>
    <AppFooter />
    <MiniCartDrawer />
    <MobileMenuDrawer />
    <ToastContainer />
  </div>
</template>

<style scoped>
.layout-default {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--color-white);
}

.layout-default__main {
  flex: 1;
  width: 100%;
}
</style>
