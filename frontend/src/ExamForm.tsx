import { useState, type FormEvent } from 'react'

type Props = {
  title: string
  submitLabel: string
  defaultName?: string
  defaultDate?: string
  onSubmit: (name: string, date: string) => void
  onCancel?: () => void // 수정할 때만 넘깁니다.
}

function getErrorMessage(name: string, date: string): string {
  if (!name && !date) return '시험 이름과 날짜를 입력해 주세요.'
  if (!name) return '시험 이름을 입력해 주세요.'
  if (!date) return '시험 날짜를 연·월·일까지 모두 입력해 주세요.'
  return ''
}

// 시험 추가와 수정에 함께 쓰는 입력 폼
function ExamForm(props: Props) {
  const { title, submitLabel, defaultName, defaultDate, onSubmit, onCancel } =
    props
  const [error, setError] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name')).trim()
    const date = String(data.get('date'))

    const message = getErrorMessage(name, date)
    setError(message)
    if (message) return

    onSubmit(name, date)
    form.reset()
  }

  return (
    <form className="dday-form" onSubmit={handleSubmit} noValidate>
      <h2>{title}</h2>
      <label>
        시험 이름
        <input
          name="name"
          defaultValue={defaultName}
          placeholder="예: 정보처리기사 필기"
          maxLength={30}
          autoFocus={onCancel !== undefined}
        />
      </label>
      <label>
        시험 날짜
        <input
          name="date"
          type="date"
          defaultValue={defaultDate}
          max="9999-12-31"
        />
      </label>
      {error && (
        <p className="dday-error" role="alert">
          {error}
        </p>
      )}
      <div className="dday-actions">
        <button type="submit" className="dday-primary">
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel}>
            취소
          </button>
        )}
      </div>
    </form>
  )
}

export default ExamForm
