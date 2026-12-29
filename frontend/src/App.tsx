import { useEffect, useState } from 'react'
import './App.css'
import DDayCounter from './DDayCounter.tsx'

function App() {
  const [message, setMessage] = useState('불러오는 중...')

  useEffect(() => {
    async function loadMessage() {
      try {
        const response = await fetch('/api/hello')
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        const data: { message: string } = await response.json()
        setMessage(data.message)
      } catch {
        setMessage('백엔드에 연결할 수 없습니다. bootRun을 확인하세요.')
      }
    }

    loadMessage()
  }, [])

  return (
    <main id="center">
      <h1>📚 AI 스터디 플래너</h1>
      <p>{message}</p>
      <DDayCounter />
    </main>
  )
}

export default App
