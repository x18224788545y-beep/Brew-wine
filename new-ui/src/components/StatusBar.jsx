import { useEffect, useState } from 'react'
import { WifiOff, Activity, Clock } from 'lucide-react'

export default function StatusBar() {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <footer className="flex-shrink-0 h-9 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] flex items-center justify-between px-5">
      <div className="flex items-center gap-4 text-[11px] text-[var(--text-tertiary)]">
        <div className="flex items-center gap-1.5">
          <div className="status-dot online" />
          <span className="text-[var(--text-secondary)]">系统就绪</span>
        </div>
        <span className="font-mono text-[10px]">API 23ms</span>
        <span className="font-mono text-[10px]">CPU 8%</span>
      </div>
      <div className="flex items-center gap-4 text-[11px] text-[var(--text-tertiary)]">
        <div className="flex items-center gap-1.5">
          <Clock className="w-3 h-3" />
          <span className="font-mono text-[10px]">
            {time.toLocaleTimeString('zh-CN', { hour12: false })}
          </span>
        </div>
        <span className="font-mono text-[10px]">v1.0</span>
      </div>
    </footer>
  )
}
