<template>
  <section id="how-it-works" class="relative py-24 lg:py-32 bg-gray-900/30">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Header -->
      <div class="text-center mb-16 lg:mb-20 animate-on-scroll">
        <span class="text-cyan-400 text-sm font-semibold tracking-widest uppercase mb-4 block">系统架构</span>
        <h2 class="section-heading text-white mb-4">从 PLC 到云端，四层架构</h2>
        <p class="text-gray-400 text-lg max-w-2xl mx-auto">
          Smart Brew 采用工业级数据链路，确保每一环节稳定可靠
        </p>
      </div>

      <!-- Architecture Flow -->
      <div class="relative">
        <!-- Connecting Line (desktop) -->
        <div class="hidden lg:block absolute top-1/2 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-gray-700 via-cyan-500/30 to-gray-700 -translate-y-1/2"></div>

        <div class="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-4">
          <div
            v-for="(step, i) in steps"
            :key="step.title"
            class="animate-on-scroll relative text-center"
            :style="{ transitionDelay: `${i * 150}ms` }"
          >
            <!-- Step Number -->
            <div class="relative z-10 w-14 h-14 mx-auto rounded-2xl bg-gray-800 border border-gray-700 flex items-center justify-center mb-6 shadow-lg"
              :class="step.glow">
              <span class="text-xl font-black" :class="step.color">{{ i + 1 }}</span>
            </div>

            <!-- Icon -->
            <div class="text-3xl mb-4">{{ step.icon }}</div>

            <!-- Title -->
            <h3 class="text-white font-bold text-lg mb-2">{{ step.title }}</h3>

            <!-- Description -->
            <p class="text-gray-400 text-sm leading-relaxed">{{ step.description }}</p>

            <!-- Tech Stack -->
            <div class="mt-4 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gray-800/60 border border-gray-700/50 text-[10px] text-gray-500 font-mono">
              {{ step.tech }}
            </div>
          </div>
        </div>

        <!-- Flow Diagram (Mobile) -->
        <div class="lg:hidden mt-12 flex justify-center">
          <svg class="w-4 h-32 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 16 128">
            <path d="M8 0v128" stroke-width="1" stroke-dasharray="4 4"/>
            <polygon points="8,128 4,118 12,118" fill="currentColor"/>
          </svg>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
const steps = [
  {
    icon: '🏭',
    title: '设备层',
    description: 'PLC 控制器采集传感器数据：温度、压力、流量、液位、转速等关键工艺参数。',
    tech: 'Siemens / Mitsubishi / Codesys',
    color: 'text-gray-400',
    glow: 'shadow-gray-500/10',
  },
  {
    icon: '🔗',
    title: '通讯层',
    description: 'KepServerEX 通过 OPC UA / Modbus TCP 协议汇聚各 PLC 数据到统一网关。',
    tech: 'KepServerEX · OPC UA',
    color: 'text-orange-400',
    glow: 'shadow-orange-500/10',
  },
  {
    icon: '💾',
    title: '数据层',
    description: 'InfluxDB 时序数据库高速写入与查询，Grafana 生成历史趋势与统计报表。',
    tech: 'InfluxDB · Grafana · MySQL',
    color: 'text-blue-400',
    glow: 'shadow-blue-500/10',
  },
  {
    icon: '🖥️',
    title: '展示层',
    description: 'Vue.js 构建响应式监控面板，WebSocket 实时推送，任意设备浏览器即可访问。',
    tech: 'Vue.js · WebSocket · Nginx',
    color: 'text-cyan-400',
    glow: 'shadow-cyan-500/10',
  },
]
</script>
