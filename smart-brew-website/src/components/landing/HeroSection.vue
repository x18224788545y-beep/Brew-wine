<template>
  <section class="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
    <!-- Background Effects -->
    <div class="absolute inset-0 grid-bg opacity-40"></div>
    <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none"></div>
    <div class="absolute bottom-0 right-0 w-[500px] h-[400px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none"></div>
    <div class="absolute top-1/4 left-0 w-[400px] h-[300px] bg-purple-500/3 rounded-full blur-[80px] pointer-events-none"></div>

    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
      <div class="text-center max-w-4xl mx-auto">
        <!-- Badge -->
        <div class="animate-fade-in-down inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-medium mb-8">
          <span class="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
          SCADA System v2.0 现已发布
        </div>

        <!-- Main Heading -->
        <h1 class="animate-fade-in-up section-heading text-white mb-6 text-balance">
          下一代
          <span class="gradient-text">智能酿酒</span>
          <br class="hidden sm:block" />
          产线监控系统
        </h1>

        <!-- Subtitle -->
        <p class="animate-fade-in-up text-lg lg:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed" style="animation-delay: 0.15s">
          从原料处理到成品包装，实时监控每一个生产环节。
          基于工业 PLC 与云端 SCADA 架构，为精酿啤酒厂提供
          <span class="text-gray-300 font-medium">毫秒级数据采集</span>、
          <span class="text-gray-300 font-medium">智能预警</span> 与
          <span class="text-gray-300 font-medium">全流程可视化</span>。
        </p>

        <!-- CTAs -->
        <div class="animate-fade-in-up flex flex-col sm:flex-row items-center justify-center gap-4" style="animation-delay: 0.3s">
          <router-link to="/dashboard" class="btn-primary text-lg !px-10 !py-4 group">
            开始使用
            <svg class="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </router-link>
          <a href="#features" class="btn-secondary text-lg !px-10 !py-4">
            了解更多
          </a>
        </div>

        <!-- Trust badges -->
        <div class="animate-fade-in-up mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-gray-600" style="animation-delay: 0.5s">
          <span class="flex items-center gap-1.5">
            <svg class="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
            KepServerEX 工业协议
          </span>
          <span class="flex items-center gap-1.5">
            <svg class="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
            Codesys PLC 集成
          </span>
          <span class="flex items-center gap-1.5">
            <svg class="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
            InfluxDB + Grafana
          </span>
          <span class="flex items-center gap-1.5">
            <svg class="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
            实时数据刷新
          </span>
        </div>
      </div>

      <!-- Floating Dashboard Preview -->
      <div class="animate-fade-in-up mt-16 lg:mt-20 relative max-w-5xl mx-auto" style="animation-delay: 0.7s">
        <div class="glass-card p-1 shadow-2xl shadow-cyan-500/5 glow-border">
          <div class="bg-gray-900 rounded-xl overflow-hidden">
            <!-- Mock Browser Bar -->
            <div class="flex items-center gap-2 px-4 py-3 bg-gray-800/50 border-b border-gray-700/50">
              <div class="flex gap-1.5">
                <div class="w-3 h-3 rounded-full bg-red-500/60"></div>
                <div class="w-3 h-3 rounded-full bg-yellow-500/60"></div>
                <div class="w-3 h-3 rounded-full bg-green-500/60"></div>
              </div>
              <div class="flex-1 mx-4">
                <div class="bg-gray-700/50 rounded-md px-4 py-1.5 text-xs text-gray-500 text-center font-mono truncate">
                  app.smartbrew.io/dashboard
                </div>
              </div>
            </div>
            <!-- Dashboard Preview -->
            <div class="p-4 lg:p-6">
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3 lg:gap-4">
                <div v-for="card in previewCards" :key="card.id"
                  class="bg-gray-800/40 rounded-lg p-3 lg:p-4 border border-gray-700/30 hover:border-cyan-500/20 transition-colors">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-lg">{{ card.icon }}</span>
                    <div class="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_6px_rgba(34,197,94,0.5)]"></div>
                  </div>
                  <div class="text-xs font-medium text-gray-300 mb-1">{{ card.name }}</div>
                  <div class="text-[10px] text-gray-600 font-mono mb-2">{{ card.id }}</div>
                  <div class="space-y-1">
                    <div v-for="(val, key) in card.data" :key="key" class="flex justify-between text-[10px]">
                      <span class="text-gray-500">{{ key }}</span>
                      <span class="text-cyan-400 font-mono">{{ val }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- Floating glow behind the card -->
        <div class="absolute -inset-4 bg-gradient-to-r from-cyan-500/10 via-blue-500/5 to-purple-500/10 rounded-3xl blur-2xl -z-10"></div>
      </div>
    </div>
  </section>
</template>

<script setup>
const previewCards = [
  { id: 'fbMashing', name: '糖化锅', icon: '🔥', data: { 'rTemp': '65.2 ℃', 'sStatus': 'RUNNING' } },
  { id: 'fbFermentation', name: '发酵罐群', icon: '🍺', data: { 'rTemp': '12.8 ℃', 'rPressure': '1.05 Bar' } },
  { id: 'fbFilling', name: '灌装机', icon: '🍾', data: { 'rSpeedBPH': '12500', 'diCount': '8472' } },
]
</script>
