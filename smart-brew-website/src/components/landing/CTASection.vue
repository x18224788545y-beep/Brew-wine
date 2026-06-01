<template>
  <section class="relative py-24 lg:py-32">
    <div class="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      <div class="animate-on-scroll glass-card p-10 lg:p-16 relative overflow-hidden">
        <!-- Decorative gradient blobs -->
        <div class="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div class="relative z-10">
          <h2 class="text-3xl lg:text-5xl font-extrabold text-white mb-4 tracking-tight">
            准备好升级您的
            <span class="gradient-text">产线监控</span>了吗？
          </h2>
          <p class="text-gray-400 text-lg max-w-xl mx-auto mb-8">
            立即体验 Smart Brew SCADA 系统，开启智能酿酒之旅
          </p>

          <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
            <router-link to="/dashboard" class="btn-primary text-lg !px-10 !py-4 group">
              进入控制台
              <svg class="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </router-link>
            <a href="#features" class="btn-secondary text-lg !px-10 !py-4">
              查看功能
            </a>
          </div>

          <p class="mt-6 text-xs text-gray-600">
            无需安装客户端 · 浏览器即用 · 支持局域网部署
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
