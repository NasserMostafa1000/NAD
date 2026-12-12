import { useState, useCallback } from 'react'

export function useKeypadInput(maxLength = 4) {
  const [value, setValue] = useState('')

  const onDigit = useCallback(
    (digit: string) => {
      setValue((prev) => (prev.length < maxLength ? prev + digit : prev))
    },
    [maxLength],
  )

  const onDelete = useCallback(() => {
    setValue((prev) => prev.slice(0, -1))
  }, [])

  const onClear = useCallback(() => setValue(''), [])

  const display = Array.from({ length: maxLength }, (_, i) => value[i] ?? '_')

  return { value, display, onDigit, onDelete, onClear, setValue, isComplete: value.length === maxLength }
}
