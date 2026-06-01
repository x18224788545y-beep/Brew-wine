<template>
  <section id="stats" class="relative py-24 lg:py-32 overflow-hidden">
    <!-- Background -->
    <div class="absolute inset-0 bg-gradient-to-br from-cyan-950/10 via-transparent to-blue-950/10 pointer-events-none"></div>

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Header -->
      <div class="text-center mb-16 lg:mb-20 animate-on-scroll">
        <span class="text-cyan-400 text-sm font-semibold tracking-widest uppercase mb-4 block">系统数据</span>
        <h2 class="section-heading text-white mb-4">为工业生产保驾护航</h2>
        <p class="text-gray-400 text-lg max-w-2xl mx-auto">
          Smart Brew 专为精酿啤酒产线设计，已经在模拟环境中稳定运行
        </p>
      </div>

      <!-- Stats Grid -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
        <div
          v-for="(stat, i) in stats"
          :key="stat.label"
          class="animate-on-scroll text-center group"
          :style="{ transitionDelay: `${i * 100}ms` }"
        >
          <div class="glass-card p-6 lg:p-8 hover:border-cyan-500/20 transition-all duration-500">
            <div class="text-3xl lg:text-4xl font-black tracking-tight mb-2" :class="stat.color">
              <span ref="countRefs">{{ animatedValues[i] }}</span><span v-if="stat.suffix">{{ stat.suffix }}</span>
            </div>
            <div class="text-sm text-gray-500 font-medium">{{ stat.label }}</div>
            <div class="text-xs text-gray-600 mt-1">{{ stat.sub }}</div>
          </div>
        </div>
      </div>

      <!-- Production Zones Preview -->
      <div class="mt-16 lg:mt-20 animate-on-scroll">
        <div class="glass-card p-0 overflow-hidden">
          <div class="grid grid-cols-2 lg:grid-cols-4 divide-x divide-gray-700/30">
            <div
              v-for="zone in zones"
              :key="zone.id"
              class="p-6 lg:p-8 text-center hover:bg-gray-800/30 transition-colors group cursor-default"
            >
              <div class="text-2xl mb-2">{{ zone.icon }}</div>
              <div class="text-sm font-semibold text-white mb-1">{{ zone.name }}</div>
              <div class="text-xs text-gray-500 mb-3">{{ zone.en }}</div>
              <div class="flex items-center justify-center gap-1.5">
                <div class="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span class="text-[10px] text-gray-600 font-mono">{{ zone.units }} 设备在线</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const stats = [
  { value: 15, suffix: '+', label: '监控设备单元', sub: '4大生产车间', color: 'text-cyan-400' },
  { value: 50, suffix: '+', label: '实时数据标签', sub: '每2秒刷新一次', color: 'text-blue-400' },
  { value: 99.9, suffix: '%', label: '系统在线率', sub: '7×24 持续运行', color: 'text-green-400' },
  { value: 4, suffix: '', label: '工艺工段覆盖', sub: '从原料到成品', color: 'text-purple-400' },
]

const zones = [
  { id: 'raw', icon: '🏭', name: '原料处理', en: 'Raw Materials', units: 2 },
  { id: 'brewhouse', icon: '🔥', name: '热工糖化', en: 'Brewhouse', units: 5 },
  { id: 'cellar', icon: '🧬', name: '冷工发酵', en: 'Cold Block', units: 5 },
  { id: 'packaging', icon: '📦', name: '包装成品', en: 'Packaging', units: 3 },
]

const animatedValues = ref(stats.map(() => 0))

onMounted(() => {
  stats.forEach((stat, i) => {
    const duration = 2000
    const steps = 60
    const increment = stat.value / steps
    let current = 0
    const timer = setInterval(() => {
      current += increment
      if (current >= stat.value) {
        animatedValues.value[i] = Number.isInteger(stat.value) ? stat.value : stat.value.toFixed(1)
        clearInterval(timer)
      } else {
        animatedValues.value[i] = Number.isInteger(stat.value)
          ? Math.floor(current)
          : current.toFixed(1)
      }
    }, duration / steps)
  })
})
</script>
