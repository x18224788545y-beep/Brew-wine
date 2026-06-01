import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const isAuthenticated = ref(!!localStorage.getItem('sb_auth'))

  const userName = computed(() => user.value?.name || '管理员')

  function login(credentials) {
    // 演示版登录：任意用户名+密码都可登录
    if (credentials.username && credentials.password) {
      user.value = {
        name: credentials.username,
        role: 'operator',
        loginAt: new Date().toISOString(),
      }
      isAuthenticated.value = true
      localStorage.setItem('sb_auth', 'true')
      localStorage.setItem('sb_user', JSON.stringify(user.value))
      return { success: true }
    }
    return { success: false, error: '请输入用户名和密码' }
  }

  function logout() {
    user.value = null
    isAuthenticated.value = false
    localStorage.removeItem('sb_auth')
    localStorage.removeItem('sb_user')
  }

  function restoreSession() {
    const stored = localStorage.getItem('sb_user')
    if (stored) {
      try {
        user.value = JSON.parse(stored)
        isAuthenticated.value = true
      } catch {
        logout()
      }
    }
  }

  return { user, isAuthenticated, userName, login, logout, restoreSession }
})
