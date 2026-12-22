<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Banner } from '~~/types'
import BaseBadge from '~/components/atoms/BaseBadge.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    banners: Banner[]
    autoplayMs?: number
  }>(),
  {
    autoplayMs: 5500,
  },
)

const activeIndex = ref(0)
let timer: ReturnType<typeof setInterval> | null = null

const currentBanner = computed<Banner | null>(() => {
  if (props.banners.length === 0) return null
  return props.banners[activeIndex.value % props.banners.length] ?? props.banners[0] ?? null
})

function next(): void {
  if (props.banners.length <= 1) return
  activeIndex.value = (activeIndex.value + 1) % props.banners.length
}

function prev(): void {
  if (props.banners.length <= 1) return
  activeIndex.value = (activeIndex.value - 1 + props.banners.length) % props.banners.length
}

function goTo(index: number): void {
  activeIndex.value = index
}

function startAutoplay(): void {
  stopAutoplay()
  if (props.banners.length <= 1 || props.autoplayMs <= 0) return
  timer = setInterval(next, props.autoplayMs)
}

function stopAutoplay(): void {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

onMounted(() => {
  startAutoplay()
})

onBeforeUnmount(() => {
  stopAutoplay()
})
</script>

<template>
  <section
    v-if="currentBanner"
    class="hero-carousel"
    aria-label="Öne çıkan kampanyalar"
    @mouseenter="stopAutoplay"
    @mouseleave="startAutoplay"
  >
    <div
      class="hero-carousel__slide"
      :style="{
        backgroundColor: currentBanner.backgroundColor,
        backgroundImage: `linear-gradient(95deg, rgba(0, 18, 60, 0.88) 0%, rgba(0, 18, 60, 0.55) 48%, rgba(0, 18, 60, 0.12) 100%), url(${currentBanner.imageDesktop})`,
      }"
    >
      <div class="hero-carousel__content">
        <BaseBadge v-if="currentBanner.badgeText" variant="sale" size="md">
          {{ currentBanner.badgeText }}
        </BaseBadge>
        <h1 class="hero-carousel__title">{{ currentBanner.title }}</h1>
        <p class="hero-carousel__subtitle">{{ currentBanner.subtitle }}</p>
        <p class="hero-carousel__desc">{{ currentBanner.description }}</p>
        <div class="hero-carousel__cta">
          <NuxtLink :to="currentBanner.ctaLink" class="hero-carousel__cta-link">
            <BaseButton variant="accent" size="lg">
              {{ currentBanner.ctaText }}
              <BaseIcon name="arrow-right" :size="18" />
            </BaseButton>
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Controls -->
    <template v-if="props.banners.length > 1">
      <button
        type="button"
        class="hero-carousel__arrow hero-carousel__arrow--prev"
        aria-label="Önceki slayt"
        @click="prev"
      >
        <BaseIcon name="chevron-left" :size="24" color="#ffffff" />
      </button>
      <button
        type="button"
        class="hero-carousel__arrow hero-carousel__arrow--next"
        aria-label="Sonraki slayt"
        @click="next"
      >
        <BaseIcon name="chevron-right" :size="24" color="#ffffff" />
      </button>

      <div class="hero-carousel__dots" role="tablist" aria-label="Slayt seçici">
        <button
          v-for="(banner, index) in props.banners"
          :key="banner.id"
          type="button"
          role="tab"
          :aria-selected="index === activeIndex"
          :aria-label="`${index + 1}. slayt: ${banner.title}`"
          class="hero-carousel__dot"
          :class="{ 'hero-carousel__dot--active': index === activeIndex }"
          @click="goTo(index)"
        />
      </div>
    </template>
  </section>
</template>

<style scoped>
.hero-carousel {
  position: relative;
  width: 100%;
  overflow: hidden;
  background-color: var(--color-primary);
}

.hero-carousel__slide {
  min-height: 380px;
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  transition: background-image 0.35s ease;
}

.hero-carousel__content {
  max-width: 1360px;
  width: 100%;
  margin: 0 auto;
  padding: var(--space-10) var(--space-5);
  color: var(--color-white);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-3);
}

.hero-carousel__title {
  margin: 0;
  font-size: clamp(2rem, 5vw, 3.6rem);
  font-weight: 900;
  letter-spacing: -0.03em;
  line-height: 1.04;
  text-transform: uppercase;
  max-width: 680px;
}

.hero-carousel__subtitle {
  margin: 0;
  font-size: clamp(1rem, 2.2vw, 1.35rem);
  font-weight: 600;
  color: #dbeafe;
}

.hero-carousel__desc {
  margin: 0;
  max-width: 520px;
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.88);
  line-height: 1.55;
}

.hero-carousel__cta {
  margin-top: var(--space-2);
}

.hero-carousel__cta-link {
  text-decoration: none;
}

.hero-carousel__arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: none;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: var(--radius-full);
  background-color: rgba(0, 18, 60, 0.45);
  cursor: pointer;
  transition: background-color var(--transition-fast);
}

.hero-carousel__arrow:hover {
  background-color: rgba(0, 18, 60, 0.8);
}

.hero-carousel__arrow--prev {
  left: var(--space-4);
}

.hero-carousel__arrow--next {
  right: var(--space-4);
}

.hero-carousel__dots {
  position: absolute;
  bottom: var(--space-4);
  left: 50%;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.hero-carousel__dot {
  width: 10px;
  height: 10px;
  border-radius: var(--radius-full);
  border: none;
  background-color: rgba(255, 255, 255, 0.45);
  cursor: pointer;
  transition:
    width var(--transition-fast),
    background-color var(--transition-fast);
}

.hero-carousel__dot--active {
  width: 28px;
  background-color: var(--color-white);
}

@media (min-width: 768px) {
  .hero-carousel__slide {
    min-height: 480px;
  }
  .hero-carousel__content {
    padding: var(--space-12) var(--space-10);
  }
  .hero-carousel__arrow {
    display: inline-flex;
  }
}

@media (min-width: 1200px) {
  .hero-carousel__slide {
    min-height: 540px;
  }
}
</style>
