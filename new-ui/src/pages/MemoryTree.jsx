import { useState } from 'react'
import {
  Brain,
  ChevronRight,
  ChevronDown,
  FolderTree,
  Circle,
  FileText,
  Link2,
  Calendar,
  Tag,
  Search,
  X,
} from 'lucide-react'

const tree = {
  id: 'root',
  label: 'NEXUS 记忆根节点',
  type: 'root',
  description: '所有记忆的起始点，连接你的数字生活',
  children: [
    {
      id: 'work',
      label: '工作项目',
      type: 'category',
      children: [
        {
          id: 'brewing',
          label: 'BrewCraft 酿酒项目',
          type: 'project',
          description: '智能酿酒 SCADA 系统开发',
          meta: { date: '2026-05', tags: ['SCADA', 'PLC', 'IoT'] },
          children: [
            {
              id: 'b1', label: '配方优化讨论', type: 'memory',
              description: '与团队讨论了 IPA 配方调整，目标苦度从 45 IBU 提升到 55 IBU',
              meta: { date: '2026-06-02', tags: ['配方', 'IPA'] },
            },
            {
              id: 'b2', label: '传感器校准记录', type: 'memory',
              description: '完成发酵罐温度传感器批量校准，偏差 ±0.2°C',
              meta: { date: '2026-06-05', tags: ['传感器', '校准'] },
            },
          ],
        },
        {
          id: 'frontend',
          label: '前端重构计划',
          type: 'project',
          description: '将现有前端升级为现代化 React 应用',
          meta: { date: '2026-06', tags: ['React', 'UI/UX'] },
          children: [
            {
              id: 'f1', label: '设计风格确定', type: 'memory',
              description: '采用天空蓝主色，极简留白布局，参考 Apple/Claude 设计语言',
              meta: { date: '2026-06-08', tags: ['设计', 'Apple'] },
            },
          ],
        },
      ],
    },
    {
      id: 'personal',
      label: '个人知识库',
      type: 'category',
      children: [
        {
          id: 'ai',
          label: 'AI 技术阅读',
          type: 'project',
          description: '人工智能相关论文与文章阅读笔记',
          meta: { date: '2026', tags: ['AI', 'ML'] },
          children: [
            {
              id: 'a1', label: 'Transformer 架构理解', type: 'memory',
              description: '深入理解自注意力机制和多头注意力的计算流程',
              meta: { date: '2026-05-20', tags: ['Transformer'] },
            },
            {
              id: 'a2', label: 'RAG 系统设计', type: 'memory',
              description: '研究检索增强生成系统的构建，含向量数据库选型与分块策略',
              meta: { date: '2026-05-28', tags: ['RAG'] },
            },
          ],
        },
        {
          id: 'ideas',
          label: '创意想法',
          type: 'project',
          description: '零散的创意和灵感记录',
          meta: { date: '2026', tags: ['创意'] },
          children: [
            {
              id: 'i1', label: 'NEXUS 个人 AI 助手', type: 'memory',
              description: '构建一个个人 AI 指挥中心，整合记忆管理和应用连接',
              meta: { date: '2026-06-07', tags: ['NEXUS'] },
            },
          ],
        },
      ],
    },
    {
      id: 'connected',
      label: '外部连接',
      type: 'category',
      children: [
        {
          id: 'c1', label: 'Slack 集成记录', type: 'memory',
          description: '通过 API 集成 Slack 工作区消息，索引关键决策和讨论',
          meta: { date: '2026-05', tags: ['Slack'] },
        },
        {
          id: 'c2', label: '日历同步', type: 'memory',
          description: '连接 Google Calendar，记忆重要会议和日程模式',
          meta: { date: '2026-06', tags: ['日历'] },
        },
      ],
    },
  ],
}

const ICONS = {
  root: Brain,
  category: FolderTree,
  project: Link2,
  memory: FileText,
}
const LABELS = { root: '根节点', category: '分类', project: '项目', memory: '记忆' }
const STYLES = {
  root: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-900/20 border-sky-200 dark:border-sky-800',
  category: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800',
  project: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800',
  memory: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800',
}

function flatten(node, path = []) {
  const items = [{ ...node, path: [...path, node.id] }]
  node.children?.forEach((c) => items.push(...flatten(c, [...path, node.id])))
  return items
}
const allNodes = flatten(tree)

export default function MemoryTree() {
  const [expanded, setExpanded] = useState(new Set(['root']))
  const [selected, setSelected] = useState(null)
  const [search, setSearch] = useState('')

  const toggle = (id) =>
    setExpanded((p) => {
      const n = new Set(p)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })

  const filtered = search
    ? allNodes.filter(
        (n) =>
          n.label.toLowerCase().includes(search.toLowerCase()) ||
          (n.description || '').toLowerCase().includes(search.toLowerCase())
      )
    : []

  return (
    <div className="max-w-5xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Brain className="w-5 h-5 text-[var(--accent)]" />
          <h2 className="section-title text-[20px]">记忆树状图</h2>
          <span className="text-[12px] text-[var(--text-tertiary)] font-mono">
            {allNodes.length} 节点
          </span>
        </div>
        <div className="relative w-60">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-tertiary)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索记忆..."
            className="w-full bg-[var(--bg-primary)] border border-[var(--border-subtle)] rounded-xl py-2 pl-9 pr-8 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none focus:border-[var(--accent)] transition-colors"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2">
              <X className="w-3.5 h-3.5 text-[var(--text-tertiary)]" />
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-6">
        <div className="flex-1 min-w-0 card p-4 max-h-[calc(100vh-200px)] overflow-y-auto">
          {search ? (
            filtered.length === 0 ? (
              <p className="text-[13px] text-[var(--text-tertiary)] text-center py-12">
                未找到匹配节点
              </p>
            ) : (
              <div className="space-y-1">
                {filtered.map((n) => (
                  <SearchRow
                    key={n.id}
                    node={n}
                    active={selected?.id === n.id}
                    onClick={() => setSelected(n)}
                  />
                ))}
              </div>
            )
          ) : (
            <NodeRow
              node={tree}
              expanded={expanded}
              onToggle={toggle}
              selected={selected}
              onSelect={setSelected}
              depth={0}
            />
          )}
        </div>

        {selected && (
          <div className="w-80 flex-shrink-0 card p-5 sticky top-6 self-start">
            <Detail node={selected} onClose={() => setSelected(null)} />
          </div>
        )}
      </div>
    </div>
  )
}

