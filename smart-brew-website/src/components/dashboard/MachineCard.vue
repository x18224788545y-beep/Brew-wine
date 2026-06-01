<template>
  <div class="rounded-lg p-4 lg:p-5 border border-gray-700/40 hover:border-gray-600/60 transition-all duration-300 group shadow-lg hover:shadow-xl"
    :class="bgClass"
  >
    <!-- Header -->
    <div class="flex justify-between items-center mb-3">
      <div class="flex items-center gap-2.5">
        <span class="text-2xl">{{ unit.icon }}</span>
        <h3 class="text-white font-bold text-base lg:text-lg">{{ unit.name }}</h3>
      </div>
      <StatusIndicator :status="computedStatus" />
    </div>

    <!-- Data Rows -->
    <div class="space-y-2">
      <div
        v-for="(value, tag) in liveData"
        :key="tag"
        class="flex justify-between text-sm border-b border-gray-700/30 pb-1.5 last:border-0"
      >
        <span class="text-gray-500 text-xs">{{ tag }}</span>
        <span
          class="font-mono font-bold text-xs transition-colors"
          :class="getValueColor(tag, value)"
        >{{ value }}</span>
      </div>

      <!-- Empty state -->
      <div v-if="Object.keys(liveData).length === 0" class="text-xs text-gray-600 text-center py-4">
        等待数据...
      </div>
    </div>

    <!-- Footer -->
    <div class="mt-3 text-[10px] text-gray-600 uppercase tracking-widest text-right font-mono">
      {{ unit.id }}
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import StatusIndicator from './StatusIndicator.vue'

const props = defineProps({
  unit: { type: Object, required: true },
  liveData: { type: Object, default: () => ({}) },
  bgClass: { type: String, default: 'bg-gray-800/40' },
})

const computedStatus = computed(() => {
  const s = props.liveData['sStatus'] || props.liveData['iState'] || ''
  return s === 'RUNNING' ? 'running' : 'idle'
})

function getValueColor(tag, value) {
  if (tag === 'sStatus' || tag === 'iState') {
    return value === 'RUNNING' ? 'text-green-400' : 'text-yellow-400'
  }
  if (tag === 'bPump' || tag === 'bHeating') {
    return value === 'ON' ? 'text-green-400' : 'text-gray-500'
  }
  return 'text-cyan-300'
}
</script>
