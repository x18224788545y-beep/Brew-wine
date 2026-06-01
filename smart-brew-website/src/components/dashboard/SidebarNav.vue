<template>
  <aside class="w-64 flex-shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col h-screen">
    <!-- Logo -->
    <div class="p-6 border-b border-gray-800">
      <router-link to="/" class="inline-block">
        <h1 class="text-xl font-black italic tracking-wider text-white">
          <span class="text-cyan-400">SMART</span> BREW
        </h1>
        <p class="text-[10px] text-gray-600 mt-0.5 tracking-widest uppercase">SCADA System v2.0</p>
      </router-link>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 p-4 space-y-1.5 overflow-y-auto">
      <!-- Overview -->
      <button
        @click="$emit('tabChange', 'overview')"
        class="w-full flex items-center px-4 py-3 rounded-lg transition-all duration-200 group text-left"
        :class="activeTab === 'overview'
          ? 'bg-cyan-900/20 text-cyan-400 border border-cyan-500/20'
          : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'"
      >
        <span class="text-lg mr-3">🌐</span>
        <span class="font-medium text-sm">全厂总览</span>
      </button>

      <div class="text-[10px] text-gray-600 font-bold uppercase tracking-widest mt-5 mb-2 px-4">Production Zones</div>

      <!-- Zone Items -->
      <button
        v-for="zone in zones"
        :key="zone.id"
        @click="$emit('tabChange', zone.id)"
        class="w-full flex items-center px-4 py-3 rounded-lg transition-all duration-200 border border-transparent text-left"
        :class="activeTab === zone.id
          ? `bg-gray-800/80 text-white ${zone.borderColor}`
          : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'"
      >
        <span class="text-lg mr-3" :class="zone.color">{{ zone.units[0]?.icon }}</span>
        <div>
          <span class="block font-medium text-sm">{{ zone.title }}</span>
          <span class="text-[10px] text-gray-600">{{ zone.units.length }} units</span>
        </div>
      </button>
    </nav>

    <!-- Bottom Status -->
    <div class="p-4 border-t border-gray-800 bg-gray-900/80">
      <div class="flex items-center gap-2">
        <div class="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_6px_rgba(34,197,94,0.5)]"></div>
        <span class="text-[10px] text-gray-500 font-mono">KepServerEX · Connected</span>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { factoryZones } from '@/config/factoryZones'

defineProps({
  activeTab: { type: String, default: 'overview' },
})

defineEmits(['tabChange'])

const zones = factoryZones
</script>
