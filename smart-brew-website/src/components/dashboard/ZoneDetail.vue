<template>
  <div class="animate-fade-in-up">
    <!-- Zone Header -->
    <header class="mb-8 p-5 lg:p-6 rounded-xl border-l-4 bg-gray-800/30 backdrop-blur" :class="zone.borderColor">
      <h2 class="text-2xl lg:text-3xl font-bold text-white flex items-center gap-3">
        <span class="text-3xl">{{ zone.units[0]?.icon }}</span>
        {{ zone.title }}
      </h2>
      <p class="text-gray-500 mt-1 font-mono text-xs tracking-wide uppercase">
        {{ zone.enTitle }} · {{ zone.units.length }} Units Active
      </p>
    </header>

    <!-- Machine Cards Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
      <MachineCard
        v-for="unit in zone.units"
        :key="unit.id"
        :unit="unit"
        :live-data="data[unit.id] || {}"
        :bg-class="zone.bgGradient"
      />
    </div>
  </div>
</template>

<script setup>
import MachineCard from './MachineCard.vue'

defineProps({
  zone: { type: Object, required: true },
  data: { type: Object, default: () => ({}) },
})
</script>
