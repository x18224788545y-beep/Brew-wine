<template>
  <section id="features" class="relative py-24 lg:py-32">
    <div class="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-950/5 to-transparent pointer-events-none"></div>

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Header -->
      <div class="text-center mb-16 lg:mb-20 animate-on-scroll">
        <span class="text-cyan-400 text-sm font-semibold tracking-widest uppercase mb-4 block">核心能力</span>
        <h2 class="section-heading text-white mb-4">为现代酿酒厂打造</h2>
        <p class="text-gray-400 text-lg max-w-2xl mx-auto">
          从 PLC 数据采集到云端可视化，Smart Brew 提供完整的工业监控解决方案
        </p>
      </div>

      <!-- Feature Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
        <div
          v-for="(feature, i) in features"
          :key="feature.title"
          class="animate-on-scroll group"
          :style="{ transitionDelay: `${i * 100}ms` }"
        >
          <div class="glass-card p-6 lg:p-8 h-full hover:border-cyan-500/30 hover:bg-gray-800/50 transition-all duration-500">
            <!-- Icon -->
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br mb-6 flex items-center justify-center text-2xl"
              :class="feature.iconBg">
              {{ feature.icon }}
            </div>

            <!-- Title -->
            <h3 class="text-lg font-bold text-white mb-3 group-hover:text-cyan-400 transition-colors">
              {{ feature.title }}
            </h3>

            <!-- Description -->
            <p class="text-gray-400 text-sm leading-relaxed mb-4">{{ feature.description }}</p>

            <!-- Tags -->
            <div class="flex flex-wrap gap-2">
              <span
                v-for="tag in feature.tags"
                :key="tag"
                class="text-[10px] px-2 py-1 rounded-md bg-gray-700/50 text-gray-400 font-medium"
              >{{ tag }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
const features = [
  {
    icon: '📡',
    iconBg: 'from-cyan-500/20 to-blue-500/20',
    title: '实时数据采集',
    description: '通过 KepServerEX 连接西门子、三菱等主流 PLC，毫秒级读取温度、压力、流量等关键工艺参数，全厂设备状态一目了然。',
    tags: ['OPC UA', 'Modbus TCP', 'KepServerEX'],
  },
  {
    icon: '📊',
    iconBg: 'from-purple-500/20 to-pink-500/20',
    title: '可视化面板',
    description: '暗黑风格 Dashboard 以区域划分产线，卡片式展示每台设备运行状态，关键参数异常即时高亮预警。',
    tags: ['Vue.js', 'Tailwind CSS', '实时刷新'],
  },
  {
    icon: '⚡',
    iconBg: 'from-orange-500/20 to-red-500/20',
    title: '智能预警',
    description: '自定义阈值触发告警，温度超标、压力异常、设备停机等状况秒级通知，降低生产事故风险。',
    tags: ['阈值管理', '异常检测', '通知推送'],
  },
  {
    icon: '📈',
    iconBg: 'from-green-500/20 to-emerald-500/20',
    title: '历史数据分析',
    description: '基于 InfluxDB 时序数据库存储全量历史数据，Grafana 生成趋势图与报表，辅助工艺优化决策。',
    tags: ['InfluxDB', 'Grafana', '时序分析'],
  },
  {
    icon: '🔧',
    iconBg: 'from-yellow-500/20 to-amber-500/20',
    title: '设备管理',
    description: '每台设备独立卡片展示运行参数、状态指示灯与实时数值，支持按车间、工段分组导航浏览。',
    tags: ['设备树', '状态监控', '分组导航'],
  },
  {
    icon: '🌐',
    iconBg: 'from-blue-500/20 to-indigo-500/20',
    title: '多端访问',
    description: '响应式设计适配 PC、平板与手机，局域网内任意设备浏览器打开即可访问，无需安装客户端。',
    tags: ['响应式', '跨平台', 'B/S架构'],
  },
]
</script>
