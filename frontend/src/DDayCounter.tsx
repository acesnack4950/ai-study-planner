import { useEffect, useState, type FormEvent } from 'react'
import './DDayCounter.css'

type Exam = { name: string; date: string } // date는 'YYYY-MM-DD'

const STORAGE_KEY = 'planner.exam'
const DAY_MS = 24 * 60 * 60 * 1000

function loadExam(): Exam | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    const isValid =
      typeof saved?.name === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(saved?.date)
    return isValid ? { name: saved.name, date: saved.date } : null
  } catch {
    return null
  }
}

function saveExam(exam: Exam) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(exam))
  } catch {
    // 저장이 막힌 브라우저에서도 이번 화면에서는 계속 쓸 수 있습니다.
  }
}

// 사용자의 현재 시간대 기준 오늘 날짜
function getToday(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

// 'YYYY-MM-DD'는 UTC 자정으로 해석되므로 날짜끼리 빼면 정확한 일수가 나옵니다.
function getDaysLeft(examDate: string, today: string): number {
  return Math.round((Date.parse(examDate) - Date.parse(today)) / DAY_MS)
}

function formatDDay(daysLeft: number): string {
  if (daysLeft === 0) return 'D-DAY'
  return daysLeft > 0 ? `D-${daysLeft}` : `D+${-daysLeft}`
}

const dateFormat = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'full',
  timeZone: 'UTC',
})

function DDayCounter() {
  const [exam, setExam] = useState(loadExam)
  const [isEditing, setIsEditing] = useState(false)
  const [today, setToday] = useState(getToday)

  // 화면을 켜 둔 채 자정이 지나도 숫자가 바뀌도록 1분마다 날짜를 확인합니다.
  useEffect(() => {
    const timer = setInterval(() => setToday(getToday()), 60 * 1000)
    return () => clearInterval(timer)
  }, [])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const nextExam = {
      name: String(form.get('name')).trim() || '시험',
      date: String(form.get('date')),
    }
    saveExam(nextExam)
    setExam(nextExam)
    setToday(getToday())
    setIsEditing(false)
  }

  if (!exam || isEditing) {
    return (
      <form className="dday-form" onSubmit={handleSubmit}>
        <h2>{exam ? '시험 바꾸기' : '어떤 시험을 준비하나요?'}</h2>
        <label>
          시험 이름
          <input
            name="name"
            defaultValue={exam?.name}
            placeholder="예: 정보처리기사 필기"
            maxLength={30}
            autoFocus={isEditing}
            required
          />
        </label>
        <label>
          시험 날짜
          <input
            name="date"
            type="date"
            defaultValue={exam?.date}
            max="9999-12-31"
            required
          />
        </label>
        <div className="dday-actions">
          <button type="submit" className="dday-primary">
            저장
          </button>
          {exam && (
            <button type="button" onClick={() => setIsEditing(false)}>
              취소
            </button>
          )}
        </div>
      </form>
    )
  }

  const daysLeft = getDaysLeft(exam.date, today)
  const label = formatDDay(daysLeft)
  const isSoon = daysLeft >= 0 && daysLeft <= 7

  return (
    <section className="dday" aria-label="시험 D-Day">
      {/* key가 바뀌면 React가 새로 그려서 달력을 넘기는 효과가 다시 재생됩니다. */}
      <div key={label} className={isSoon ? 'dday-sheet soon' : 'dday-sheet'}>
        <time className="dday-date" dateTime={exam.date}>
          {dateFormat.format(new Date(exam.date))}
        </time>
        <strong className={label.length > 4 ? 'dday-count long' : 'dday-count'}>
          {label}
        </strong>
        <h2>{exam.name}</h2>
      </div>
      <button type="button" onClick={() => setIsEditing(true)}>
        시험 바꾸기
      </button>
    </section>
  )
}

export default DDayCounter
