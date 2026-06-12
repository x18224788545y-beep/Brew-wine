import { NavLink } from 'react-router-dom'
import { useTheme } from '../hooks/useTheme'
import {
  LayoutDashboard,
  MessageCircle,
  GitBranch,
  Blocks,
  Factory,
  Sun,
  Moon,
  Sparkles,
} from 'lucide-react'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: '仪表盘', end: true },
  { to: '/chat', icon: MessageCircle, label: '对话', end: false },
  { to: '/memory', icon: GitBranch, label: '记忆树', end: false },
  { to: '/apps', icon: Blocks, label: '应用墙', end: false },
  { to: '/scada', icon: Factory, label: 'SCADA', end: false },
]

export default function Sidebar() {
  const { dark, toggle } = useTheme()

  return (
    <aside className="w-[220px] flex-shrink-0 flex flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
      {/* Logo */}
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[var(--accent)] flex items-center justify-center">
            <Sparkles className="w-4.5 h-4.5 text-white" />
          </div>
          <div>
            <h1 className="text-[15px] font-bold tracking-[-.01em] text-[var(--text-primary)]">
              NEXUS
            </h1>
            <p className="text-[10px] text-[var(--text-tertiary)] tracking-wider uppercase">
              AI Center
            </p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 space-y-0.5">
        <p className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-widest px-3 mb-3">
          导航
        </p>
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-[13px] font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-[var(--accent-light)] text-[var(--accent)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)]'
              }`
            }
          >
            <Icon className="w-[18px] h-[18px] flex-shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="p-4 border-t border-[var(--border-subtle)] space-y-3">
        {/* Theme toggle */}
        <button
          onClick={toggle}
          className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)] transition-all duration-200"
        >
          {dark ? (
            <Sun className="w-[18px] h-[18px] flex-shrink-0" />
          ) : (
            <Moon className="w-[18px] h-[18px] flex-shrink-0" />
          )}
          <span>{dark ? '浅色模式' : '深色模式'}</span>
        </button>

        {/* User */}
        <div className="flex items-center gap-2.5 px-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center flex-shrink-0">
            <span className="text-[11px] font-bold text-white">U</span>
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-[var(--text-primary)] truncate">
              User
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div className="status-dot online" />
              <span className="text-[10px] text-[var(--text-secondary)]">
                在线
              </span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
