import { useState, useEffect } from 'react'
import {
  Blocks,
  Calendar,
  Mail,
  FileText,
  Database,
  MessageSquare,
  Cloud,
  GitBranch,
  Music,
  Camera,
  Map,
  Activity,
} from 'lucide-react'

const apps = [
  { id: 'calendar', name: 'Google Calendar', desc: '日程管理与会议提醒', icon: Calendar, color: '#3b82f6', status: 'online', sync: '2 分钟前', points: 156 },
  { id: 'gmail', name: 'Gmail', desc: '邮件处理与智能分类', icon: Mail, color: '#ef4444', status: 'online', sync: '刚刚', points: 2340 },
  { id: 'docs', name: 'Google Docs', desc: '文档协作与知识管理', icon: FileText, color: '#2563eb', status: 'online', sync: '5 分钟前', points: 89 },
  { id: 'slack', name: 'Slack', desc: '团队沟通与频道消息', icon: MessageSquare, color: '#8b5cf6', status: 'busy', sync: '同步中...', points: 5678 },
  { id: 'github', name: 'GitHub', desc: '代码仓库与版本控制', icon: GitBranch, color: '#6b7280', status: 'online', sync: '12 分钟前', points: 342 },
  { id: 'postgres', name: 'PostgreSQL', desc: '生产数据库与数据分析', icon: Database, color: '#3b82f6', status: 'online', sync: '实时', points: 12840 },
  { id: 'aws', name: 'AWS S3', desc: '云存储与静态资源', icon: Cloud, color: '#f59e0b', status: 'online', sync: '1 小时前', points: 4521 },
  { id: 'spotify', name: 'Spotify', desc: '音乐偏好与播放历史', icon: Music, color: '#22c55e', status: 'offline', sync: '3 天前', points: 890 },
  { id: 'photos', name: 'Google Photos', desc: '照片管理与智能相册', icon: Camera, color: '#ec4899', status: 'online', sync: '30 分钟前', points: 3201 },
  { id: 'maps', name: 'Google Maps', desc: '位置历史与出行记录', icon: Map, color: '#22c55e', status: 'busy', sync: '同步中...', points: 671 },
  { id: 'scada', name: 'BrewCraft SCADA', desc: '酿酒产线实时监控', icon: Activity, color: '#06b6d4', status: 'online', sync: '实时', points: 25600 },
]

const STATUS_TEXT = {
  online: { label: '已连接', dot: 'online' },
  busy: { label: '同步中', dot: 'busy' },
  offline: { label: '离线', dot: 'offline' },
}

export default function AppWall() {
  const [filter, setFilter] = useState('all')
  const [visible, setVisible] = useState(false)
  useEffect(() => { const t = setTimeout(() => setVisible(true), 100); return () => clearTimeout(t) }, [])

  const counts = { all: apps.length, online: apps.filter((a) => a.status === 'online').length, busy: apps.filter((a) => a.status === 'busy').length, offline: apps.filter((a) => a.status === 'offline').length }
  const filtered = filter === 'all' ? apps : apps.filter((a) => a.status === filter)

  return (
    <div className="max-w-5xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Blocks className="w-5 h-5 text-[var(--accent)]" />
          <h2 className="section-title text-[20px]">连接的应用</h2>
          <span className="text-[12px] text-[var(--text-tertiary)] font-mono">{apps.length} 个</span>
        </div>
        <div className="flex items-center gap-1 bg-[var(--bg-primary)] rounded-xl p-1">
          {[
            { k: 'all', l: `全部 · ${counts.all}` },
            { k: 'online', l: `在线 · ${counts.online}` },
            { k: 'busy', l: `同步 · ${counts.busy}` },
            { k: 'offline', l: `离线 · ${counts.offline}` },
          ].map(({ k, l }) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all duration-200 ${
                filter === k ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)] shadow-[0_1px_3px_rgba(0,0,0,.06)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4">
        {filtered.map((a, i) => (
          <AppCard key={a.id} app={a} visible={visible} delay={i * 60} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card p-16 text-center">
          <p className="text-[14px] text-[var(--text-secondary)]">没有匹配的应用</p>
        </div>
      )}
    </div>
  )
}

function AppCard({ app, visible, delay }) {
  const Icon = app.icon
  const st = STATUS_TEXT[app.status]
  const [show, setShow] = useState(false)
  useEffect(() => { const t = setTimeout(() => setShow(true), delay); return () => clearTimeout(t) }, [delay])

  return (
    <div
      className={`card-interactive p-5 break-inside-avoid transition-all duration-500 ${
        show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: `${app.color}14` }}>
          <Icon className="w-5.5 h-5.5" style={{ color: app.color }} />
        </div>
        <div className={`status-dot ${st.dot}`} />
      </div>
      <h3 className="text-[15px] font-semibold text-[var(--text-primary)] mb-1">{app.name}</h3>
      <p className="text-[12px] text-[var(--text-secondary)] mb-4 leading-relaxed">{app.desc}</p>
      <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
        <span className="text-[11px] font-medium text-[var(--text-secondary)]">{st.label}</span>
        <div className="text-right">
          <p className="text-[10px] text-[var(--text-tertiary)]">{app.sync}</p>
          <p className="text-[10px] text-[var(--text-tertiary)] font-mono mt-0.5">{app.points.toLocaleString()} 数据点</p>
        </div>
      </div>
    </div>
  )
}
