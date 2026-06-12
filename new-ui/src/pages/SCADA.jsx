import { useState, useEffect, useRef } from 'react'
import { factoryZones, generateMockData } from '../data/factoryZones'
import { Factory, Wifi, WifiOff, RotateCw, Thermometer, Gauge, Activity, AlertTriangle } from 'lucide-react'

export default function SCADA() {
  const [zoneId, setZoneId] = useState(factoryZones[0]?.id)
  const [data, setData] = useState({})
  const [connected, setConnected] = useState(false)
  const [useMock, setUseMock] = useState(true)
  const [selectedUnit, setSelectedUnit] = useState(null)
  const intervalRef = useRef(null)

  const fetchData = async () => {
    try {
      const res = await fetch('/api/data')
      if (!res.ok) throw new Error('HTTP ' + res.status)
      setData(await res.json())
      setConnected(true)
      setUseMock(false)
    } catch {
      setConnected(false)
      setUseMock(true)
      setData(generateMockData())
    }
  }

  useEffect(() => {
    fetchData()
    intervalRef.current = setInterval(fetchData, 2000)
    return () => clearInterval(intervalRef.current)
  }, [])

  const zone = factoryZones.find((z) => z.id === zoneId)
  const getD = (id) => data[id] || {}

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Factory className="w-5 h-5 text-[var(--accent)]" />
          <h2 className="section-title text-[20px]">BrewCraft SCADA</h2>
          <span className={`chip ${connected ? 'bg-[var(--green-bg)] text-[var(--green)]' : 'bg-[var(--amber-bg)] text-[var(--amber)]'}`}>
            {connected ? (
              <><Wifi className="w-3 h-3" /> 在线</>
            ) : (
              <><WifiOff className="w-3 h-3" /> 模拟</>
            )}
          </span>
        </div>
        <button onClick={fetchData} className="btn-secondary text-[12px]">
          <RotateCw className="w-3.5 h-3.5" /> 刷新
        </button>
      </div>

      {/* Zone tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {factoryZones.map((z) => (
          <button
            key={z.id}
            onClick={() => { setZoneId(z.id); setSelectedUnit(null) }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 whitespace-nowrap ${
              zoneId === z.id
                ? 'bg-[var(--accent-light)] text-[var(--accent)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)]'
            }`}
          >
            <span className="text-base">{z.icon}</span> {z.title}
          </button>
        ))}
      </div>

      <div className="flex gap-6">
        <div className="flex-1 min-w-0">
          {zone && (
            <div>
              {/* Zone header */}
              <div className="card p-5 mb-4 flex items-center gap-4">
                <span className="text-3xl">{zone.icon}</span>
                <div>
                  <h3 className="text-[16px] font-bold text-[var(--text-primary)]">{zone.title}</h3>
                  <p className="text-[11px] text-[var(--text-secondary)] font-mono uppercase tracking-wider">
                    {zone.enTitle} · {zone.units.length} Units
                  </p>
                </div>
              </div>

              {/* Unit grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {zone.units.map((u) => {
                  const d = getD(u.id)
                  return (
                    <MachineCard
                      key={u.id}
                      unit={u}
                      data={d}
                      selected={selectedUnit === u.id}
                      onClick={() => setSelectedUnit(selectedUnit === u.id ? null : u.id)}
                    />
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {selectedUnit && zone && (() => {
          const u = zone.units.find((x) => x.id === selectedUnit)
          if (!u) return null
          return (
            <div className="w-80 flex-shrink-0 card p-5 sticky top-6 self-start">
              <UnitDetail unit={u} data={getD(u.id)} onClose={() => setSelectedUnit(null)} />
            </div>
          )
        })()}
      </div>
    </div>
  )
}

function MachineCard({ unit, data, selected, onClick }) {
  const has = Object.keys(data).length > 0
  const running = data.sStatus === 'RUNNING' || Object.values(data).some((v) => String(v).includes('RUNNING'))

  return (
    <div onClick={onClick} className={`card p-5 cursor-pointer transition-all duration-200 ${
      selected ? 'border-[var(--accent)] shadow-[0_0_0_3px_rgba(0,112,201,.1)]' : ''
    }`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{unit.icon}</span>
          <div>
            <h4 className="text-[14px] font-semibold text-[var(--text-primary)]">{unit.name}</h4>
            <p className="text-[10px] text-[var(--text-tertiary)] font-mono">{unit.id}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className={`status-dot ${has ? (running ? 'online' : 'busy') : 'offline'}`} />
          <span className="text-[10px] text-[var(--text-tertiary)] font-mono">
            {has ? (running ? 'RUN' : 'IDLE') : '--'}
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        {unit.tags.map((tag) => {
          const val = data[tag] || '--'
          return (
            <div key={tag} className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-[var(--bg-primary)]">
              <span className="text-[10px] text-[var(--text-tertiary)] font-mono uppercase tracking-wider">{tag}</span>
              <span className={`text-[12px] font-mono font-semibold ${
                val === '--' ? 'text-[var(--text-tertiary)]'
                  : val === 'RUNNING' ? 'text-[var(--green)]'
                  : val === 'IDLE' ? 'text-[var(--amber)]'
                  : 'text-[var(--accent)]'
              }`}>{val}</span>
            </div>
          )
        })}
      </div>

      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-[var(--border-subtle)]">
        <div className="flex-1 h-1 rounded-full bg-[var(--bg-primary)] overflow-hidden">
          <div className="h-full rounded-full bg-[var(--accent)] transition-all duration-700"
            style={{ width: `${has ? (running ? 85 : 25) : 0}%` }} />
        </div>
        <span className="text-[10px] text-[var(--text-tertiary)] font-mono">{unit.tags.length} tags</span>
      </div>
    </div>
  )
}

function UnitDetail({ unit, data, onClose }) {
  const entries = Object.entries(data)
  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <span className="text-3xl">{unit.icon}</span>
        <div>
          <h3 className="text-[15px] font-bold text-[var(--text-primary)]">{unit.name}</h3>
          <p className="text-[10px] text-[var(--text-tertiary)] font-mono">{unit.id}</p>
        </div>
      </div>
      <div className="space-y-2.5">
        {entries.length > 0 ? entries.map(([k, v]) => (
          <div key={k} className="bg-[var(--bg-primary)] rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              {k.includes('Temp') ? <Thermometer className="w-3 h-3 text-[var(--red)]" />
                : k.includes('Press') ? <Gauge className="w-3 h-3 text-[var(--accent)]" />
                : <Activity className="w-3 h-3 text-[var(--green)]" />}
              <span className="text-[10px] text-[var(--text-tertiary)] font-mono uppercase tracking-wider">{k}</span>
            </div>
            <p className={`text-[20px] font-bold font-mono tracking-tight ${
              String(v) === 'RUNNING' ? 'text-[var(--green)]'
                : String(v) === 'IDLE' ? 'text-[var(--amber)]'
                : 'text-[var(--accent)]'
            }`}>{v}</p>
          </div>
        )) : (
          <div className="text-center py-8">
            <AlertTriangle className="w-5 h-5 text-[var(--text-tertiary)] mx-auto mb-2" />
            <p className="text-[12px] text-[var(--text-secondary)]">等待数据...</p>
          </div>
        )}
      </div>
    </div>
  )
}
