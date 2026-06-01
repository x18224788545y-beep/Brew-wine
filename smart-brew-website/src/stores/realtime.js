import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { factoryZones } from '@/config/factoryZones'

function generateMockValue(tag) {
  if (tag.includes('Temp')) return (20 + Math.random() * 60).toFixed(1) + ' ℃'
  if (tag.includes('Press') || tag.includes('DiffPress'))
    return (0.5 + Math.random() * 2.5).toFixed(2) + ' Bar'
  if (tag === 'sStatus' || tag === 'iState')
    return Math.random() > 0.15 ? 'RUNNING' : 'IDLE'
  if (tag === 'bPump' || tag === 'bHeating')
    return Math.random() > 0.2 ? 'ON' : 'OFF'
  if (tag.includes('Flow')) return (10 + Math.random() * 90).toFixed(1) + ' L/min'
  if (tag.includes('RPM') || tag.includes('Speed'))
    return (800 + Math.random() * 1200).toFixed(0) + ' RPM'
  if (tag.includes('Current')) return (20 + Math.random() * 60).toFixed(1) + ' A'
  if (tag.includes('Weight')) return (10 + Math.random() * 30).toFixed(1) + ' Ton'
  if (tag.includes('Days')) return Math.floor(Math.random() * 14) + ' 天'
  if (tag.includes('Count') || tag.includes('Labels') || tag.includes('Box'))
    return Math.floor(Math.random() * 9999).toString()
  if (tag.includes('Vol')) return (1.5 + Math.random() * 2).toFixed(2) + ' Vol'
  if (tag.includes('Turbidity')) return (0.1 + Math.random() * 0.5).toFixed(2) + ' NTU'
  if (tag.includes('ServoPos')) return (Math.random() * 360).toFixed(1) + '°'
  return (Math.random() * 100).toFixed(1)
}

export const useRealtimeStore = defineStore('realtime', () => {
  const data = ref({})
  const isConnected = ref(true)
  const lastUpdate = ref(null)
  let intervalId = null

  const totalUnits = computed(() => {
    return factoryZones.reduce((sum, z) => sum + z.units.length, 0)
  })

  const runningUnits = computed(() => {
    let count = 0
    for (const unitId in data.value) {
      const d = data.value[unitId]
      const status = d['sStatus'] || d['iState'] || ''
      if (status === 'RUNNING') count++
    }
    return count
  })

  const systemHealth = computed(() => {
    if (!isConnected.value) return 'disconnected'
    const ratio = runningUnits.value / totalUnits.value
    if (ratio > 0.8) return 'optimal'
    if (ratio > 0.5) return 'normal'
    return 'degraded'
  })

  function startPolling(interval = 2000) {
    stopPolling()
    tick()
    intervalId = setInterval(tick, interval)
  }

  function stopPolling() {
    if (intervalId) {
      clearInterval(intervalId)
      intervalId = null
    }
  }

  function tick() {
    const snapshot = {}
    factoryZones.forEach((zone) => {
      zone.units.forEach((unit) => {
        snapshot[unit.id] = {}
        unit.tags.forEach((tag) => {
          snapshot[unit.id][tag] = generateMockValue(tag)
        })
      })
    })
    data.value = snapshot
    lastUpdate.value = new Date()
    isConnected.value = true
  }

  return {
    data,
    isConnected,
    lastUpdate,
    totalUnits,
    runningUnits,
    systemHealth,
    startPolling,
    stopPolling,
  }
})
