import { useState, useEffect } from 'react'
import {
  Shield,
  Brain,
  Database,
  Cpu,
  Clock,
  Zap,
  Globe,
  Activity,
  ArrowRight,
  ChevronRight,
} from 'lucide-react'

const bootLines = [
  '正在初始化核心模块',
  '加载记忆索引中',
  '同步神经节点',
  '校准感知矩阵',
  '建立安全连接',
  '系统就绪',
]

export default function Dashboard() {
  const [bootStep, setBootStep] = useState(0)
  const [bootDone, setBootDone] = useState(false)
  const [stats, setStats] = useState({ mem: 0, cpu: 0, nodes: 0, uptime: 0 })

  useEffect(() => {
    if (bootStep < bootLines.length) {
      const t = setTimeout(() => setBootStep((s) => s + 1), 500 + Math.random() * 400)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setBootDone(true), 600)
    return () => clearTimeout(t)
  }, [bootStep])

  useEffect(() => {
    if (!bootDone) return
    const target = { mem: 2456, cpu: 8, nodes: 2847, uptime: 342 }
    const start = Date.now()
    const animate = () => {
      const p = Math.min((Date.now() - start) / 1200, 1)
      const ease = 1 - Math.pow(1 - p, 3)
      setStats({
        mem: Math.round(target.mem * ease),
        cpu: Math.round(target.cpu * ease),
        nodes: Math.round(target.nodes * ease),
        uptime: Math.round(target.uptime * ease),
      })
      if (p < 1) requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }, [bootDone])

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      {/* Hero */}
      <section className="card p-8 lg:p-10 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-72 h-72 bg-sky-100 dark:bg-sky-900/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
        <div className="relative flex items-start gap-8">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center flex-shrink-0 shadow-[0_8px_32px_rgba(0,112,201,.2)]">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-[24px] font-bold tracking-[-.02em] text-[var(--text-primary)]">
                数字分身
              </h2>
              <span className="chip">{bootDone ? '活跃' : '启动中'}</span>
            </div>
            <p className="text-[14px] text-[var(--text-secondary)] leading-relaxed max-w-lg mb-4">
              你的个人 AI 指挥中心。实时连接数据、记忆与应用，构建属于你的数字认知网络。
            </p>
            <div className="font-mono text-[12px] space-y-1">
              {bootLines.slice(0, bootStep).map((line, i) => (
                <div key={i} className="flex items-center gap-2 animate-fade-in text-[var(--text-secondary)]">
                  <ChevronRight className="w-3 h-3 text-[var(--accent)] flex-shrink-0" />
                  <span>{line}</span>
                </div>
              ))}
              {!bootDone && (
                <div className="flex items-center gap-2 text-[var(--text-tertiary)] animate-pulse">
                  <ChevronRight className="w-3 h-3 flex-shrink-0" />
                  <span>{bootLines[bootStep]}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Brain, label: '记忆节点', value: stats.nodes.toLocaleString(), unit: '条', color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-50 dark:bg-sky-900/20' },
          { icon: Database, label: '存储', value: (stats.mem / 1024).toFixed(1), unit: 'GB', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
          { icon: Cpu, label: 'CPU', value: stats.cpu, unit: '%', color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-900/20' },
          { icon: Clock, label: '运行时间', value: stats.uptime, unit: 'h', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20' },
        ].map((s, i) => (
          <StatCard key={s.label} {...s} index={i} />
        ))}
      </div>

      {/* Quick panels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <QuickPanel icon={Zap} title="活跃任务" desc="3 个任务进行中" />
        <QuickPanel icon={Globe} title="网络状态" desc="延迟 23ms · 在线" />
        <QuickPanel icon={Activity} title="系统健康" desc="所有模块正常" />
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, unit, color, bg, index }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setShow(true), index * 80)
    return () => clearTimeout(t)
  }, [index])

  return (
    <div
      className={`card p-5 transition-all duration-500 ${
        show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
      }`}
    >
      <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center mb-3`}>
        <Icon className={`w-4.5 h-4.5 ${color}`} />
      </div>
      <p className="text-[11px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-1">
        {label}
      </p>
      <p className={`text-[28px] font-bold tracking-[-.02em] font-mono ${color}`}>
        {value}
        <span className="text-[14px] font-normal text-[var(--text-tertiary)] ml-1 font-sans">
          {unit}
        </span>
      </p>
    </div>
  )
}

function QuickPanel({ icon: Icon, title, desc }) {
  return (
    <div className="card-interactive p-5 group">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[var(--accent-light)] flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
          <Icon className="w-5 h-5 text-[var(--accent)]" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">{title}</h3>
          <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">{desc}</p>
        </div>
        <ArrowRight className="w-4 h-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] group-hover:translate-x-1 transition-all duration-200" />
      </div>
    </div>
  )
}
