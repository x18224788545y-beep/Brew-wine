import { useState, useEffect } from 'react'

export default function useApi() {
  const [data, setData] = useState({})
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true

    const fetchData = async () => {
      try {
        const res = await fetch('/api/data')
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const json = await res.json()
        if (mounted) {
          setData(json)
          setConnected(true)
          setError(null)
        }
      } catch (e) {
        if (mounted) {
          setConnected(false)
          setError(e.message)
        }
      }
    }

    fetchData()
    const interval = setInterval(fetchData, 2000)
    return () => { mounted = false; clearInterval(interval) }
  }, [])

  return { data, connected, error }
}
