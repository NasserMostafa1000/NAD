import { useEffect, useRef, type KeyboardEvent, type ClipboardEvent } from 'react'

interface OTPInputProps {
  value: string[]
  onChange: (value: string[]) => void
  length?: number
}

export function OTPInput({ value, onChange, length = 6 }: OTPInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    refs.current[Math.min(value.filter(Boolean).length, length - 1)]?.focus()
  }, [])

  const setChar = (index: number, char: string) => {
    const next = [...value]
    next[index] = char.toUpperCase()
    onChange(next)
    if (char && index < length - 1) {
      refs.current[index + 1]?.focus()
    }
  }

  const onKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      if (value[index]) {
        const next = [...value]
        next[index] = ''
        onChange(next)
      } else if (index > 0) {
        refs.current[index - 1]?.focus()
        const next = [...value]
        next[index - 1] = ''
        onChange(next)
      }
    }
    if (e.key === 'ArrowLeft' && index > 0) refs.current[index - 1]?.focus()
    if (e.key === 'ArrowRight' && index < length - 1) refs.current[index + 1]?.focus()
  }

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(/[^a-zA-Z0-9]/g, '').slice(0, length)
    const next = Array.from({ length }, (_, i) => text[i]?.toUpperCase() ?? '')
    onChange(next)
    refs.current[Math.min(text.length, length - 1)]?.focus()
  }

  return (
    <div className="flex gap-2.5">
      {Array.from({ length }).map((_, i) => {
        const filled = Boolean(value[i])
        const isActive = !filled && value.slice(0, i).every(Boolean)

        return (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="text"
            inputMode="text"
            maxLength={1}
            value={value[i] ?? ''}
            onChange={(e) => setChar(i, e.target.value.slice(-1))}
            onKeyDown={(e) => onKeyDown(i, e)}
            onPaste={onPaste}
            className={`
              h-14 w-12 rounded-xl border-2 bg-white text-center text-xl font-semibold text-nad-ink
              transition focus:border-nad-focus
              ${isActive || filled ? 'border-nad-focus' : 'border-gray-200'}
              ${isActive ? 'ring-2 ring-nad-focus/30' : ''}
            `}
          />
        )
      })}
    </div>
  )
}
