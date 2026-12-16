import { useCallback, useMemo, useRef, useState } from 'react'
import DispatchDialog from './DispatchDialog'
import { DispatchContext } from './dispatch-context'

const VISIBLE_MS = 5000

export default function DispatchProvider({ children }) {
  const [items, setItems] = useState([])
  const timers = useRef(new Map())

  const dismiss = useCallback((id) => {
    const timer = timers.current.get(id)
    if (timer) {
      window.clearTimeout(timer)
      timers.current.delete(id)
    }
    setItems((current) => current.filter((item) => item.id !== id))
  }, [])

  const push = useCallback(
    (type, message) => {
      const text = typeof message === 'string' ? message.trim() : ''
      if (!text) return
      const id = crypto.randomUUID()
      setItems((current) => [...current, { id, type, message: text }].slice(-4))
      const timer = window.setTimeout(() => dismiss(id), VISIBLE_MS)
      timers.current.set(id, timer)
    },
    [dismiss],
  )

  const dispatch = useMemo(() => {
    function notify(input) {
      if (typeof input === 'string') {
        push('info', input)
        return
      }
      push(input?.type ?? 'info', input?.message)
    }
    notify.success = (message) => push('success', message)
    notify.error = (message) => push('error', message)
    notify.warning = (message) => push('warning', message)
    notify.info = (message) => push('info', message)
    return notify
  }, [push])

  return (
    <DispatchContext.Provider value={dispatch}>
      {children}
      <DispatchDialog items={items} onDismiss={dismiss} />
    </DispatchContext.Provider>
  )
}
