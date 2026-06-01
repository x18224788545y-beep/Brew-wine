<template>
  <nav
    class="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
    :class="scrolled ? 'bg-gray-950/80 backdrop-blur-xl border-b border-gray-800/50 shadow-lg shadow-black/20' : 'bg-transparent'"
  >
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16 lg:h-20">
        <!-- Logo -->
        <router-link to="/" class="flex items-center gap-3 group">
          <div class="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-cyan-500/25 group-hover:shadow-cyan-500/40 transition-shadow">
            S
          </div>
          <div class="hidden sm:block">
            <span class="text-white font-black text-lg tracking-tight">SMART</span>
            <span class="text-cyan-400 font-black text-lg tracking-tight">BREW</span>
          </div>
        </router-link>

        <!-- Desktop Links -->
        <div class="hidden lg:flex items-center gap-8">
          <a href="#features" class="text-sm text-gray-400 hover:text-white transition-colors font-medium">功能特性</a>
          <a href="#how-it-works" class="text-sm text-gray-400 hover:text-white transition-colors font-medium">工作原理</a>
          <a href="#stats" class="text-sm text-gray-400 hover:text-white transition-colors font-medium">系统数据</a>
          <router-link to="/dashboard" class="btn-primary text-sm !px-5 !py-2.5">
            进入控制台
          </router-link>
        </div>

        <!-- Mobile Menu Button -->
        <button
          class="lg:hidden p-2 text-gray-400 hover:text-white transition-colors"
          @click="mobileOpen = !mobileOpen"
          aria-label="菜单"
        >
          <svg v-if="!mobileOpen" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <svg v-else class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Mobile Menu -->
      <transition name="slide-down">
        <div v-if="mobileOpen" class="lg:hidden pb-4 border-t border-gray-800/50 mt-2 pt-4 space-y-3">
          <a href="#features" @click="mobileOpen = false" class="block px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-800/50 rounded-lg transition-colors text-sm font-medium">功能特性</a>
          <a href="#how-it-works" @click="mobileOpen = false" class="block px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-800/50 rounded-lg transition-colors text-sm font-medium">工作原理</a>
          <a href="#stats" @click="mobileOpen = false" class="block px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-800/50 rounded-lg transition-colors text-sm font-medium">系统数据</a>
          <router-link to="/dashboard" @click="mobileOpen = false" class="btn-primary w-full text-center !py-2.5">
            进入控制台
          </router-link>
        </div>
      </transition>
    </div>
  </nav>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const scrolled = ref(false)
const mobileOpen = ref(false)

function onScroll() {
  scrolled.value = window.scrollY > 20
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<style scoped>
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
}
.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
