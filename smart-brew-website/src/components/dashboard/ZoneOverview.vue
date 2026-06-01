<template>
  <div class="space-y-8 animate-fade-in">
    <h2 class="text-2xl font-bold text-white">全厂生产实时总览 (Plant Overview)</h2>

    <div v-for="zone in zones" :key="zone.id" class="space-y-3">
      <h3 class="text-lg font-semibold flex items-center gap-2" :class="zone.color">
        <span class="w-2 h-2 rounded-full" :class="zone.dotColor"></span>
        {{ zone.title }}
      </h3>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div
          v-for="unit in zone.units"
          :key="unit.id"
          class="bg-gray-800/40 border border-gray-700/40 rounded-lg p-3 hover:border-gray-600/60 transition-colors cursor-pointer group"
          @click="$emit('navigate-to-zone', zone.id)"
        >
          <div class="flex justify-between items-center mb-2">
            <span class="text-xl">{{ unit.icon }}</span>
            <StatusIndicator :status="getStatus(unit.id)" />
          </div>
          <div class="text-sm font-bold text-gray-200 group-hover:text-cyan-400 transition-colors truncate">
            {{ unit.name }}
          </div>
          <div class="text-[10px] text-gray-600 font-mono mt-0.5">{{ unit.id }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { factoryZones } from '@/config/factoryZones'
import { useRealtimeStore } from '@/stores/realtime'
import StatusIndicator from './StatusIndicator.vue'

defineEmits(['navigateToZone'])

const realtime = useRealtimeStore()
const zones = factoryZones

function getStatus(unitId) {
  const d = realtime.data[unitId]
  if (!d) return 'idle'
  const s = d['sStatus'] || d['iState'] || ''
  return s === 'RUNNING' ? 'running' : 'idle'
}
</script>
