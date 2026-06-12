import { useState, useRef, useEffect, useCallback } from 'react'
import { Send, Sparkles, User, Bot } from 'lucide-react'

const GREETING =
  '你好，我是 NEXUS。你的个人 AI 助手已就绪。我可以访问你的记忆网络、连接的应用以及实时数据。有什么可以帮你的？'

const RESPONSES = [
  '根据记忆索引，我找到了 3 条相关记录。最近一次关于这个主题的讨论是在上周二，你提到了对数据处理流程的优化方案。需要我展开详细内容吗？',
  '我已经扫描了连接的应用。目前有 5 个应用在线，包括日历、邮件和文件系统。要我帮你汇总今天的待办事项吗？',
  '从 SCADA 数据来看，发酵罐群温度稳定在 18.5°C，压力 1.2 Bar。所有设备运行正常，过去 24 小时无告警。',
  '这是个好问题。让我从记忆库提取上下文... 根据你之前的工作模式，我建议采用渐进式方法。先从小规模实验开始，验证假设后再扩展。',
]

export default function Chat() {
  const [messages, setMessages] = useState([
    { id: 0, role: 'ai', content: GREETING, done: true },
  ])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [typingId, setTypingId] = useState(null)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const send = useCallback(() => {
    const text = input.trim()
    if (!text || sending) return

    setMessages((p) => [...p, { id: Date.now(), role: 'user', content: text, done: true }])
    setInput('')
    setSending(true)

    const aiId = Date.now() + 1
    setTimeout(() => {
      setMessages((p) => [...p, { id: aiId, role: 'ai', content: '', done: false }])
      setTypingId(aiId)
      setSending(false)
    }, 700 + Math.random() * 600)
  }, [input, sending])

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  const pick = () => RESPONSES[Math.floor(Math.random() * RESPONSES.length)]

  return (
    <div className="max-w-2xl mx-auto h-[calc(100vh-120px)] flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex-shrink-0 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent)] flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-[18px] font-bold tracking-[-.01em] text-[var(--text-primary)]">
              AI 对话
            </h2>
            <p className="text-[12px] text-[var(--text-secondary)]">
              实时连接 · 上下文感知
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-5 pr-2 mb-4">
        {messages.map((m) => (
          <Bubble
            key={m.id}
            msg={m}
            getResponse={pick}
            isTyping={typingId === m.id}
            onDone={() => {
              setTypingId(null)
              setMessages((p) =>
                p.map((x) => (x.id === m.id ? { ...x, done: true } : x))
              )
            }}
          />
        ))}
        {sending && (
          <div className="flex justify-end">
            <div className="bg-[var(--accent-light)] text-[var(--accent)] rounded-2xl rounded-br-md px-4 py-2.5">
              <ThinkingDots />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 card p-2 flex items-end gap-2">
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="输入消息... Enter 发送"
          rows={1}
          className="flex-1 bg-transparent border-none outline-none resize-none text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] py-2 px-2"
        />
        <button
          onClick={send}
          disabled={!input.trim() || sending}
          className="flex-shrink-0 w-10 h-10 rounded-xl bg-[var(--accent)] flex items-center justify-center disabled:opacity-25 transition-all duration-200 hover:shadow-[0_4px_14px_rgba(0,112,201,.25)]"
        >
          <Send className="w-4 h-4 text-white" />
        </button>
      </div>
    </div>
  )
}

function Bubble({ msg, getResponse, isTyping, onDone }) {
  const isAI = msg.role === 'ai'
  const [visible, setVisible] = useState(msg.done)

  useEffect(() => {
    if (msg.done) setVisible(true)
  }, [msg.done])

  useEffect(() => {
    if (!msg.done && !isTyping) {
      const t = setTimeout(() => setVisible(true), 80)
      return () => clearTimeout(t)
    }
  }, [msg.done, isTyping])

  if (msg.role === 'ai' && !msg.done && !isTyping) return null

  return (
    <div
      className={`flex gap-3 ${isAI ? 'justify-start' : 'justify-end'} ${
        visible ? 'animate-slide-up' : 'opacity-0'
      }`}
    >
      {isAI && (
        <div className="w-8 h-8 rounded-xl bg-[var(--accent-light)] flex items-center justify-center flex-shrink-0 mt-0.5">
          <Bot className="w-4 h-4 text-[var(--accent)]" />
        </div>
      )}
      <div
        className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-[14px] leading-relaxed ${
          isAI
            ? 'bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-tl-md'
            : 'bg-[var(--accent)] text-white rounded-tr-md'
        }`}
      >
        {isAI && !msg.done ? (
          <Typewriter text={getResponse()} speed={22} onDone={onDone} />
        ) : (
          <p className="whitespace-pre-wrap">{msg.content}</p>
        )}
      </div>
      {!isAI && (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center flex-shrink-0 mt-0.5">
          <User className="w-4 h-4 text-white" />
        </div>
      )}
    </div>
  )
}

function Typewriter({ text, speed, onDone }) {
  const [n, setN] = useState(0)
  const [cursor, setCursor] = useState(true)

  useEffect(() => {
    const c = setInterval(() => setCursor((v) => !v), 530)
    return () => clearInterval(c)
  }, [])

  useEffect(() => {
    if (n >= text.length) {
      onDone?.()
      return
    }
    const t = setTimeout(() => setN((i) => i + 1), speed)
    return () => clearTimeout(t)
  }, [n, text, speed, onDone])

  return (
    <span>
      {text.slice(0, n)}
      <span
        className={`inline-block w-[2px] h-[1em] bg-[var(--accent)] ml-0.5 align-middle ${
          cursor ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </span>
  )
}

function ThinkingDots() {
  return (
    <div className="flex gap-1">
      {[0, 150, 300].map((d) => (
        <div
          key={d}
          className="w-1.5 h-1.5 rounded-full bg-current animate-bounce"
          style={{ animationDelay: `${d}ms` }}
        />
      ))}
    </div>
  )
}
