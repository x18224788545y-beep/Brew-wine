import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Chat from './pages/Chat'
import MemoryTree from './pages/MemoryTree'
import AppWall from './pages/AppWall'
import SCADA from './pages/SCADA'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="chat" element={<Chat />} />
        <Route path="memory" element={<MemoryTree />} />
        <Route path="apps" element={<AppWall />} />
        <Route path="scada" element={<SCADA />} />
      </Route>
    </Routes>
  )
}
