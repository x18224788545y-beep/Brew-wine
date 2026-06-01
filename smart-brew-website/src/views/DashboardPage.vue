<template>
  <div class="flex h-screen bg-gray-950 text-white overflow-hidden">
    <!-- Sidebar -->
    <SidebarNav :active-tab="activeTab" @tab-change="setActiveTab" />

    <!-- Main Content -->
    <main class="flex-1 overflow-y-auto relative">
      <!-- Ambient Background -->
      <div class="fixed top-0 right-0 w-[500px] h-[500px] bg-blue-500/3 rounded-full blur-[120px] pointer-events-none"></div>
      <div class="fixed bottom-0 left-1/2 w-[400px] h-[400px] bg-cyan-500/3 rounded-full blur-[100px] pointer-events-none"></div>

      <!-- Top Bar -->
      <div class="sticky top-0 z-30 bg-gray-950/80 backdrop-blur-xl border-b border-gray-800/50 px-6 lg:px-8 py-3 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <h2 class="text-lg font-bold text-white">
            {{ activeTab === 'overview' ? '全厂生产实时总览' : currentZone?.title || '' }}
          </h2>
          <span v-if="activeTab !== 'overview'" class="text-xs text-gray-600 font-mono">
            {{ currentZone?.enTitle }}
          </span>
        </div>

        <div class="flex items-center gap-4">
          <!-- System Status -->
          <div class="hidden sm:flex items-center gap-2 text-xs">
            <div class="flex items-center gap-1.5" :class="realtime.isConnected ? 'text-green-400' : 'text-red-400'">
              <div class="w-2 h-2 rounded-full" :class="realtime.isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'"></div>
              {{ realtime.isConnected ? 'Online' : 'Offline' }}
            </div>
            <span class="text-gray-600">·</span>
            <span class="text-gray-500 font-mono">{{ realtime.runningUnits }}/{{ realtime.totalUnits }} 运行中</span>
          </div>

          <!-- User Menu -->
          <div class="relative" ref="userMenuRef">
            <button @click="showUserMenu = !showUserMenu" class="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-800/50 transition-colors text-sm">
              <div class="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-bold text-xs">
                {{ auth.userName.charAt(0) }}
              </div>
              <span class="hidden sm:block text-gray-400">{{ auth.userName }}</span>
            </button>

            <transition name="menu-fade">
              <div v-if="showUserMenu" class="absolute right-0 top-full mt-2 w-48 glass-card p-1.5 shadow-xl z-40">
                <div class="px-3 py-2 text-xs text-gray-500 border-b border-gray-700/50 mb-1">
                  登录身份: {{ auth.userName }}
                </div>
                <button @click="handleLogout" class="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-red-400 hover:bg-red-500/5 transition-colors flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                  退出登录
                </button>
              </div>
            </transition>
          </div>
        </div>
      </div>

      <!-- Scrollable Content -->
      <div class="p-6 lg:p-8">
        <!-- Overview Mode -->
        <ZoneOverview v-if="activeTab === 'overview'" />

        <!-- Zone Detail Mode -->
        <ZoneDetail
          v-else-if="currentZone"
          :zone="currentZone"
          :data="realtime.data"
        />
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, onClickOutside } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useRealtimeStore } from '@/stores/realtime'
import { factoryZones } from '@/config/factoryZones'
import SidebarNav from '@/components/dashboard/SidebarNav.vue'
import ZoneOverview from '@/components/dashboard/ZoneOverview.vue'
import ZoneDetail from '@/components/dashboard/ZoneDetail.vue'

const router = useRouter()
const auth = useAuthStore()
const realtime = useRealtimeStore()

const activeTab = ref('overview')
const showUserMenu = ref(false)
const userMenuRef = ref(null)

const currentZone = computed(() => factoryZones.find((z) => z.id === activeTab.value))

function setActiveTab(tab) {
  activeTab.value = tab
}

function handleLogout() {
  auth.logout()
  realtime.stopPolling()
  router.push('/')
}

onClickOutside(userMenuRef, () => {
  showUserMenu.value = false
})

onMounted(() => {
  realtime.startPolling()
})

onUnmounted(() => {
  realtime.stopPolling()
})
</script>

<style scoped>
.menu-fade-enter-active,
.menu-fade-leave-active {
  transition: all 0.2s ease;
}
.menu-fade-enter-from,
.menu-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
