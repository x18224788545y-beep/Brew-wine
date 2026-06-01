<template>
  <div
    class="w-2.5 h-2.5 rounded-full transition-colors duration-300"
    :class="{
      'bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]': status === 'running',
      'bg-yellow-500 shadow-[0_0_6px_rgba(234,179,8,0.4)]': status === 'warning',
      'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.4)]': status === 'error',
      'bg-gray-600': status === 'idle' || status === 'offline',
    }"
    :title="statusLabel"
  ></div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: { type: String, default: 'idle' },
})

const statusLabel = computed(() => {
  const labels = { running: '运行中', warning: '警告', error: '故障', idle: '待机', offline: '离线' }
  return labels[props.status] || '未知'
})
</script>
