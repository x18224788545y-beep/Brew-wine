<template>
  <div class="min-h-screen bg-gray-950">
    <NavBar />
    <HeroSection />
    <FeaturesSection />
    <HowItWorks />
    <StatsSection />
    <CTASection />
    <FooterSection />
  </div>
</template>

<script setup>
import NavBar from '@/components/landing/NavBar.vue'
import HeroSection from '@/components/landing/HeroSection.vue'
import FeaturesSection from '@/components/landing/FeaturesSection.vue'
import HowItWorks from '@/components/landing/HowItWorks.vue'
import StatsSection from '@/components/landing/StatsSection.vue'
import CTASection from '@/components/landing/CTASection.vue'
import FooterSection from '@/components/landing/FooterSection.vue'
import { useScrollAnimation } from '@/composables/useScrollAnimation'

useScrollAnimation()
</script>
