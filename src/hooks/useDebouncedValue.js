import { useEffect, useState } from 'react'

/** Returns `value` after it has stayed unchanged for `delayMs` (default 300). */
export default function useDebouncedValue(value, delayMs = 300) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
