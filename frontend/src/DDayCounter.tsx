import { useEffect, useState } from 'react'
import './DDayCounter.css'
import ExamForm from './ExamForm.tsx'

type Exam = { id: number; name: string; date: string } // date는 'YYYY-MM-DD'

const STORAGE_KEY = 'planner.exams'
const OLD_STORAGE_KEY = 'planner.exam' // 시험을 한 개만 저장하던 이전 버전
const DAY_MS = 24 * 60 * 60 * 1000

function isValidExam(exam: Partial<Exam> | null): boolean {
  return (
    typeof exam?.name === 'string' &&
    typeof exam.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(exam.date) &&
    !Number.isNaN(Date.parse(exam.date))
  )
}

function loadExams(): Exam[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    const exams = saved
      ? JSON.parse(saved)
      : [JSON.parse(localStorage.getItem(OLD_STORAGE_KEY) ?? 'null')]
    return exams
      .filter(isValidExam)
      .map((exam: Exam, index: number) => ({ ...exam, id: index + 1 }))
  } catch {
    return []
  }
}

function saveExams(exams: Exam[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(exams))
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

function formatDate(date: string): string {
  return dateFormat.format(new Date(date))
}

function DDayCounter() {
  const [exams, setExams] = useState(loadExams)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [today, setToday] = useState(getToday)

  // 화면을 켜 둔 채 자정이 지나도 숫자가 바뀌도록 1분마다 날짜를 확인합니다.
  useEffect(() => {
    const timer = setInterval(() => setToday(getToday()), 60 * 1000)
    return () => clearInterval(timer)
  }, [])

  function updateExams(nextExams: Exam[]) {
    setExams(nextExams)
    saveExams(nextExams)
    setToday(getToday())
  }

  function addExam(name: string, date: string) {
    const id = Math.max(0, ...exams.map((exam) => exam.id)) + 1
    updateExams([...exams, { id, name, date }])
  }

  function editExam(id: number, name: string, date: string) {
    updateExams(
      exams.map((exam) => (exam.id === id ? { id, name, date } : exam)),
    )
    setEditingId(null)
  }

  function deleteExam(target: Exam) {
    if (!window.confirm(`'${target.name}' 시험을 삭제할까요?`)) return
    updateExams(exams.filter((exam) => exam.id !== target.id))
  }

  // 'YYYY-MM-DD'는 글자 순서가 곧 날짜 순서입니다.
  const upcoming = exams
    .filter((exam) => exam.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
  const past = exams
    .filter((exam) => exam.date < today)
    .sort((a, b) => b.date.localeCompare(a.date))
  const nearest = upcoming.at(0)

  return (
    <section className="dday" aria-label="시험 D-Day">
      {exams.length > 0 && (
        <div className="dday-main">
          {nearest ? (
            <NearestExam exam={nearest} today={today} />
          ) : (
            <p>다가오는 시험이 없습니다. 다음 시험을 추가해 보세요.</p>
          )}
        </div>
      )}

      <div className="dday-side">
        {exams.length > 0 && (
          <>
            <h2>시험 목록</h2>
            <ul className="dday-list" aria-label="시험 목록">
              {[...upcoming, ...past].map((exam) => (
                <li key={exam.id}>
                  {exam.id === editingId ? (
                    <ExamForm
                      title="시험 수정"
                      submitLabel="저장"
                      defaultName={exam.name}
                      defaultDate={exam.date}
                      onSubmit={(name, date) => editExam(exam.id, name, date)}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <div className={exam.date < today ? 'dday-row past' : 'dday-row'}>
                      <strong>{formatDDay(getDaysLeft(exam.date, today))}</strong>
                      <div className="dday-info">
                        <span>{exam.name}</span>
                        <time dateTime={exam.date}>{formatDate(exam.date)}</time>
                      </div>
                      <div className="dday-row-actions">
                        <button
                          type="button"
                          aria-label={`${exam.name} 수정`}
                          onClick={() => setEditingId(exam.id)}
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          className="dday-delete"
                          aria-label={`${exam.name} 삭제`}
                          onClick={() => deleteExam(exam)}
                        >
                          삭제
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}

        <ExamForm
          title={exams.length > 0 ? '새 시험' : '어떤 시험을 준비하나요?'}
          submitLabel="시험 추가"
          onSubmit={addExam}
        />
      </div>
    </section>
  )
}

// 맨 위의 큰 달력 카드
function NearestExam({ exam, today }: { exam: Exam; today: string }) {
  const daysLeft = getDaysLeft(exam.date, today)
  const label = formatDDay(daysLeft)
  const isSoon = daysLeft <= 7

  return (
    // key가 바뀌면 React가 새로 그려서 달력을 넘기는 효과가 다시 재생됩니다.
    <div
      key={`${exam.id}-${label}`}
      className={isSoon ? 'dday-sheet soon' : 'dday-sheet'}
    >
      <time className="dday-date" dateTime={exam.date}>
        {formatDate(exam.date)}
      </time>
      <strong className={label.length > 4 ? 'dday-count long' : 'dday-count'}>
        {label}
      </strong>
      <h2>{exam.name}</h2>
    </div>
  )
}

export default DDayCounter