function NodeRow({ node, expanded, onToggle, selected, onSelect, depth }) {
  const Icon = ICONS[node.type] || FileText
  const style = STYLES[node.type] || STYLES.memory
  const isOpen = expanded.has(node.id)
  const isSel = selected?.id === node.id
  const hasKids = node.children?.length > 0

  return (
    <div>
      <div
        onClick={() => {
          onSelect(node)
          if (hasKids) onToggle(node.id)
        }}
        style={{ paddingLeft: depth * 20 + 8 }}
        className={`flex items-center gap-2.5 py-2 px-2.5 rounded-xl cursor-pointer transition-all duration-150 ${
          isSel
            ? 'bg-[var(--accent-light)]'
            : 'hover:bg-[var(--bg-primary)]'
        }`}
      >
        {hasKids ? (
          isOpen ? <ChevronDown className="w-3.5 h-3.5 text-[var(--text-tertiary)] flex-shrink-0" />
            : <ChevronRight className="w-3.5 h-3.5 text-[var(--text-tertiary)] flex-shrink-0" />
        ) : (
          <Circle className="w-2 h-2 text-[var(--text-tertiary)] flex-shrink-0 ml-0.5" />
        )}
        <div className={`w-6 h-6 rounded-md border ${style} flex items-center justify-center flex-shrink-0`}>
          <Icon className="w-3 h-3" />
        </div>
        <span className={`text-[13px] font-medium truncate ${isSel ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'}`}>
          {node.label}
        </span>
        <span className="text-[10px] text-[var(--text-tertiary)] ml-auto flex-shrink-0">
          {LABELS[node.type]}
        </span>
      </div>
      {hasKids && isOpen && (
        <div className="animate-fade-in">
          {node.children.map((c) => (
            <NodeRow key={c.id} node={c} expanded={expanded} onToggle={onToggle} selected={selected} onSelect={onSelect} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )
}

function SearchRow({ node, active, onClick }) {
  const Icon = ICONS[node.type] || FileText
  const style = STYLES[node.type] || STYLES.memory
  return (
    <div
      onClick={onClick}
      className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all duration-150 ${
        active ? 'bg-[var(--accent-light)]' : 'hover:bg-[var(--bg-primary)]'
      }`}
    >
      <div className={`w-7 h-7 rounded-md border ${style} flex items-center justify-center flex-shrink-0 mt-0.5`}>
        <Icon className="w-3.5 h-3.5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-[13px] font-medium text-[var(--text-primary)] truncate">{node.label}</span>
          <span className="text-[10px] text-[var(--text-tertiary)] flex-shrink-0">{LABELS[node.type]}</span>
        </div>
        <p className="text-[11px] text-[var(--text-tertiary)] font-mono truncate">
          {node.path.join(' > ')}
        </p>
      </div>
    </div>
  )
}

function Detail({ node, onClose }) {
  const Icon = ICONS[node.type] || FileText
  const style = STYLES[node.type] || STYLES.memory
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl border ${style} flex items-center justify-center`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[14px] font-semibold text-[var(--text-primary)] truncate">{node.label}</h3>
            <span className="text-[11px] text-[var(--text-secondary)]">{LABELS[node.type]}</span>
          </div>
        </div>
        <button onClick={onClose} className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)]">
          <X className="w-4 h-4" />
        </button>
      </div>
      {node.description && (
        <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed mb-4">{node.description}</p>
      )}
      {node.meta && (
        <div className="space-y-2.5">
          {node.meta.date && (
            <div className="flex items-center gap-2 text-[12px]">
              <Calendar className="w-3 h-3 text-[var(--text-tertiary)]" />
              <span className="text-[var(--text-secondary)]">创建</span>
              <span className="text-[var(--text-primary)] font-mono">{node.meta.date}</span>
            </div>
          )}
          {node.meta.tags && (
            <div className="flex items-start gap-2 text-[12px]">
              <Tag className="w-3 h-3 text-[var(--text-tertiary)] mt-0.5" />
              <span className="text-[var(--text-secondary)]">标签</span>
              <div className="flex flex-wrap gap-1">
                {node.meta.tags.map((t) => (
                  <span key={t} className="px-2 py-0.5 rounded-md bg-[var(--accent-light)] text-[var(--accent)] text-[11px] font-mono">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {node.children?.length > 0 && (
        <div className="mt-4 pt-4 border-t border-[var(--border-subtle)]">
          <p className="text-[12px] text-[var(--text-secondary)]">
            {node.children.length} 个子节点
          </p>
        </div>
      )}
    </div>
  )
}
