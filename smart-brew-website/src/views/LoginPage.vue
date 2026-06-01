<template>
  <div class="min-h-screen bg-gray-950 flex items-center justify-center px-4 relative overflow-hidden">
    <!-- Background -->
    <div class="absolute inset-0 grid-bg opacity-30"></div>
    <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none"></div>

    <div class="relative w-full max-w-md">
      <!-- Back to Home -->
      <router-link to="/" class="inline-flex items-center gap-2 text-gray-500 hover:text-gray-300 transition-colors mb-8 text-sm group">
        <svg class="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        返回首页
      </router-link>

      <!-- Login Card -->
      <div class="glass-card p-8 animate-fade-in-up">
        <!-- Logo -->
        <div class="text-center mb-8">
          <div class="w-14 h-14 mx-auto rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-cyan-500/25 mb-4">
            S
          </div>
          <h1 class="text-2xl font-extrabold text-white">登录控制台</h1>
          <p class="text-sm text-gray-500 mt-1">Smart Brew SCADA System</p>
        </div>

        <!-- Error -->
        <div v-if="error" class="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-2">
          <svg class="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/></svg>
          {{ error }}
        </div>

        <!-- Form -->
        <form @submit.prevent="handleLogin" class="space-y-5">
          <div>
            <label class="block text-sm font-medium text-gray-400 mb-2">用户名</label>
            <input
              v-model="form.username"
              type="text"
              placeholder="输入用户名"
              class="w-full px-4 py-3 rounded-lg bg-gray-800/60 border border-gray-700/50 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all text-sm"
              autocomplete="username"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-400 mb-2">密码</label>
            <input
              v-model="form.password"
              type="password"
              placeholder="输入密码"
              class="w-full px-4 py-3 rounded-lg bg-gray-800/60 border border-gray-700/50 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all text-sm"
              autocomplete="current-password"
            />
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="btn-primary w-full !py-3 text-base disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="loading" class="flex items-center justify-center gap-2">
              <svg class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
              登录中...
            </span>
            <span v-else>登录系统</span>
          </button>
        </form>

        <!-- Hint -->
        <p class="mt-6 text-center text-xs text-gray-600">
          演示环境：输入任意用户名与密码即可登录
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const form = reactive({ username: '', password: '' })
const error = ref('')
const loading = ref(false)

async function handleLogin() {
  error.value = ''

  if (!form.username.trim() || !form.password.trim()) {
    error.value = '请输入用户名和密码'
    return
  }

  loading.value = true

  // Simulate network delay for realistic feel
  await new Promise((r) => setTimeout(r, 800))

  const result = auth.login({ username: form.username, password: form.password })

  loading.value = false

  if (result.success) {
    const redirect = route.query.redirect || '/dashboard'
    router.push(redirect)
  } else {
    error.value = result.error
  }
}
</script>
