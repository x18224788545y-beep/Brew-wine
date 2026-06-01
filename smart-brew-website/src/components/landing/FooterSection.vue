<template>
  <footer class="relative border-t border-gray-800/50 bg-gray-950">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div class="grid grid-cols-2 lg:grid-cols-5 gap-8">
        <!-- Brand -->
        <div class="col-span-2">
          <router-link to="/" class="flex items-center gap-3 mb-4">
            <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-black text-base">
              S
            </div>
            <span class="text-white font-black text-lg tracking-tight">SMART<span class="text-cyan-400">BREW</span></span>
          </router-link>
          <p class="text-sm text-gray-500 leading-relaxed max-w-xs">
            新一代智能酿酒产线 SCADA 监控系统。从 PLC 数据采集到云端可视化，为精酿啤酒厂提供全流程数字化解决方案。
          </p>
        </div>

        <!-- Product -->
        <div>
          <h4 class="text-white font-semibold text-sm mb-4">产品</h4>
          <ul class="space-y-2.5">
            <li><a href="#features" class="text-sm text-gray-500 hover:text-gray-300 transition-colors">功能特性</a></li>
            <li><a href="#how-it-works" class="text-sm text-gray-500 hover:text-gray-300 transition-colors">系统架构</a></li>
            <li><router-link to="/dashboard" class="text-sm text-gray-500 hover:text-gray-300 transition-colors">监控面板</router-link></li>
          </ul>
        </div>

        <!-- Technology -->
        <div>
          <h4 class="text-white font-semibold text-sm mb-4">技术栈</h4>
          <ul class="space-y-2.5">
            <li><span class="text-sm text-gray-500">Vue.js 3</span></li>
            <li><span class="text-sm text-gray-500">Tailwind CSS</span></li>
            <li><span class="text-sm text-gray-500">KepServerEX</span></li>
            <li><span class="text-sm text-gray-500">InfluxDB</span></li>
          </ul>
        </div>

        <!-- Connect -->
        <div>
          <h4 class="text-white font-semibold text-sm mb-4">连接</h4>
          <ul class="space-y-2.5">
            <li><router-link to="/login" class="text-sm text-gray-500 hover:text-gray-300 transition-colors">系统登录</router-link></li>
            <li><span class="text-sm text-gray-500">文档中心</span></li>
            <li><span class="text-sm text-gray-500">技术支持</span></li>
          </ul>
        </div>
      </div>

      <!-- Bottom Bar -->
      <div class="mt-12 pt-8 border-t border-gray-800/50 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p class="text-xs text-gray-600">
          &copy; {{ year }} Smart Brew SCADA System. All rights reserved.
        </p>
        <div class="flex items-center gap-2 text-xs text-gray-600">
          <div class="flex items-center gap-1.5">
            <div class="w-1.5 h-1.5 rounded-full bg-green-500"></div>
            System v2.0
          </div>
          <span class="text-gray-700">·</span>
          <span>Built with Vue.js</span>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
const year = new Date().getFullYear()
</script>
